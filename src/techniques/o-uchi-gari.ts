import type { Pose } from "../core/rig";
import type { Key, Technique } from "../core/scene";
import { FALLEN, KUMI, SLAP, backFall, feet, grip } from "./common";

// Same layout as ko-uchi-gari: uke's right side faces the viewer, so uke's left leg (the one reaped)
// is the far one, and tori's right leg reaches it from between uke's feet.
const tori: Pose = {
  p: [65, 22.6, 0],
  yaw: 168,
  lean: 5,
  feet: feet([60, -3], [69, 3]),
};
// Uke stands wide and nearly square, so tori's right leg has room between uke's feet.
const uke: Pose = {
  p: [42, 23.2, 0.5],
  yaw: 10,
  lean: 3,
  feet: feet([45, 7], [37, -6.5]),
};
/** Uke falls back toward the left-rear corner, over the reaped left leg. */
const down = (settle: number) => backFall([32, 4.4, -5], 18, settle);

const shared = {
  ko: "안다리후리기",
  ja: "大内刈",
  romaji: "O-uchi-gari",
  canonicalId: "o-uchi-gari" as const,
  group: "발기술",
  ukemi: "back" as const,
  duration: 3,
  poster: 0.86,
};

/**
 * From the hooked knee to the mat; shared by both entries. The right leg circles clockwise, carrying
 * uke's left leg out and up. The right hand drives down and back; the left hand, elbow raised as if
 * reading a watch, pulls along the throw and at impact snaps the armpit shut, driving down.
 * `t0` is when the hook is set, `yaw` tori's facing, `right` tori's grip.
 */
const reap = (
  t0: number,
  yaw: number,
  right: "lapel" | "back" = "lapel",
): Key[] => {
  const hold = grip(right, "sleeve"),
    // Uke is down: both hands gather on the wrist end of the sleeve, so the left arm stays bent instead
    // of reaching for uke's elbow on the mat.
    pinned = grip("cuff", "cuff"),
    // The elbow lifts out to the left (the body's R axis points to tori's right), forearm across the chest.
    raised = { l: [0, 1, -1] as [number, number, number] };
  return [
    // The right foot circles clockwise, carrying uke's left foot out and back toward tori.
    {
      t: t0 + 0.14,
      tori: {
        elbowBias: raised,
        p: [48, 20.5, 1],
        yaw,
        lean: 26,
        feet: feet([39, -11, 5], [53, 3.5]),
      },
      uke: {
        p: [36, 17.5, -3],
        yaw: 14,
        rot: -30,
        feet: feet([45, 7], [38, -12, 5]),
      },
      toriGrip: hold,
      ukeGrip: KUMI,
    },
    {
      t: t0 + 0.28,
      tori: {
        elbowBias: raised,
        p: [47, 19.5, 0],
        yaw,
        lean: 56,
        feet: feet([45, -7, 3], [53, 3.5]),
      },
      uke: {
        p: [31, 11, -4],
        yaw: 16,
        rot: -56,
        head: 20,
        legs: { r: [30, 10, 16], l: [56, 0, 26] },
      },
      toriGrip: hold,
      // Uke lets go to break the fall with both arms.
      ukeGrip: SLAP,
    },
    // Impact: the left armpit closes and both hands drive down; tori settles over uke, not onto uke.
    {
      t: t0 + 0.44,
      hit: true,
      tori: {
        // Armpit shut: the elbow drops in against the ribs.
        elbowBias: { l: [0, -1, 0.4] },
        p: [44.5, 16, 0],
        yaw,
        lean: 80,
        head: -10,
        feet: feet([48, -4], [53, 3.5]),
      },
      uke: down(0),
      // The left hand rides down to the wrist end of the sleeve as it drives the arm into the mat.
      toriGrip: grip(right, "cuff"),
      ukeGrip: SLAP,
    },
    {
      t: t0 + 0.84,
      tori: {
        p: [47, 19.6, 0],
        yaw,
        lean: 72,
        feet: feet([48, -4], [53, 3.5]),
      },
      uke: down(0.85),
      toriGrip: pinned,
      ukeGrip: FALLEN,
    },
    {
      t: shared.duration,
      tori: {
        p: [47.5, 20.2, 0],
        yaw,
        lean: 64,
        feet: feet([48, -4], [53, 3.5]),
      },
      uke: down(1),
      toriGrip: pinned,
      ukeGrip: FALLEN,
    },
  ];
};

/** v1: chest-lapel grip, driving straight forward. */
export const oUchiGariV1: Technique = {
  ...shared,
  id: "o-uchi-gari-v1",
  variant: { of: "o-uchi-gari", name: "v1", label: "밀어서 걸기" },
  note: "가슴깃을 잡고 오른발을 11시 방향으로 넣은 뒤 왼발을 뒤꿈치를 든 채 붙이고, 오른다리로 상대 왼오금을 걸어 시계방향으로 돌려 후리며 앞으로 밀어 넘긴다.",
  impact: { t: 1.02, x: 31 },
  phases: [
    { name: "기울이기", t: 0 },
    { name: "들어가기", t: 0.14 },
    { name: "걸기", t: 0.58 },
    { name: "낙법", t: 1.02 },
  ],
  keys: [
    { t: 0, tori, uke, toriGrip: KUMI, ukeGrip: KUMI },
    { t: 0.12, tori, uke, toriGrip: KUMI, ukeGrip: KUMI },
    // Step 1: the right foot goes in toward 11 o'clock, between uke's feet.
    {
      t: 0.32,
      tori: {
        elbowBias: { l: [0, 0.3, -0.6] },
        p: [60.5, 21.8, -0.2],
        yaw: 170,
        lean: 8,
        feet: feet([50, -0.5], [69, 3]),
      },
      uke: { ...uke, lean: 2 },
      toriGrip: KUMI,
      ukeGrip: KUMI,
    },
    // Step 2: the left foot closes behind it (the rig has no heel to raise), and the right leg is
    // already on its way.
    {
      t: 0.42,
      tori: {
        elbowBias: { l: [0, 0.6, -0.9] },
        p: [57.5, 22.2, 0.3],
        yaw: 171,
        lean: 11,
        feet: feet([47, -1.5, 1.5], [55, 2.5, 1.5]),
      },
      uke: { ...uke, lean: 1, rot: -2 },
      toriGrip: KUMI,
      ukeGrip: KUMI,
    },
    {
      t: 0.5,
      tori: {
        elbowBias: { l: [0, 0.9, -1] },
        p: [52.5, 22, 1.5],
        yaw: 161,
        lean: 14,
        feet: feet([41, -2.5, 3], [53, 3.5]),
      },
      uke: { ...uke, lean: -1, rot: -5 },
      toriGrip: KUMI,
      ukeGrip: KUMI,
    },
    // The right foot slips between uke's feet and the calf hooks uke's left calf, below the knee,
    // from the inside and behind, while tori drives forward.
    {
      t: 0.58,
      tori: {
        elbowBias: { l: [0, 1, -1] },
        p: [49, 21, 2],
        yaw: 152,
        lean: 18,
        feet: feet([33, -4.5, 3], [53, 3.5]),
      },
      uke: { ...uke, p: [42, 23, 0], lean: -6, rot: -10 },
      toriGrip: KUMI,
      ukeGrip: KUMI,
    },
    ...reap(0.58, 152, "lapel"),
  ],
};
