import assert from "node:assert/strict";
import test from "node:test";
import { capsules, collides, overlap, solve } from "../src/core/physics";
import { ANKLE, SIDES, dot, length, sub } from "../src/core/rig";
import { TECHNIQUES } from "../src/index";
import { kamiShihoGatame } from "../src/techniques/kami-shiho-gatame";
import { kesaGatame } from "../src/techniques/kesa-gatame";
import { yokoShihoGatame } from "../src/techniques/yoko-shiho-gatame";

for (const tech of [yokoShihoGatame, kamiShihoGatame]) {
  const [entry, , hold, escape] = tech.phases;

  test(`${tech.id}: is listed as osaekomi with the same phases as kesa-gatame`, () => {
    assert.equal(TECHNIQUES.find(({ id }) => id === tech.id)?.kind, "osaekomi");
    assert.deepEqual(tech.phases, kesaGatame.phases);
  });

  test(`${tech.id}: kneels with the chest on uke, through the bridge`, () => {
    const settled = solve(tech, hold.t + 0.5),
      bridged = solve(tech, escape.t + 0.55);
    assert.ok(solve(tech, entry.t).tori.neck[1] - settled.tori.neck[1] > 5);
    assert.ok(bridged.uke.pelvis[1] - settled.uke.pelvis[1] > 3);

    let previous = solve(tech, 0);
    for (let frame = 0; frame < tech.duration * 144; frame++) {
      const t = frame / 144,
        state = solve(tech, t),
        A = capsules(state.tori, state.toriArms),
        B = capsules(state.uke, state.ukeArms);

      for (const arms of ["toriArms", "ukeArms"] as const)
        for (const side of SIDES)
          for (const joint of ["b", "c"] as const)
            assert.ok(
              length(
                sub(state[arms][side][joint], previous[arms][side][joint]),
              ) < 1,
              `${arms} ${side} ${joint} jumps at ${t}`,
            );
      previous = state;

      for (const a of A)
        for (const b of B)
          if (collides(a.part, b.part))
            assert.ok(
              overlap(a, b) < 1,
              `${a.part} is inside uke's ${b.part} by ${overlap(a, b).toFixed(2)} at ${t}`,
            );
      for (const side of SIDES) {
        const { b: knee, c: ankle } = state.tori.legs[side];
        assert.ok(Math.abs(ankle[1] - ANKLE) < 0.15, `${side} toes at ${t}`);
        if (t < hold.t) continue;
        assert.ok(knee[1] < 5, `${side} knee on the mat at ${t}`);
        assert.ok(
          length(sub(state.toriArms[side].c, state.toriTargets[side])) < 0.15,
          `${side} hand keeps its grip at ${t}`,
        );
      }
      if (t < hold.t) continue;
      assert.ok(overlap(A[0], B[0]) > -2.5, `chest contact at ${t}`);
      assert.ok(state.uke.neck[1] < 5, `uke's shoulders stay down at ${t}`);
    }
  });
}

test("yoko-shiho-gatame: crosses uke's body, one arm under the neck and one between the legs", () => {
  const { tori, uke, toriArms } = solve(yokoShihoGatame, 2);
  assert.ok(Math.abs(dot(tori.U, uke.U)) < 0.2, "the bodies form a cross");
  // From uke's right side both hands reach the far (left) side.
  const left = sub(toriArms.l.c, uke.neck),
    right = sub(toriArms.r.c, uke.pelvis);
  assert.ok(dot(left, uke.R) < -2 && dot(left, uke.F) < 1);
  assert.ok(dot(right, uke.R) < -3);
  assert.ok(
    dot(sub(toriArms.r.b, uke.pelvis), uke.U) < 0,
    "the right elbow is on the leg side of the hips",
  );
});

test("kami-shiho-gatame: covers uke from the head side, a hand at each flank", () => {
  const { tori, uke, toriArms } = solve(kamiShihoGatame, 2);
  assert.ok(dot(tori.U, uke.U) < -0.9, "head to toe with uke");
  assert.ok(
    dot(sub(tori.pelvis, uke.head), uke.U) > -2,
    "the hips stay beyond uke's head",
  );
  for (const [side, way] of [
    ["r", 1],
    ["l", -1],
  ] as const) {
    const hand = sub(toriArms[side].c, uke.pelvis);
    assert.ok(dot(hand, uke.R) * way > 4, `${side} hand at the flank`);
    assert.ok(Math.abs(dot(hand, uke.U) - 2.5) < 1, `${side} hand at the belt`);
  }
});
