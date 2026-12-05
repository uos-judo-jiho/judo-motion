/**
 * Throws that turn in with seoi-nage's steps (seoi-nage, o-goshi, harai-goshi). Tori turns 225 degrees,
 * past straight-away by 45, so the right foot points to 11 o'clock and both feet sit side by side on
 * that diagonal. However far tori turns, uke is carried forward over tori's back and lands along the
 * line uke stood on, feet toward where uke was facing, like every other forward throw.
 */
import type { Pair, Pose, V3 } from "../core/rig";
import type { Grip, Key } from "../core/scene";
import { KUMI, feet, sideFall, ukeStand } from "./common";

type Foot = [number, number, number?];
interface Grips {
  toriGrip: Pair<Grip>;
  ukeGrip: Pair<Grip>;
}

/** Where tori faces once turned in: 170 - 225 degrees. */
export const TURN_YAW = -45;
/** Tori's chest follows uke round toward the landing while the feet stay set. */
export const FOLLOW_YAW = -10;
/** Uke stands here, facing tori, while tori turns in. */
export const UKE_X = 29;

/**
 * The two steps in, up to the moment tori has turned three quarters of the way. `set` is the final
 * parallel stance; the right foot lands just short of its place, then the left foot swings round
 * behind. `step` holds while the right foot lands, `turn` while tori turns its back to uke.
 */
export const turnIn = (set: Pair<Foot>, step: Grips, turn: Grips): Key[] => {
  const [rx, rz] = set.r,
    [lx, lz] = set.l;
  return [
    {
      t: 0.36,
      tori: {
        p: [49, 22, 0],
        yaw: 162,
        lean: 4,
        feet: feet([42, 0, 3], [54, 3]),
      },
      uke: { ...ukeStand(UKE_X), lean: 7 },
      toriGrip: KUMI,
      ukeGrip: KUMI,
    },
    {
      t: 0.5,
      tori: {
        p: [rx + 5.2, 20.6, rz - 0.7],
        yaw: 130,
        lean: 8,
        feet: feet([rx - 0.35, rz + 0.45], [54, 3]),
      },
      uke: { ...ukeStand(UKE_X), rot: 6, lean: 6 },
      ...step,
    },
    {
      t: 0.72,
      tori: {
        p: [rx, 18, rz - 0.6],
        yaw: 70,
        lean: 9,
        feet: feet([rx - 0.05, rz + 0.15], [lx + 8.6, lz - 1.3, 3]),
      },
      uke: { ...ukeStand(UKE_X), p: [UKE_X + 1, 23.3, 0], rot: 11, lean: 6 },
      ...turn,
    },
  ];
};

/** Uke's facing while draped over tori's back: between tori's turn and uke's own line. */
export const CARRIED_YAW = -40;
/** Uke's facing as it stood, and as it lands. */
const LINE_YAW = 8;
const LANDING: V3 = [62.8, 4.4, -8.9];

/** Turned over tori's right shoulder, head down, still travelling along uke's own line. */
export const overShoulder: Pose = {
  // Keep the free elbow clear of tori's head as uke turns over.
  elbowBias: { l: [0, 0, 1.4] },
  p: [57.7, 24, -12.1],
  yaw: -12,
  rot: 228,
  lean: 8,
  legs: { r: [12, -6, 4], l: [0, -22, 4] },
};

/** Side breakfall along uke's own line. `settle` 0 = first contact. */
export const landed = (settle: number): Pose => ({
  ...sideFall(
    [LANDING[0], settle ? LANDING[1] : LANDING[1] - 0.2, LANDING[2]],
    LINE_YAW,
    270,
    settle,
  ),
  // The slapping arm keeps the elbow out from the body, so it does not flip as uke settles.
  elbowBias: { l: [0, 0, 1.4] },
});

/** Where the dust flies on impact, just short of uke's hips. */
export const IMPACT = { x: 61, z: -8 };
