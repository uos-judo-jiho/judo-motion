import type { Pose } from "../core/rig";
import type { Key, Technique } from "../core/types";
import { feet, grip } from "./common";

const uke: Pose = {
  p: [42, 4.5, 4],
  yaw: 180,
  rot: -90,
  head: 5,
  feet: feet([24, -1], [24, 10]),
};

/** Toes stay put: only the knees come down and the chest goes across. */
const toes = feet([43, -18.5], [55, -18.5]);

const ready: Pose = {
  p: [49, 14.5, -15],
  yaw: 90,
  lean: 30,
  rot: 15,
  feet: toes,
};

const hold: Pose = {
  p: [49, 13.5, -12],
  yaw: 90,
  rot: 102,
  feet: toes,
};

const bridge: Pose = { ...uke, p: [41, 8.5, 4], rot: -108, spin: 8, head: 16 };

const open = grip("rest", "rest");
const pin = grip("far-hip", "neck-under");
const key = (
  t: number,
  tori: Pose,
  receiver: Pose,
  toriGrip = pin,
  ukeGrip = open,
): Key => ({ t, tori, uke: receiver, toriGrip, ukeGrip });

export const yokoShihoGatame: Technique = {
  id: "yoko-shiho-gatame",
  ko: "가로누르기",
  ja: "横四方固",
  romaji: "Yoko-shiho-gatame",
  canonicalId: "yoko-shiho-gatame",
  group: "누르기",
  kind: "osaekomi",
  note: "받기의 오른쪽 옆에서 가슴을 맞대고, 왼손은 목 밑으로 어깨깃을, 오른손은 다리 사이로 띠를 잡아 누른다.",
  camera: { scale: 0.85, center: 48 },
  duration: 5.6,
  poster: 2,
  phases: [
    { name: "준비·진입", t: 0 },
    { name: "누르기 자세", t: 0.8 },
    { name: "누르기 유지", t: 1.4 },
    { name: "탈출 시도·대응", t: 2.6 },
    { name: "종료", t: 4.4 },
  ],
  keys: [
    key(0, ready, uke, open),
    key(0.8, { ...hold, p: [49, 13.8, -13], rot: 72 }, uke),
    key(1.4, hold, uke),
    key(2.6, hold, uke),
    key(3.15, { ...hold, p: [49, 13.8, -11.5] }, bridge),
    key(3.8, hold, uke),
    key(4.4, hold, uke),
    key(5.6, hold, uke),
  ],
};
