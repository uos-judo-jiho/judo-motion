/** Right-handed judo rules every technique must obey. */
import assert from "node:assert/strict";
import test from "node:test";
import { SIDES, dot, length, sub, unit } from "../src/core/rig";
import type { Limb, V3 } from "../src/core/rig";
import { capsules, closest } from "../src/core/physics";
import { solve } from "../src/core/scene";
import type { Technique } from "../src/core/scene";
import { findTechnique, TECHNIQUES, variantsOf } from "../src/techniques/index";

const dist = (a: V3, b: V3) => length(sub(a, b));
const bend = (l: Limb) =>
  (Math.acos(
    Math.max(-1, Math.min(1, dot(unit(sub(l.a, l.b)), unit(sub(l.c, l.b))))),
  ) *
    180) /
  Math.PI;
const phase = (t: Technique, name: string) =>
  t.phases.find((p) => p.name === name)!.t;
const steps = (from: number, to: number, f: (t: number) => void) => {
  for (let t = from; t <= to; t += 1 / 60) f(t);
};
const along = (p: V3, l: Limb) =>
  Math.min(
    ...[0, 0.25, 0.5, 0.75, 1].flatMap((u) =>
      [
        [l.a, l.b],
        [l.b, l.c],
      ].map(([a, b]) =>
        dist(p, [
          a[0] + (b[0] - a[0]) * u,
          a[1] + (b[1] - a[1]) * u,
          a[2] + (b[2] - a[2]) * u,
        ]),
      ),
    ),
  );

