import assert from "node:assert/strict";
import test from "node:test";
import { drawHead } from "../src/characters/head";
import type { Pen } from "../src/characters/head";
import { CAMERA_VIEWS } from "../src/core/camera";
import { LINE } from "../src/core/palette";
import { parseJob } from "../server/exporter";
import {
  CHARACTERS,
  GIS,
  castSuffix,
  resolveCast,
} from "../src/characters/index";
import { rasterize } from "../src/core/raster";
import { project, viewDepth } from "../src/core/rig";
import type { V3 } from "../src/core/rig";
import {
  DEPTH_SORTED_GROUP,
  MAX_PRIMS,
  STRIDE,
  buildScene,
  createScene,
  solve,
} from "../src/core/scene";
import { TECHNIQUES, findTechnique } from "../src/techniques/index";

for (const c of CHARACTERS)
  test(`${c.id}: works in every technique, in frame, in both roles`, () => {
    const n = 64;
    for (const tech of TECHNIQUES)
      for (const cast of [
        resolveCast({ tori: c.id }),
        resolveCast({ uke: c.id }),
      ])
        for (let t = 0; t < tech.duration; t += 0.07) {
          const scene = buildScene(tech, t, createScene(), cast);
          assert.ok(scene.count <= MAX_PRIMS);
          const px = rasterize(scene, n);
          for (let i = 0; i < n; i++)
            for (const q of [i, (n - 1) * n + i, i * n, i * n + n - 1])
              assert.equal(
                px[q * 4 + 3],
                0,
                `${tech.id} clipped at ${t.toFixed(2)}`,
              );
        }
  });

test("every character looks different", () => {
  const seen = new Map<string, string>();
  for (const c of CHARACTERS) {
    const key = Buffer.from(
      rasterize(
        buildScene(
          TECHNIQUES[0],
          0,
          createScene(),
          resolveCast({ tori: c.id }),
        ),
        96,
      ),
    ).toString("base64");
    assert.ok(!seen.has(key), `${c.id} equals ${seen.get(key)}`);
    seen.set(key, c.id);
  }
});

test("characters stay within what the contact solver assumes", () => {
  for (const c of CHARACTERS)
    assert.ok((c.bulk ?? 1) >= 0.9 && (c.bulk ?? 1) <= 1.1, c.id);
  assert.equal(new Set(CHARACTERS.map((c) => c.id)).size, CHARACTERS.length);
});

test("looks never change the motion", () => {
  // Gi capsules land in the same place whoever wears them, up to thickness.
  // Heads differ by design, so compare cloth only.
  const ends = (ids: Parameters<typeof resolveCast>[0]) => {
    const cast = resolveCast(ids),
      cloth = [...cast.tori.gi.cloth, ...cast.uke.gi.cloth],
      s = buildScene(TECHNIQUES[0], 0.9, createScene(), cast),
      out: number[] = [];
    for (let i = 0; i < s.count && out.length < 16; i++)
      if (cloth.includes(s.data[i * STRIDE + 6]))
        out.push(...s.data.subarray(i * STRIDE, i * STRIDE + 4));
    return out;
  };
  assert.deepEqual(
    ends({}),
    ends({ tori: "bear", uke: "robot", toriGi: "black", ukeGi: "red" }),
  );
});

test("export accepts known looks, rejects others, and names files apart", () => {
  const job = parseJob({
    technique: "seoi-nage",
    tori: "bear",
    uke: "cat",
    toriGi: "black",
  });
  assert.equal(castSuffix(job.cast), "-bear_black-vs-cat");
  assert.equal(castSuffix(parseJob({ technique: "seoi-nage" }).cast), "");
  for (const bad of [{ tori: "../x" }, { uke: "nobody" }, { toriGi: "plaid" }])
    assert.throws(() => parseJob({ technique: "seoi-nage", ...bad }));
  assert.ok(GIS.length >= 2);
});

test("turning the camera preserves the world-space hair strokes", () => {
  const { tori } = solve(TECHNIQUES[0], 0);
  for (const character of CHARACTERS) {
    if (!["short", "ponytail", "bun", "curly"].includes(character.head))
      continue;
    const strokes = CAMERA_VIEWS.map((view) => {
      const hair: unknown[] = [];
      const put: Pen["put"] = (...stroke) => {
        if (character.hair.includes(stroke[4])) hair.push(stroke);
      };
      const ball: Pen["ball"] = (p, r, color, shade) =>
        put(p, p, r, r, color, shade);
      drawHead({ put, ball }, tori, character, LINE, view);
      return hair;
    });
    assert.ok(strokes[0].length > 0, character.id);
    assert.deepEqual(strokes[1], strokes[0], character.id);
    assert.deepEqual(strokes[2], strokes[0], character.id);
  }
});

