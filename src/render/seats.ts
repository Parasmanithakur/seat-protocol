import Phaser from 'phaser';
import type { Cell, Geo, Level, Place, SeatKind } from '../engine/types';
import { txt } from '../ui';

type G = Phaser.GameObjects.Graphics;

/** One seat, drawn from above with its back on the side opposite to where the person faces. */
function seat(g: G, kind: SeatKind, x: number, y: number, s: number, up: boolean) {
  const w = s * 0.8;
  const back = (color: number, h: number) => g.fillStyle(color).fillRect(x - w / 2, up ? y + s * 0.5 - 2 - h : y - s * 0.5 + 2, w, h);
  switch (kind) {
    case 'bus':
      g.fillStyle(0x3b5b92).fillRoundedRect(x - w / 2, y - s * 0.42, w, s * 0.84, 5);
      back(0x2b4470, s * 0.24);
      g.fillStyle(0x6f93cf).fillRect(x - w / 2 + 3, up ? y + s * 0.26 : y - s * 0.34, w - 6, 3);
      break;
    case 'cinema':
      g.fillStyle(0xa32a3a).fillRoundedRect(x - w / 2, y - s * 0.42, w, s * 0.84, 4);
      back(0x751b29, s * 0.26);
      g.fillStyle(0x5a1320).fillRect(x - w / 2 - 2, y - s * 0.3, 3, s * 0.6).fillRect(x + w / 2 - 1, y - s * 0.3, 3, s * 0.6);
      break;
    case 'desk': {
      // chair at the back, desk in front
      g.fillStyle(0x6b7782).fillRoundedRect(x - w * 0.42, up ? y : y - s * 0.4, w * 0.84, s * 0.4, 4);
      g.fillStyle(0xc9a06a).fillRect(x - w / 2, up ? y - s * 0.46 : y + s * 0.1, w, s * 0.36);
      g.fillStyle(0x8c6a3c).fillRect(x - w / 2, up ? y - s * 0.12 : y + s * 0.1, w, 3);
      break;
    }
    case 'chair':
      g.fillStyle(0x7a5a3a).fillRoundedRect(x - w * 0.4, y - s * 0.36, w * 0.8, s * 0.72, 6);
      back(0x5a3f26, s * 0.2);
      break;
    case 'stand':
      // two footprints on a floor tile
      g.fillStyle(0xb8c0c7).fillRoundedRect(x - s * 0.44, y - s * 0.44, s * 0.88, s * 0.88, 4);
      g.fillStyle(0x8e98a1).fillRoundedRect(x - s * 0.2, y - s * 0.22, s * 0.16, s * 0.34, 3).fillRoundedRect(x + s * 0.04, y - s * 0.22, s * 0.16, s * 0.34, 3);
      break;
  }
}

/** Draws every seat and table of a level, plus small icons for special seats (gross, sunny, outlet, priority). */
export function drawCells(scene: Phaser.Scene, place: Place, geo: Geo, level: Level) {
  const g = scene.add.graphics().setDepth(2);
  const s = geo.cell;
  for (const row of level.cells)
    for (const c of row) {
      const x = geo.cx(c.x);
      const y = geo.cy(c.y);
      if (c.kind === 'table') {
        const below = level.cells[c.y + 1]?.[c.x]?.kind === 'table';
        g.fillStyle(0x9a6b3c).fillRect(x - s * 0.5, y - s * 0.5, s, s);
        g.fillStyle(0xb98652).fillRect(x - s * 0.5, y - s * 0.5, s, s * 0.8);
        if (!below) g.fillStyle(0x6b4a2a).fillRect(x - s * 0.5, y + s * 0.3, s, s * 0.2);
      } else if (c.kind === 'seat') {
        seat(g, place.seat, x, y, s, c.face === 'up');
        marks(scene, g, c, x, y, s);
      }
    }
}

function marks(scene: Phaser.Scene, g: G, c: Cell, x: number, y: number, s: number) {
  if (c.blocked) {
    g.lineStyle(4, 0xd94040).lineBetween(x - s * 0.3, y - s * 0.3, x + s * 0.3, y + s * 0.3).lineBetween(x + s * 0.3, y - s * 0.3, x - s * 0.3, y + s * 0.3);
  }
  if (c.tags.includes('gross')) {
    g.fillStyle(0x8a9a2a, 0.85).fillCircle(x - s * 0.12, y, s * 0.14).fillCircle(x + s * 0.1, y + s * 0.1, s * 0.1).fillCircle(x + s * 0.02, y - s * 0.14, s * 0.07);
  }
  if (c.tags.includes('sunny')) {
    g.fillStyle(0xffe45c, 0.4).fillRect(x - s * 0.5, y - s * 0.5, s, s);
  }
  const badge = (letter: string, color: number) => {
    g.fillStyle(color).fillRect(x + s * 0.18, y - s * 0.5, s * 0.3, s * 0.3).lineStyle(1, 0x1b1f2a).strokeRect(x + s * 0.18, y - s * 0.5, s * 0.3, s * 0.3);
    txt(scene, x + s * 0.33, y - s * 0.35, letter, Math.max(8, Math.round(s * 0.2)), '#1b1f2a').setDepth(3);
  };
  if (c.tags.includes('priority')) badge('P', 0x7fc8e8);
  if (c.tags.includes('outlet')) badge('E', 0xffd23f);
}
