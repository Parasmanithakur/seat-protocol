import { W, H } from '../ui';
import type { Geo, Level, Place } from './types';

export const TOP = 64; // HUD height
export const BOTTOM = 190; // area reserved for the info / result panel

/** Fits the grid on screen: biggest cell that fits, aisle columns narrower, centred under the place's decor. */
export function computeGeo(place: Place, level: Level): Geo {
  const colW = Array.from({ length: level.cols }, (_, x) => (level.cells.every((row) => row[x].kind === 'gap') ? 0.55 : 1));
  const total = colW.reduce((a, b) => a + b, 0);
  const availH = H - TOP - BOTTOM - place.decorTop - 12;
  const cell = Math.floor(Math.min((W - 2 * (place.margin ?? 8)) / total, availH / level.rows, 76));
  const left = (W - total * cell) / 2;
  const top = TOP + place.decorTop + (availH - level.rows * cell) / 2 + 6;
  const before = colW.map((_, i) => colW.slice(0, i).reduce((a, b) => a + b, 0));
  return {
    cell,
    colW,
    scale: Math.max(2, Math.min(4, Math.floor((cell * 0.92) / 16))),
    cx: (x) => left + (before[x] + colW[x] / 2) * cell,
    cy: (y) => top + (y + 0.5) * cell,
    x0: left,
    x1: left + total * cell,
    y0: top,
    y1: top + level.rows * cell,
  };
}
