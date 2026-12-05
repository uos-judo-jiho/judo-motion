import type { Technique } from "../core/scene";
import {
  CARRIED,
  FALLEN,
  FINISH,
  KUMI,
  TURNED,
  feet,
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

// Parallel "11" stance on the 11 o'clock diagonal: both feet side by side, perpendicular to the direction tori faces.
const SET = feet([42.95, 1.75], [36.55, -4.7]);

export const seoiNage: Technique = {
  id: "seoi-nage",
  ko: "업어치기",
  ja: "背負投",
  romaji: "Seoi-nage",
  canonicalId: "seoi-nage",
  group: "손기술",
  note: "오른발부터 파고들어 두 발을 11자로 나란히 놓고, 상대를 등에 업어 어깨 너머로 메친다.",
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
    ...turnIn(
      SET,
      { toriGrip: KUMI, ukeGrip: KUMI },
      { toriGrip: TURNED, ukeGrip: CARRIED },
    ),
    {
      t: 0.94,
      tori: { p: [39.5, 14.5, 0], yaw: YAW, lean: 26, feet: SET },
      uke: { ...ukeStand(UKE_X), p: [32, 23.5, 1], yaw: 20, rot: 22, lean: 8 },
      toriGrip: TURNED,
      ukeGrip: CARRIED,
    },
    {
      t: 1.22,
      tori: {
        // Keep the elbow on a continuous arc as uke rolls over the shoulder.
        elbowBias: { r: [0.4, 1.1, 0.3] },
        p: [39.3, 20, 1],
        yaw: YAW,
        lean: 66,
        head: -10,
        feet: SET,
      },
      uke: {
        p: [42.5, 34, 0],
        yaw: CARRIED_YAW,
        rot: 112,
        legs: { r: [0, -16, 4], l: [-10, -30, 4] },
      },
      toriGrip: TURNED,
      ukeGrip: CARRIED,
    },
    {
      t: 1.44,
      tori: {
        elbowBias: { r: [-1.2, -1.1, 1.4] },
        p: [39.15, 20, 2],
        yaw: YAW + 20,
        lean: 88,
        feet: SET,
      },
      uke: overShoulder,
      toriGrip: TURNED,
      ukeGrip: CARRIED,
    },
    {
      t: 1.6,
      hit: true,
      tori: { p: [39.15, 19.4, 2], yaw: FOLLOW, lean: 74, feet: SET },
      uke: landed(0),
      toriGrip: KUMI,
      ukeGrip: FALLEN,
    },
    {
      t: 1.95,
      tori: { p: [39.15, 20.5, 2], yaw: FOLLOW - 5, lean: 52, feet: SET },
      uke: landed(0.8),
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
    {
      t: 3.2,
      tori: { p: [39.15, 21, 2], yaw: FOLLOW - 5, lean: 44, feet: SET },
      uke: landed(1),
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
  ],
};
