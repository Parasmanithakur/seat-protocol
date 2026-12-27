// Small drawing helpers shared by the place backdrops.
import Phaser from 'phaser';
import { W, H, txt } from '../ui';

export const gfx = (scene: Phaser.Scene) => scene.add.graphics().setDepth(0);

/** Filled rectangle with an optional outline. */
export function box(g: Phaser.GameObjects.Graphics, color: number, x: number, y: number, w: number, h: number, stroke?: number) {
  g.fillStyle(color).fillRect(x, y, w, h);
  if (stroke !== undefined) g.lineStyle(3, stroke).strokeRect(x, y, w, h);
}

/** Checkered or striped floor over the whole screen. */
export function floor(g: Phaser.GameObjects.Graphics, a: number, b: number, size = 24) {
  for (let r = 0; r * size < H; r++) for (let c = 0; c * size < W; c++) g.fillStyle((r + c) % 2 === 0 ? a : b).fillRect(c * size, r * size, size, size);
}

export function label(scene: Phaser.Scene, x: number, y: number, s: string, color = '#ffffff') {
  return txt(scene, x, y, s, 8, color).setDepth(1);
}