for (const tech of TECHNIQUES) {
  if (tech.kind === "osaekomi") continue;
  const kake = phase(tech, "걸기");

  test(`${tech.id}: right hand starts on the lapel, left on the sleeve`, () => {
    const s = solve(tech, 0);
    assert.ok(
      dist(s.toriArms.r.c, s.uke.at(10, 3.3, -1.4)) < 2,
      "right hand on lapel",
    );
    assert.ok(
      along(s.toriArms.l.c, s.ukeArms.r) < 2.5,
      "left hand on right sleeve",
    );
    steps(0, tech.impact.t, (t) => {
      const q = solve(tech, t);
      assert.ok(
        along(q.toriArms.l.c, q.ukeArms.r) < 4,
        `left hand off the sleeve at ${t.toFixed(2)}`,
      );
      const next = tech.keys.findIndex((k) => k.t > t),
        grips = [tech.keys[next - 1], tech.keys[next]].map(
          (k) => k?.toriGrip.r,
        ),
        folded = grips.includes("collar"),
        // Lapel grips are checked against the lapel itself; other grips against where they aim.
        onLapel = grips.every((g) => !g || g === "lapel" || g === "collar"),
        gap = dist(
          q.toriArms.r.c,
          onLapel ? q.uke.at(10, 3.3, -1.4) : q.toriTargets.r,
        );
      // With uke on tori's back the lapel sits against tori's own shoulder. The rig has no wrist,
      // so a hand held there stops at the elbow's deepest bend, a little off the lapel.
      assert.ok(
        gap < (tech.slack ? 9 : folded ? 7.5 : 5),
        `right hand ${gap.toFixed(1)} from its grip (${grips.join(" → ")}) at ${t.toFixed(2)}`,
      );
    });
    for (const k of tech.keys)
      if (k.t < tech.impact.t) {
        // The sleeve at the elbow, or nearer the wrist once it is drawn round in front (o-goshi).
        assert.ok(["sleeve", "cuff"].includes(k.toriGrip.l));
        // Lapel, the same grip folded in, o-goshi's arm round the waist, or harai-goshi's 틀어잡기.
        assert.ok(["lapel", "collar", "belt", "back"].includes(k.toriGrip.r));
      }
  });

  test(`${tech.id}: attacks within two steps, no shuffling`, () => {
    // Spells during which each of tori's feet is travelling, up to the throw.
    const spells = (k: "r" | "l", to: number) => {
      const out: [number, number][] = [];
      let on = -1,
        p = solve(tech, 0).tori.legs[k].c;
      for (let t = 1 / 120; t < to; t += 1 / 120) {
        const c = solve(tech, t).tori.legs[k].c,
          moving = dist(c, p) * 120 > 10;
        if (moving && on < 0) on = t;
        if (!moving && on >= 0) {
          out.push([on, t]);
          on = -1;
        }
        p = c;
      }
      if (on >= 0) out.push([on, to]);
      // Swinging in and reaping back is one attack, not two steps.
      return out.reduce<[number, number][]>((m, x) => {
        const last = m.at(-1);
        if (last && x[0] - last[1] < 0.05) last[1] = x[1];
        else m.push([...x]);
        return m;
      }, []);
    };
    const r = spells("r", kake + 0.1),
      l = spells("l", kake + 0.1);
    assert.equal(l.length, 1, `left foot moves once: ${JSON.stringify(l)}`);
    if (tech.draws) {
      assert.equal(r.length, 1, "one entry with the right");
      return;
    }
    assert.ok(
      r.length <= 2,
      `right foot enters, then attacks: ${JSON.stringify(r)}`,
    );
    assert.ok(
      l[0][0] - r[0][1] < 0.06,
      `left follows at once, waited ${(l[0][0] - r[0][1]).toFixed(2)}`,
    );
    // Uchi-mata and harai-goshi sweep off the planted left foot, so they may start exactly on landing;
    // the others must overlap.
    const slack = ["uchi-mata", "harai-goshi"].includes(tech.id) ? 0.03 : -0.04;
    if (r.length > 1)
      assert.ok(
        r[1][0] <= l[0][1] + slack,
        `attack must start while the left follows: right ${r[1][0].toFixed(2)}, left lands ${l[0][1].toFixed(2)}`,
      );
  });

  test(`${tech.id}: after the throw ${tech.keepsLapel ? "the left hand keeps" : "both hands hold"} uke's right sleeve`, () => {
    const s = solve(tech, tech.duration - 0.01);
    for (const k of tech.keepsLapel ? (["l"] as const) : SIDES)
      assert.ok(along(s.toriArms[k].c, s.ukeArms.r) < 2.5, `${k} hand`);
  });

  test(`${tech.id}: right foot enters first, rear foot follows, uke is not dragged`, () => {
    const from = tech.draws ? phase(tech, "들어가기") : 0,
      start = solve(tech, from),
      moved: Partial<Record<"r" | "l", number>> = {};
    // A drawn technique is a single entry with the right foot; the rear foot may follow during the throw.
    steps(from, tech.draws ? tech.impact.t : kake, (t) => {
      const s = solve(tech, t);
      for (const k of SIDES) {
        moved[k] ??=
          dist(s.tori.legs[k].c, start.tori.legs[k].c) > 3 ? t : undefined;
        if (t <= kake)
          assert.ok(
            dist(s.uke.legs[k].c, start.uke.legs[k].c) < 4,
            `uke ${k} foot moved at ${t.toFixed(2)}`,
          );
      }
    });
    assert.ok(
      moved.r! + 0.05 < moved.l!,
      `right ${moved.r} before left ${moved.l}`,
    );
    // Tori closes the distance instead of pulling uke over.
    const s = solve(tech, kake);
    assert.ok(
      Math.abs(s.tori.pelvis[0] - start.tori.pelvis[0]) >
        3 * Math.abs(s.uke.pelvis[0] - start.uke.pelvis[0]),
    );
  });

  if (tech.ukemi === "back")
    test(`${tech.id}: uke lands in a back breakfall`, () => {
      const { uke, ukeArms } = solve(tech, tech.impact.t);
      assert.ok(
        Math.abs(uke.shoulders.r[1] - uke.shoulders.l[1]) < 1 &&
          Math.abs(uke.hips.r[1] - uke.hips.l[1]) < 1,
        "flat on the back",
      );
      assert.ok(uke.F[1] > 0.9, "chest faces up");
      assert.ok(
        uke.head[1] > uke.shoulders.r[1] + 1,
        "chin tucked, head off the mat",
      );
      for (const k of SIDES) {
        assert.ok(
          ukeArms[k].c[1] < 5,
          `${k} hand strikes the mat: ${ukeArms[k].c[1].toFixed(1)}`,
        );
        assert.ok(
          uke.legs[k].c[1] > 10,
          `${k} leg stays up: ${uke.legs[k].c[1].toFixed(1)}`,
        );
      }
    });
  else
    test(`${tech.id}: uke ends in a side breakfall`, () => {
      const { uke } = solve(tech, tech.duration - 0.01);
      assert.ok(
        bend(uke.legs.l) > 170,
        `left leg straight: ${bend(uke.legs.l)}`,
      );
      assert.ok(
        Math.abs(bend(uke.legs.r) - 90) < 3,
        `right knee 90: ${bend(uke.legs.r)}`,
      );
      assert.ok(uke.hips.r[1] > uke.hips.l[1], "rolled onto the left side");
    });

  test(`${tech.id}: uke lands along the line uke stood on, however far tori turned`, () => {
    const flat = (v: V3) => unit([v[0], 0, v[2]]);
    const facing = flat(solve(tech, 0).uke.F),
      { uke } = solve(tech, tech.duration - 0.01),
      // Thrown forward or swept backward, uke ends with the head where uke came from.
      line = flat(sub(uke.pelvis, uke.neck)),
      off = (Math.acos(Math.min(1, dot(facing, line))) * 180) / Math.PI;
    assert.ok(off < 20, `body line ${off.toFixed(0)} degrees off uke's facing`);
  });
}

