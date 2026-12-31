import type { Pose } from "../core/rig";
import type { Key, Technique } from "../core/types";
import { feet, grip } from "./common";

const uke: Pose = {
  p: [36, 4.5, 2],
  yaw: 180,
  rot: -90,
  head: 5,
  feet: feet([18, -3], [18, 8]),
};

/** Toes stay put while the hips sink and the chest slides forward. */
const toes = feet([72.5, -7], [72.5, 11]);

const ready: Pose = {
  p: [66, 15.4, 2],
  yaw: 180,
  rot: 30,
  lean: 25,
  feet: toes,
};

const hold: Pose = {
  p: [57.5, 13.4, 2],
  yaw: 180,
  rot: 103,
  lean: 4,
  head: -18,
  feet: toes,
};

const bridge: Pose = { ...uke, p: [34.5, 9.2, 2], rot: -108, head: 14 };

const open = grip("rest", "rest");
const pin = grip("belt-side", "belt-side");
const hug = grip("back", "back");
const key = (
  t: number,
  tori: Pose,
  receiver: Pose,
  toriGrip = pin,
  ukeGrip = hug,
): Key => ({ t, tori, uke: receiver, toriGrip, ukeGrip });

export const kamiShihoGatame: Technique = {
  id: "kami-shiho-gatame",
  ko: "위누르기",
  ja: "上四方固",
  romaji: "Kami-shiho-gatame",
  canonicalId: "kami-shiho-gatame",
  group: "누르기",
  kind: "osaekomi",
  note: "받기의 머리 위쪽에서 가슴으로 가슴을 덮고, 두 손으로 양 옆구리의 띠를 잡아 누른다.",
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
    key(0, ready, uke, open, open),
    key(0.8, { ...hold, p: [61, 14.6, 2], rot: 71 }, uke, pin, open),
    key(1.4, hold, uke),
    key(2.6, hold, uke),
    key(3.15, { ...hold, p: [58.5, 14.6, 2], rot: 93, head: -26 }, bridge),
    key(3.8, hold, uke),
    key(4.4, hold, uke),
    key(5.6, hold, uke),
  ],
};
