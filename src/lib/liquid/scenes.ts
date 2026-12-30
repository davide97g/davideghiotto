import type { Drop, Ribbon, Scene } from "./liquid";

/**
 * Ribbon paths. A point is [x, y, z, half-width] in the art square: x and y run
 * from -1 to 1 with y up, z > 0 passes in front of the portrait and z < 0 behind.
 * The hero paths are tuned to this one photo: no point with z > 0 crosses the
 * face, so a new portrait needs new points.
 */
const heroRibbons: Ribbon[] = [
  // The wide sweep: behind the head, down the left side, low across the front.
  { delay: 0.15, time: 2.6, twist: 5.5, thick: 0.5, seed: 1, pts: [[2.4, 1.3, -0.5, 0.1], [1.75, 0.98, -0.5, 0.14], [1, 0.92, -0.6, 0.18], [0.2, 0.96, -0.75, 0.22], [-0.45, 0.84, -0.75, 0.2], [-0.8, 0.36, -0.5, 0.16], [-0.8, -0.22, 0.05, 0.14], [-0.52, -0.68, 0.5, 0.16], [0.05, -0.88, 0.75, 0.2], [0.62, -0.76, 0.6, 0.18], [1, -0.3, 0.2, 0.14], [0.98, 0.26, -0.4, 0.13], [0.55, 0.5, -0.7, 0.1], [0, 0.3, -0.75, 0.05]] },
  // The scarf: over both shoulders, behind the neck.
  { delay: 1.1, time: 2.1, twist: 4, thick: 0.55, seed: 7, pts: [[2.2, 0.09, -0.2, 0.03], [1.6, -0.26, 0, 0.05], [1.12, -0.32, 0.3, 0.07], [0.72, -0.18, 0.35, 0.075], [0.42, -0.06, -0.1, 0.065], [0.05, -0.04, -0.5, 0.06], [-0.3, -0.06, -0.15, 0.065], [-0.6, -0.22, 0.35, 0.07], [-0.8, -0.16, 0.3, 0.045], [-0.9, -0.02, 0.1, 0.012], [-0.92, 0.04, 0, 0.01]] },
  { narrow: true, delay: 0.5, time: 1.9, twist: 6, thick: 0.5, seed: 11, pts: [[-0.34, 1.7, -0.3, 0.05], [-0.46, 1.25, -0.35, 0.07], [-0.66, 0.95, -0.4, 0.075], [-0.86, 0.72, -0.4, 0.05], [-0.96, 0.62, -0.4, 0.02], [-1, 0.6, -0.4, 0.01]] },
  { delay: 0.7, time: 2.2, twist: -5, thick: 0.5, seed: 13, pts: [[0.3, 0.24, -0.8, 0.01], [0.75, 0.39, -0.8, 0.012], [1.05, 0.59, -0.7, 0.07], [1.3, 0.29, -0.6, 0.08], [1.35, -0.16, -0.4, 0.07], [1.6, -0.61, -0.2, 0.09], [2.2, -0.86, 0, 0.12], [2.7, -0.96, 0, 0.12]] },
];

/** [x, y, z, phase, speed, orbit, radius] */
const heroDrops: Drop[] = [
  [-0.62, 0.62, -0.4, 0, 0.5, 0.07, 0.032],
  [-0.98, -0.62, 0.2, 2, -0.4, 0.05, 0.02],
  [0.15, 0.72, -0.5, 1, 0.45, 0.09, 0.034],
  [1.12, 0.02, 0.2, 3, 0.5, 0.08, 0.03],
  [0.95, 0.78, -0.3, 4, -0.5, 0.1, 0.022],
  [-0.72, -0.72, 0.6, 5, 0.4, 0.05, 0.026],
  [0.42, -0.34, 0.6, 2.4, -0.5, 0.06, 0.022],
  [-0.5, 0.2, -0.5, 1.2, 0.6, 0.05, 0.016],
  [1.2, -0.32, 0.3, 0.4, 0.5, 0.06, 0.018],
];

/** Where the portrait sits in the art square: [left, bottom, width, height]. */
export const PORTRAIT_RECT = [-0.8, -1, 1.7445, 1.5] as const;

export const heroScene: Scene = {
  ribbons: heroRibbons,
  drops: heroDrops,
  figure: { mask: "/portrait-mask.webp", rect: PORTRAIT_RECT },
};

export const footerScene: Scene = {
  ribbons: [
    { delay: 0, time: 2.4, twist: 6, thick: 0.5, seed: 2, pts: [[-1.5, 0.9, 0, 0.02], [-1.05, 0.75, 0, 0.05], [-0.75, 0.3, 0.1, 0.15], [-0.2, -0.3, 0.3, 0.26], [0.45, -0.25, 0.3, 0.24], [0.9, 0.3, 0, 0.19], [1.5, 0.6, -0.2, 0.2], [2.4, 0.4, -0.2, 0.2], [3, 0.4, 0, 0.2]] },
  ],
  drops: [
    [-0.55, -0.45, 0.2, 0, 0.5, 0.1, 0.05],
    [0.3, 0.35, 0.2, 2, 0.4, 0.1, 0.04],
  ],
};
