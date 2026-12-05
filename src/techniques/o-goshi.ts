import type { Technique } from "../core/scene";
import {
  CARRIED,
  FALLEN,
  FINISH,
  feet,
  grip,
  opening,
  ukeStand,
} from "./common";
import {
  CARRIED_YAW,
  FOLLOW_YAW as FOLLOW,
  IMPACT,
  TURN_YAW as YAW,
  UKE_X,
  landed,
  overShoulder,
  turnIn,
} from "./turn-in";

/**
 * Right arm under uke's left arm and round the waist to the back of the belt. The left hand has drawn
 * uke's right sleeve round in front, so it holds near the wrist, not the elbow behind tori's back.
 */
const HUG = grip("belt", "cuff");
// Seoi-nage's steps (see turn-in.ts) with the parallel stance set deeper across,
// so uke's belly lands square on tori's back rather than behind the left side.
const SET = feet([41.3, -0.3], [34.9, -6.75]);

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
  impact: { t: 1.6, ...IMPACT },
  poster: 1.2,
  phases: [
    { name: "기울이기", t: 0 },
    { name: "들어가기", t: 0.24 },
    { name: "걸기", t: 0.94 },
    { name: "낙법", t: 1.6 },
  ],
  keys: [
    ...opening(ukeStand(UKE_X), 50),
    // The right hand leaves the lapel and slides under uke's left arm as the right foot lands, so
    // uke's left hand loses the sleeve.
    ...turnIn(
      SET,
      { toriGrip: HUG, ukeGrip: grip("lapel", "rest") },
      { toriGrip: HUG, ukeGrip: CARRIED },
    ),
    // Hips below uke's belt, back flat against uke's belly.
    {
      t: 0.94,
      tori: {
        p: [36.8, 17, -1],
        yaw: YAW,
        lean: 16,
        feet: SET,
      },
      uke: {
        ...ukeStand(UKE_X),
        p: [32.5, 23.5, 1],
        yaw: 20,
        rot: 24,
        lean: 6,
      },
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
        yaw: CARRIED_YAW,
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
        yaw: YAW + 20,
        lean: 84,
        feet: SET,
      },
      uke: overShoulder,
      toriGrip: HUG,
      ukeGrip: CARRIED,
    },
    // Uke is nearly down: the right hand lets go of the belt and joins the left on the sleeve.
    {
      t: 1.6,
      hit: true,
      tori: { p: [37.5, 19.4, -0.05], yaw: FOLLOW, lean: 72, feet: SET },
      uke: landed(0),
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
    {
      t: 1.95,
      tori: { p: [37.5, 20.5, -0.05], yaw: FOLLOW - 5, lean: 52, feet: SET },
      uke: landed(0.8),
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
    {
      t: 3.2,
      tori: { p: [37.5, 21, -0.05], yaw: FOLLOW - 5, lean: 44, feet: SET },
      uke: landed(1),
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
  ],
};