test("osoto-gari: tori reaps uke's right leg with the right leg", () => {
  const tech = findTechnique("osoto-gari")!;
  assert.ok(tech.impact);
  let best = Infinity,
    touching = 0;
  steps(phase(tech, "걸기"), tech.impact.t, (t) => {
    const s = solve(tech, t),
      A = capsules(s.tori, s.toriArms),
      B = capsules(s.uke, s.ukeArms);
    let gap = Infinity;
    for (const a of A)
      for (const b of B)
        if (/^r(Thigh|Shin)$/.test(a.part) && /^r(Thigh|Shin)$/.test(b.part))
          // Trouser surfaces meet; the solver lets legs press a little further into the cloth.
          gap = Math.min(gap, closest(a, b).dist - (a.r + b.r));
    best = Math.min(best, gap);
    if (gap < 1.5) touching++;
  });
  assert.ok(
    best < 0.5 && touching > 8,
    `closest ${best.toFixed(1)}, frames in contact ${touching}`,
  );
  const end = solve(tech, tech.impact.t),
    begin = solve(tech, phase(tech, "걸기"));
  assert.ok(
    dist(end.tori.legs.l.c, begin.tori.legs.l.c) < 1,
    "left leg is the support",
  );
});

test("seoi-nage: feet are parallel, side by side, on a diagonal", () => {
  const tech = findTechnique("seoi-nage")!,
    { tori } = solve(tech, phase(tech, "걸기")),
    [r, l] = [tori.legs.r.c, tori.legs.l.c];
  const line = unit([r[0] - l[0], 0, r[2] - l[2]]);
  assert.ok(Math.abs(dot(line, tori.toes)) < 0.1, "neither foot leads");
  assert.ok(
    Math.abs(bend(tori.legs.r) - bend(tori.legs.l)) < 12,
    "weight shared by both knees",
  );
  assert.ok(
    Math.abs(tori.toes[2]) > 0.3 && Math.abs(tori.toes[0]) > 0.3,
    "diagonal to uke",
  );
  // Uke stands toward -x. Tori turns 225 degrees, 45 past facing straight away, so the feet
  // point to 11 o'clock (+x, -z) rather than stopping short at 1 o'clock (+x, +z).
  assert.ok(
    tori.toes[0] > 0.5 && tori.toes[2] < -0.5,
    `feet point to 11 o'clock, got [${tori.toes[0].toFixed(2)}, ${tori.toes[2].toFixed(2)}]`,
  );
});