test("brown hair stays visible across all camera presets in the opening pose", () => {
  const cast = resolveCast({ tori: "brown", uke: "robot" });
  const hair = cast.tori.character.hair;
  for (const view of CAMERA_VIEWS) {
    const frame = buildScene(TECHNIQUES[0], 0, createScene(), cast, view);
    const pixels = rasterize(frame, 128);
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const rgb = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
      if (pixels[i + 3] && hair.includes(rgb)) count++;
    }
    assert.ok(count >= 45, `${view}: ${count} visible hair pixels`);
  }
});

test("uchi-mata keeps tori's navy hair visible throughout kake in side view", () => {
  const cast = resolveCast({
    tori: "navy",
    uke: "curly",
    toriGi: "blue",
    ukeGi: "red",
  });
  const tech = findTechnique("uchi-mata")!;
  const start = tech.phases.find(({ name }) => name === "걸기")!.t;
  const end = tech.phases.find(({ name }) => name === "낙법")!.t;
  for (let time = start; time < end; time += 1 / 60) {
    const pixels = rasterize(
      buildScene(tech, time, createScene(), cast, "side"),
      128,
    );
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const rgb = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
      if (pixels[i + 3] && cast.tori.character.hair.includes(rgb)) count++;
    }
    assert.ok(count >= 30, `${time.toFixed(3)}: ${count} visible hair pixels`);
  }
});

/** Stands in for the outline colour so eyes can be told apart from the outline. */
const EYE = 0x00ff00;

/** A lone head turned `yaw` degrees away from the camera, rasterized the way scenes draw heads. */
function loneHead(character: (typeof CHARACTERS)[number], yaw: number) {
  const a = (yaw * Math.PI) / 180,
    turn = (v: V3): V3 => [
      v[0] * Math.cos(a) + v[2] * Math.sin(a),
      v[1],
      -v[0] * Math.sin(a) + v[2] * Math.cos(a),
    ];
  const body = {
    head: [48, 40, 0],
    look: turn([0, 0, 1]),
    up: [0, 1, 0],
    headRight: turn([-1, 0, 0]),
  } as unknown as Parameters<typeof drawHead>[1];
  const scene = createScene();
  const put: Pen["put"] = (p, q, ra, rb, col, shade = col) => {
    const [ax, ay] = project(p),
      [bx, by] = project(q);
    scene.data.set(
      [ax, ay, bx, by, ra, rb, col, 1 + DEPTH_SORTED_GROUP + 16],
      scene.count * STRIDE,
    );
    scene.data.set(
      [viewDepth(p), viewDepth(q), shade, LINE],
      scene.count++ * STRIDE + 8,
    );
  };
  drawHead(
    { put, ball: (p, r, c, s) => put(p, p, r, r, c, s) },
    body,
    character,
    EYE,
  );
  const px = rasterize(scene, 96);
  /** Pixels of the given colours in the face band, left and right of the midline. */
  return (colours: readonly number[], top = 0, bottom = 96) => {
    const n = { left: 0, right: 0 };
    for (let y = top; y < bottom; y++)
      for (let x = 0; x < 96; x++) {
        const i = (y * 96 + x) * 4,
          c = (px[i] << 16) | (px[i + 1] << 8) | px[i + 2];
        if (px[i + 3] && colours.includes(c)) n[x < 48 ? "left" : "right"]++;
      }
    return n;
  };
}

const eyeColour = (c: (typeof CHARACTERS)[number]) =>
  c.head === "panda" ? 0xffffff : c.head === "robot" ? c.accent! : EYE;

test("faces turned toward the camera show both eyes; turned away, none", () => {
  for (const c of CHARACTERS) {
    // Below the antenna and ears, above the muzzle.
    const band = [eyeColour(c)],
      front = loneHead(c, 0)(band, 43, 50),
      back = loneHead(c, 180)(band, 43, 50);
    assert.ok(
      front.left > 0 && front.right > 0,
      `${c.id}: eyes from the front ${JSON.stringify(front)}`,
    );
    assert.equal(
      back.left + back.right,
      0,
      `${c.id}: eyes show through the back of the head`,
    );
  }
});

test("hair frames the face from the front, not only from behind", () => {
  for (const c of CHARACTERS) {
    if (!["short", "ponytail", "bun", "curly"].includes(c.head)) continue;
    const count = (yaw: number) => {
        const n = loneHead(c, yaw)(c.hair);
        return n.left + n.right;
      },
      front = count(0),
      back = count(180);
    assert.ok(
      front >= back / 2,
      `${c.id}: ${front} hair pixels from the front, ${back} behind`,
    );
  }
});
