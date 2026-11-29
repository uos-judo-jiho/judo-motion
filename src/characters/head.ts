/**
 * Head styles, built around the head's centre from capsules. All fit the ~4.8 radius the contact solver assumes.
 *
 * Every stroke is drawn from every camera angle; the rasterizer's per-pixel depth decides what shows.
 * Features sit on the surface they belong to, so they neither vanish into it nor stick out past its outline.
 */
import type { CameraView } from "../core/camera";
import { SIDES, add, sign } from "../core/rig";
import type { Body, V3 } from "../core/rig";
import type { Character, Rgb } from "./index";

export interface Pen {
  put: (a: V3, b: V3, ra: number, rb: number, col: Rgb, shade?: Rgb) => void;
  ball: (p: V3, r: number, col: Rgb, shade?: Rgb) => void;
}

/** A capsule in head axes: [forward, up] at each end, centred on the head's midline. */
interface Shell {
  a: readonly [number, number];
  b: readonly [number, number];
  ra: number;
  rb: number;
}

/** How far forward the shell's surface reaches at the given side offset and height. */
export function surfaceAt(s: Shell, side: number, up: number): number {
  let best = -Infinity;
  for (let i = 0; i <= 16; i++) {
    const k = i / 16,
      fw = s.a[0] + (s.b[0] - s.a[0]) * k,
      u = s.a[1] + (s.b[1] - s.a[1]) * k,
      r = s.ra + (s.rb - s.ra) * k,
      d = r * r - side * side - (up - u) ** 2;
    if (d >= 0) best = Math.max(best, fw + Math.sqrt(d));
  }
  return best;
}

// Human heads: a face in front, a hair shell behind and above. Where they meet is the hairline.
const FACE: Shell = { a: [1.0, 0], b: [0.9, -1.3], ra: 3.5, rb: 3.2 };
const BALD: Shell = { a: [-0.8, 1], b: [0.5, -1.4], ra: 4.5, rb: 3.4 };
const BEAR: Shell = { a: [-0.4, 0.6], b: [0.2, -1], ra: 4.6, rb: 4.2 };
const CAT: Shell = { a: [-0.4, 0.5], b: [0.2, -1.1], ra: 4.5, rb: 4 };
const ROBOT: Shell = { a: [0, 1.2], b: [0.1, -1.4], ra: 4.5, rb: 4.2 };

export function drawHead(
  { put, ball }: Pen,
  body: Body,
  c: Character,
  line: Rgb,
  // Kept for callers; the head no longer needs to know where the camera is.
  _view?: CameraView,
): void {
  const { look, up, headRight } = body,
    [skin, skinD] = c.skin,
    [hair, hairD] = c.hair,
    accent = c.accent ?? skin;
  const h = (fw: number, u: number, sd = 0): V3 =>
    add(add(add(body.head, look, fw), up, u), headRight, sd);
  const shell = (s: Shell, col: Rgb, shade?: Rgb) =>
    put(h(...s.a), h(...s.b), s.ra, s.rb, col, shade);
  /** A point sunk `depth` into the shell's surface, so a small stroke there shows only from the front. */
  const on = (s: Shell, u: number, sd: number, depth: number): V3 =>
    h(surfaceAt(s, sd, u) - depth, u, sd);
  const eyes = (s: Shell, col: Rgb, u = -0.2, sd = 1.6, r = 0.62) => {
    for (const k of SIDES) {
      const x = sd * sign(k);
      put(on(s, u, x, r * 0.55), on(s, u - 0.7, x, r * 0.55), r, r, col);
    }
  };
  const ears = () => {
    for (const k of SIDES) ball(h(-0.5, -0.95, 3.2 * sign(k)), 0.75, skinD);
  };
  const nose = () => ball(h(4.2, -0.9), 0.7, skin, skinD);
  // The hair shell sits behind the face; seen from the front only its top shows, as a fringe.
  const hairCap = (r = 4.45) => {
    ball(h(-0.6, 1.1), r, hair, hairD);
    shell(FACE, skin, skinD);
    nose();
  };

  switch (c.head) {
    case "short":
      hairCap();
      eyes(FACE, line);
      ears();
      break;
    case "ponytail":
      put(h(-4, 1.8), h(-6.4, -2.8), 1.8, 1, hair, hairD);
      ball(h(-4.2, 1.8), 1.3, 0xe05a6c);
      hairCap();
      eyes(FACE, line);
      ears();
      break;
    case "bun":
      ball(h(-2.2, 5), 2.2, hair, hairD);
      hairCap();
      eyes(FACE, line);
      ears();
      break;
    case "curly":
      hairCap(4.6);
      ball(h(-1.4, 3, -1.6), 2.4, hair, hairD);
      ball(h(-1.4, 3, 1.6), 2.4, hair, hairD);
      ball(h(0.9, 3.1, -0.9), 2.1, hair, hairD);
      eyes(FACE, line);
      break;
    case "bald":
      shell(BALD, skin, skinD);
      nose();
      if (c.beard) put(h(1.2, -3), h(2.6, -3.4), 1.9, 1.5, hair, hairD);
      for (const k of SIDES)
        put(
          on(BALD, 1.4, 1.5 * sign(k), 0.3),
          on(BALD, 1.4, 2.3 * sign(k), 0.3),
          0.6,
          0.6,
          hair,
        );
      eyes(BALD, line);
      ears();
      break;
    case "bear":
    case "panda": {
      const [ear, earD] = c.head === "panda" ? c.hair : c.skin;
      for (const k of SIDES) ball(h(-0.4, 4, 3 * sign(k)), 1.8, ear, earD);
      shell(BEAR, skin, skinD);
      put(h(2.4, -1.6), h(3.4, -1.7), 2.1, 1.7, accent);
      ball(h(4.7, -1), 0.9, line);
      if (c.head === "panda") {
        for (const k of SIDES)
          ball(on(BEAR, 0.1, 1.8 * sign(k), 1.45), 1.5, hair);
        eyes(BEAR, 0xffffff, 0.4, 1.8, 0.55);
      } else eyes(BEAR, line, 0.6, 1.8);
      break;
    }
    case "cat":
      for (const k of SIDES)
        put(
          h(-0.4, 3, 2.4 * sign(k)),
          h(-0.6, 6, 2.8 * sign(k)),
          1.9,
          0.4,
          skin,
          skinD,
        );
      shell(CAT, skin, skinD);
      put(h(-2.6, 3.4), h(-0.4, 4.2), 0.6, 0.6, skinD);
      ball(h(2.6, -1.8), 1.9, accent);
      ball(h(4.3, -1.1), 0.65, 0xe06a7a);
      eyes(CAT, line, 0.5, 1.8);
      break;
    case "robot":
      put(h(0, 4), h(0, 6.4), 0.6, 0.6, hair);
      ball(h(0, 6.8), 1.1, accent);
      shell(ROBOT, skin, skinD);
      for (const k of SIDES)
        ball(h(-0.8, -0.2, 3.6 * sign(k)), 1.3, hair, hairD);
      put(
        on(ROBOT, 0.2, -1.9, 1.5),
        on(ROBOT, 0.2, 1.9, 1.5),
        1.6,
        1.6,
        0x22283a,
      );
      eyes(ROBOT, accent, 0.5, 1.6, 0.55);
      break;
  }
}
