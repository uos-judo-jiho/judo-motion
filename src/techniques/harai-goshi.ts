import type { Technique } from "../core/scene";
import {
  CARRIED,
  FALLEN,
  FINISH,
  KUMI,
  feet,
  grip,
  opening,
  sideFall,
  ukeStand,
} from "./common";

/**
 * 틀어잡기: the right hand reaches over uke's left shoulder to the back collar and upper back. As in
 * o-goshi, the left hand holds the drawn sleeve near the wrist.
 */
const TWIST = grip("back", "cuff");
// Seoi-nage's 225-degree steps with the hips deep across, as in o-goshi.
const YAW = -45,
  SET = feet([41.3, -0.3], [34.9, -6.75]);
/** Tori balances on the left foot while the right leg sweeps back and up. */
const sweep = (x: number, z: number, lift: number) => feet([x, z, lift], SET.l);

export const haraiGoshi: Technique = {
  id: "harai-goshi",
  ko: "허리후리기",
  ja: "払腰",
  romaji: "Harai-goshi",
  canonicalId: "harai-goshi",
  group: "허리기술",
  note: "틀어잡기로 상대 등깃을 잡고 업어치기처럼 돌아 들어가 몸을 붙인 뒤, 오른다리로 상대 오른다리 무릎 아래를 스치듯 차올리며 허리로 튕겨 메친다.",
  ukemi: "side",
  duration: 3.2,
  impact: { t: 1.64, x: 51, z: -18.8 },
  poster: 1.24,
  phases: [
    { name: "기울이기", t: 0 },
    { name: "들어가기", t: 0.24 },
    { name: "걸기", t: 0.94 },
    { name: "낙법", t: 1.64 },
  ],
  keys: [
    ...opening(ukeStand(29), 50),
    {
      t: 0.36,
      tori: {
        p: [49, 22, 0],
        yaw: 162,
        lean: 4,
        feet: feet([42, 0, 3], [54, 3]),
      },
      uke: { ...ukeStand(29), lean: 7 },
      toriGrip: KUMI,
      ukeGrip: KUMI,
    },
    // The right hand moves over uke's left shoulder to the back as the right foot lands.
    {
      t: 0.5,
      tori: {
        p: [46.5, 20.6, -1],
        yaw: 130,
        lean: 8,
        feet: feet([40.95, 0.15], [54, 3]),
      },
      uke: { ...ukeStand(29), rot: 6, lean: 6 },
      toriGrip: TWIST,
      ukeGrip: grip("lapel", "rest"),
    },
    {
      t: 0.72,
      tori: {
        p: [41.5, 18.5, -0.5],
        yaw: 70,
        lean: 8,
        feet: feet([41.25, -0.15], [43.6, -8, 3]),
      },
      uke: { ...ukeStand(29), p: [30, 23.3, 0], rot: 11, lean: 6 },
      toriGrip: TWIST,
      ukeGrip: CARRIED,
    },
    // Fully turned, chest and hips pressed to uke; the right heel is already coming up for the sweep.
    {
      t: 0.94,
      tori: {
        p: [36.8, 17, -1],
        yaw: YAW,
        lean: 16,
        feet: sweep(SET.r[0], SET.r[1], 0.5),
      },
      uke: { ...ukeStand(29), p: [32.5, 23.5, 1], yaw: 20, rot: 20, lean: 6 },
      toriGrip: TWIST,
      ukeGrip: CARRIED,
    },
    // The right leg brushes back past the outside of uke's right shin, below the knee, while uke is
    // still standing on it...
    {
      t: 1.02,
      tori: {
        p: [37, 19.5, -0.8],
        yaw: YAW,
        lean: 28,
        feet: sweep(32.5, 9, 6),
      },
      uke: {
        ...ukeStand(29),
        p: [33, 23.8, 1],
        yaw: 12,
        rot: 24,
        lean: 6,
      },
      toriGrip: TWIST,
      ukeGrip: CARRIED,
    },
    // ...then sweeps it up as the hips spring uke slightly up and straight on along the throw.
    {
      t: 1.14,
      tori: {
        p: [37.2, 20.5, -0.7],
        yaw: YAW,
        lean: 50,
        feet: sweep(30.5, 11, 13),
      },
      uke: {
        p: [36.5, 28.5, 0],
        yaw: -15,
        rot: 62,
        legs: { r: [-14, -24, 8], l: [-6, -16, 6] },
      },
      toriGrip: TWIST,
      ukeGrip: CARRIED,
    },
    {
      t: 1.24,
      tori: {
        p: [37.5, 21.5, -0.5],
        yaw: YAW,
        lean: 72,
        head: -10,
        feet: sweep(28.5, 10, 24),
      },
      uke: {
        p: [40.5, 33, -2.5],
        yaw: YAW,
        rot: 112,
        legs: { r: [6, -10, 6], l: [-8, -28, 4] },
      },
      toriGrip: TWIST,
      ukeGrip: CARRIED,
    },
    {
      t: 1.48,
      tori: {
        // Elbow already low, so it does not flip over as the hand leaves the collar.
        elbowBias: { r: [0, -1, 0] },
        p: [37.5, 21.5, -0.05],
        yaw: YAW,
        lean: 88,
        feet: sweep(28, 10.5, 26),
      },
      uke: {
        elbowBias: { l: [0, 0, 1.4] },
        p: [51.8, 24, -17.6],
        yaw: -52,
        rot: 228,
        lean: 8,
        legs: { r: [12, -6, 4], l: [0, -22, 4] },
      },
      toriGrip: TWIST,
      ukeGrip: CARRIED,
    },
    // Uke is nearly down: the right hand joins the left on the sleeve.
    {
      t: 1.64,
      hit: true,
      tori: {
        p: [37.5, 21, -0.05],
        yaw: YAW,
        lean: 76,
        feet: sweep(29.5, 9.5, 20),
      },
      uke: {
        ...sideFall([52.3, 4.2, -20.6], -72, 270, 0),
        elbowBias: { l: [0, 0, 1.4] },
      },
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
    {
      t: 2.05,
      tori: {
        p: [37, 20.5, -0.5],
        yaw: YAW - 10,
        lean: 52,
        feet: feet([35, 4], SET.l),
      },
      uke: {
        ...sideFall([52.3, 4.4, -20.6], -72, 270, 0.8),
        elbowBias: { l: [0, 0, 1.4] },
      },
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
    {
      t: 3.2,
      tori: {
        p: [37, 21, -0.5],
        yaw: YAW - 10,
        lean: 44,
        feet: feet([35, 4], SET.l),
      },
      uke: sideFall([52.3, 4.4, -20.6], -72, 270, 1),
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
  ],
};
