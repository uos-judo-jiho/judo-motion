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
 * Right arm under uke's left arm and round the waist to the back of the belt. The left hand has drawn
 * uke's right sleeve round in front, so it holds near the wrist, not the elbow behind tori's back.
 */
const HUG = grip("belt", "cuff");
// Same steps as seoi-nage: tori turns 225 degrees and sets the feet parallel on the diagonal,
// but the hips go deeper across, so uke's belly lands square on tori's back rather than behind the left side.
const YAW = -45,
  SET = feet([41.3, -0.3], [34.9, -6.75]);

export const oGoshi: Technique = {
  id: "o-goshi",
  ko: "허리껴치기",
  ja: "大腰",
  romaji: "O-goshi",
  canonicalId: "o-goshi",
  group: "허리기술",
  note: "오른팔을 상대 왼겨드랑이 밑으로 넣어 허리띠 뒤를 잡고, 업어치기처럼 돌아 들어가 상대 배를 등에 붙인 채 허리에 실어 메친다.",
  ukemi: "side",
  duration: 3.2,
  impact: { t: 1.6, x: 51, z: -18.8 },
  poster: 1.2,
  phases: [
    { name: "기울이기", t: 0 },
    { name: "들어가기", t: 0.24 },
    { name: "걸기", t: 0.94 },
    { name: "낙법", t: 1.6 },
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
    {
      t: 0.5,
      tori: {
        p: [46.5, 20.6, -1],
        yaw: 130,
        lean: 8,
        feet: feet([40.95, 0.15], [54, 3]),
      },
      uke: { ...ukeStand(29), rot: 6, lean: 6 },
      toriGrip: HUG,
      // Tori's arm slides under uke's left arm, so uke's left hand loses the sleeve.
      ukeGrip: grip("lapel", "rest"),
    },
    // The right hand leaves the lapel and slides under uke's left arm as tori turns in.
    {
      t: 0.72,
      tori: {
        p: [41.5, 18, -0.5],
        yaw: 70,
        lean: 8,
        feet: feet([41.25, -0.15], [43.6, -8, 3]),
      },
      uke: { ...ukeStand(29), p: [30, 23.3, 0], rot: 11, lean: 6 },
      toriGrip: HUG,
      ukeGrip: CARRIED,
    },
    // Hips below uke's belt, back flat against uke's belly.
    {
      t: 0.94,
      tori: {
        p: [36.8, 17, -1],
        yaw: YAW,
        lean: 16,
        feet: SET,
      },
      uke: { ...ukeStand(29), p: [32.5, 23.5, 1], yaw: 20, rot: 24, lean: 6 },
      toriGrip: HUG,
      ukeGrip: CARRIED,
    },
    // Legs straighten and the hips lift uke off the mat, rolling uke over the right hip.
    {
      t: 1.22,
      tori: {
        p: [37.65, 20.5, -1.05],
        yaw: YAW,
        lean: 58,
        head: -10,
        feet: SET,
      },
      uke: {
        p: [39.85, 31, -2.05],
        yaw: YAW,
        rot: 108,
        legs: { r: [0, -16, 4], l: [-10, -30, 4] },
      },
      toriGrip: HUG,
      ukeGrip: CARRIED,
    },
    {
      t: 1.46,
      tori: {
        // Elbow already low, so it does not flip over as the hand leaves the belt.
        elbowBias: { r: [0, -1, 0] },
        p: [37.5, 20, -0.05],
        yaw: YAW,
        lean: 84,
        feet: SET,
      },
      uke: {
        elbowBias: { l: [0, 0, 1.4] },
        p: [51.8, 24, -17.6],
        yaw: -52,
        rot: 228,
        lean: 8,
        legs: { r: [12, -6, 4], l: [0, -22, 4] },
      },
      toriGrip: HUG,
      ukeGrip: CARRIED,
    },
    // Uke is nearly down: the right hand lets go of the belt and joins the left on the sleeve.
    {
      t: 1.6,
      hit: true,
      tori: { p: [37.5, 19.4, -0.05], yaw: YAW, lean: 72, feet: SET },
      uke: {
        ...sideFall([52.3, 4.2, -20.6], -72, 270, 0),
        elbowBias: { l: [0, 0, 1.4] },
      },
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
    {
      t: 1.95,
      tori: { p: [37.5, 20.5, -0.05], yaw: YAW - 10, lean: 52, feet: SET },
      uke: {
        ...sideFall([52.3, 4.4, -20.6], -72, 270, 0.8),
        elbowBias: { l: [0, 0, 1.4] },
      },
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
    {
      t: 3.2,
      tori: { p: [37.5, 21, -0.05], yaw: YAW - 10, lean: 44, feet: SET },
      uke: sideFall([52.3, 4.4, -20.6], -72, 270, 1),
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
  ],
};