test("o-goshi: arm round the waist, uke's belly on tori's back, hand to the sleeve at the end", () => {
  const tech = findTechnique("o-goshi")!,
    kake = phase(tech, "걸기"),
    s = solve(tech, kake),
    [tori, uke] = [
      capsules(s.tori, s.toriArms),
      capsules(s.uke, s.ukeArms),
    ].map((c) => c.find((p) => p.part === "torso")!);
  // Uke's hips sit on tori's lower back; the thighs between them keep the cores a little apart.
  const { dist: gap } = closest(tori, uke);
  assert.ok(gap < tori.r + uke.r + 2.5, `trunks ${gap.toFixed(1)} apart`);
  const back = sub(uke.a, s.tori.pelvis);
  assert.ok(dot(back, s.tori.F) < 0, "uke is behind tori");
  assert.ok(
    dist(s.toriArms.r.c, s.uke.at(4.2, -4.8, -1.5)) < 3,
    "right hand on the back of the belt",
  );
  // Released only once uke is nearly over.
  const impact = solve(tech, tech.impact!.t);
  assert.ok(
    along(impact.toriArms.r.c, impact.ukeArms.r) < 4,
    "right hand has joined the left on the sleeve",
  );
});

test("harai-goshi: 틀어잡기, the right leg brushes uke's right shin below the knee and sweeps up", () => {
  const tech = findTechnique("harai-goshi")!,
    kake = phase(tech, "걸기"),
    s = solve(tech, kake);
  assert.ok(
    dist(s.toriArms.r.c, s.uke.at(11, -5, -1)) < 3,
    "right hand on uke's back collar",
  );
  // Closest pass of tori's right shin to uke's right shin, below uke's knee.
  let brush = Infinity;
  steps(kake, kake + 0.2, (t) => {
    const q = solve(tech, t),
      { dist: d, t: at } = closest(
        { a: q.tori.legs.r.b, b: q.tori.legs.r.c },
        { a: q.uke.legs.r.b, b: q.uke.legs.r.c },
      );
    if (at > 0.05) brush = Math.min(brush, d);
  });
  assert.ok(
    brush < 5.5,
    `right leg passes ${brush.toFixed(1)} from uke's shin`,
  );
  const high = solve(tech, phase(tech, "걸기") + 0.3);
  assert.ok(high.tori.legs.r.c[1] > 15, "the sweeping leg rises high");
  assert.ok(high.tori.legs.l.c[1] < 3, "tori stands on the left foot");
});

test("o-uchi-gari-v1: the right calf hooks uke's left calf from inside and reaps it outward", () => {
  const tech = findTechnique("o-uchi-gari-v1")!,
    kake = phase(tech, "걸기"),
    s = solve(tech, kake),
    foot = s.tori.legs.r.c,
    ankle = s.uke.legs.l.c;
  assert.ok(foot[0] < ankle[0], "behind uke's left ankle");
  assert.ok(foot[2] > ankle[2], "on the inside of uke's left leg");
  assert.ok(foot[1] < s.uke.legs.l.b[1], "below uke's knee");
  const { dist: d } = closest(
    { a: s.tori.legs.r.b, b: s.tori.legs.r.c },
    { a: s.uke.legs.l.b, b: s.uke.legs.l.c },
  );
  assert.ok(d < 4.5, `calves ${d.toFixed(1)} apart`);
  // Reaped clockwise: uke's left foot leaves the mat and swings outward.
  const later = solve(tech, kake + 0.1).uke.legs.l.c;
  assert.ok(later[1] > ankle[1] + 1.5, "uke's left foot lifts");
  assert.ok(later[2] < ankle[2] - 1.5, "and swings outward");
});

test("uchi-mata: deep right step, elbow to the sky, right leg sweeps", () => {
  const tech = findTechnique("uchi-mata")!;
  const deep = solve(tech, 0.72);
  assert.ok(
    deep.tori.legs.r.c[0] < deep.uke.legs.r.c[0] + 3,
    "right foot reaches uke's feet",
  );
  steps(phase(tech, "걸기"), 1.26, (t) => {
    const { toriArms: a } = solve(tech, t);
    assert.ok(
      a.r.b[1] > Math.max(a.r.a[1], a.r.c[1]),
      `elbow above hand and shoulder at ${t.toFixed(2)}`,
    );
  });
  const s = solve(tech, 1.26);
  assert.ok(s.tori.legs.r.c[1] > 25 && s.tori.legs.l.c[1] < 3);
});

