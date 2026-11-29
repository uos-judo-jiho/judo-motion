import type { Technique } from "../core/scene";
import {
  CARRIED,
  FALLEN,
  FINISH,
  KUMI,
  TURNED,
  feet,
  opening,
  sideFall,
  ukeStand,
} from "./common";

// Tori turns 225 degrees, past straight-away by 45, so the right foot points to 11 o'clock.
// Parallel "11" stance set on that diagonal: both feet side by side, perpendicular to the direction tori faces.
const YAW = -45,
  SET = feet([42.95, 1.75], [36.55, -4.7]);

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
        p: [48, 20.6, 1],
        yaw: 130,
        lean: 8,
        feet: feet([42.6, 2.2], [54, 3]),
      },
      uke: { ...ukeStand(29), rot: 6, lean: 6 },
      toriGrip: KUMI,
      ukeGrip: KUMI,
    },
    {
      t: 0.72,
      tori: {
        p: [42.5, 18, 0.5],
        yaw: 70,
        lean: 10,
        feet: feet([42.9, 1.9], [45, -6, 3]),
      },
      uke: { ...ukeStand(29), p: [30, 23.3, 0], rot: 11, lean: 6 },
      toriGrip: TURNED,
      ukeGrip: CARRIED,
    },
    {
      t: 0.94,
      tori: { p: [39.5, 14.5, 0], yaw: YAW, lean: 26, feet: SET },
      uke: { ...ukeStand(29), p: [32, 23.5, 1], yaw: 20, rot: 22, lean: 8 },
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
        yaw: YAW,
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
        yaw: YAW,
        lean: 88,
        feet: SET,
      },
      uke: {
        // Keep the free elbow clear of tori’s head as uke turns over.
        elbowBias: { l: [0, 0, 1.4] },
        p: [51.8, 24, -17.6],
        yaw: -52,
        rot: 228,
        lean: 8,
        legs: { r: [12, -6, 4], l: [0, -22, 4] },
      },
      toriGrip: TURNED,
      ukeGrip: CARRIED,
    },
    {
      t: 1.6,
      hit: true,
      tori: { p: [39.15, 19.4, 2], yaw: YAW, lean: 74, feet: SET },
      uke: {
        ...sideFall([52.3, 4.2, -20.6], -72, 270, 0),
        elbowBias: { l: [0, 0, 1.4] },
      },
      toriGrip: KUMI,
      ukeGrip: FALLEN,
    },
    {
      t: 1.95,
      tori: { p: [39.15, 20.5, 2], yaw: YAW - 10, lean: 52, feet: SET },
      uke: sideFall([52.3, 4.4, -20.6], -72, 270, 0.8),
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
    {
      t: 3.2,
      tori: { p: [39.15, 21, 2], yaw: YAW - 10, lean: 44, feet: SET },
      uke: sideFall([52.3, 4.4, -20.6], -72, 270, 1),
      toriGrip: FINISH,
      ukeGrip: FALLEN,
    },
  ],
};