for (const tech of variantsOf("ko-uchi-gari"))
  test(`${tech.id}: the right sole reaps uke's right heel from the inside`, () => {
    const kake = phase(tech, "걸기"),
      s = solve(tech, kake);
    const foot = s.tori.legs.r.c,
      heel = s.uke.legs.r.c,
      other = s.uke.legs.l.c;
    assert.ok(foot[2] < heel[2] && foot[2] > other[2], "between uke's legs");
    assert.ok(foot[0] < heel[0] - 2, "behind the heel");
    assert.ok(foot[1] < 4 && heel[1] < 4, "low on the mat");
    assert.ok(
      dist(foot, heel) < 7,
      `foot ${dist(foot, heel).toFixed(1)} from the heel`,
    );
    const later = solve(tech, kake + 0.25);
    assert.ok(
      later.uke.legs.r.c[0] > heel[0] + 5,
      "heel swept toward uke's toes",
    );
    assert.ok(
      later.tori.legs.r.c[0] < later.uke.legs.r.c[0],
      "reaping foot stays behind it",
    );
    assert.ok(later.uke.pelvis[0] < s.uke.pelvis[0] - 2, "uke sits back");
  });

test("ko-uchi-gari-v1: uke's rear foot follows the draw while the right foot takes the weight", () => {
  const tech = findTechnique("ko-uchi-gari-v1")!,
    a = solve(tech, 0),
    b = solve(tech, phase(tech, "들어가기"));
  assert.ok(
    b.uke.legs.l.c[0] > a.uke.legs.l.c[0] + 3 &&
      dist(b.uke.legs.r.c, a.uke.legs.r.c) < 1,
  );
});

test("ko-uchi-gari-v2: uke stands still while tori walks in", () => {
  const tech = findTechnique("ko-uchi-gari-v2")!,
    a = solve(tech, 0);
  steps(0, phase(tech, "걸기") - 0.02, (t) => {
    const s = solve(tech, t);
    for (const k of SIDES)
      assert.ok(
        dist(s.uke.legs[k].c, a.uke.legs[k].c) < 1.5,
        `${k} foot at ${t.toFixed(2)}`,
      );
  });
});

test("a base id resolves to its variants", () => {
  assert.equal(findTechnique("ko-uchi-gari")!.id, "ko-uchi-gari-v1");
  assert.deepEqual(
    variantsOf("ko-uchi-gari").map((t) => t.variant!.name),
    ["v1", "v2"],
  );
  assert.equal(new Set(TECHNIQUES.map((t) => t.id)).size, TECHNIQUES.length);
});

test("tomoe-nage: right foot deep between uke's feet, left sole on the belly, over the head", () => {
  const tech = findTechnique("tomoe-nage")!;
  assert.ok(tech.impact);
  const kake = phase(tech, "걸기"),
    s = solve(tech, kake);
  const pivot = s.tori.legs.r.c,
    feet = SIDES.map((k) => s.uke.legs[k].c);
  assert.ok(
    pivot[2] < Math.max(...feet.map((f) => f[2])) &&
      pivot[2] > Math.min(...feet.map((f) => f[2])),
    "between uke's feet",
  );
  assert.ok(pivot[0] < s.uke.legs.r.c[0] + 5, "deep");
  // The left sole supports uke's belly while uke is lifted.
  steps(0.8, 1.02, (t) => {
    const q = solve(tech, t),
      gap = dist(q.tori.legs.l.c, q.uke.at(3, 3.3));
    assert.ok(
      gap < 6,
      `sole ${gap.toFixed(1)} from the belly at ${t.toFixed(2)}`,
    );
  });
  const top = solve(tech, 1.08);
  assert.ok(
    top.tori.pelvis[1] < 7 && top.tori.F[1] > 0.8,
    "tori lies on the back",
  );
  assert.ok(top.uke.pelvis[1] > 25, "uke is carried overhead");
  const end = solve(tech, tech.impact.t);
  assert.ok(
    end.uke.pelvis[0] > end.tori.head[0] + 10,
    "uke lands beyond tori's head",
  );
});
