import Phaser from 'phaser';
import { getPlace } from '../places';
import { W, H, txt, button, loadBest } from '../ui';

/** Pick a mode for the chosen place. */
export class ModeScene extends Phaser.Scene {
  constructor() {
    super('Mode');
  }

  create(data: { placeId: string }) {
    const place = getPlace(data.placeId);
    const best = loadBest();
    this.add.rectangle(W / 2, H / 2, W, H, 0x1d2b35);
    this.add.rectangle(W / 2, 70, W, 100, place.color);
    txt(this, W / 2, 50, place.name, 20, '#ffffff').setStroke('#1b1f2a', 6);
    txt(this, W / 2, 90, place.blurb, 8, '#ffffff');

    txt(this, W / 2, 150, place.rules, 8, '#ffd23f');

    const y0 = 230;
    const mode = (y: number, title: string, sub: string, mode: 'levels' | 'rush' | 'endless', fill: number, extra: string) => {
      const c = button(this, W / 2, y, 312, 84, '', () => this.scene.start(mode === 'levels' ? 'Select' : 'Round', { placeId: place.id, mode, round: 1, lives: 3, score: 0, streak: 0 }), fill);
      c.add(txt(this, -144, -22, title, 12, '#ffffff').setOrigin(0, 0.5));
      c.add(txt(this, -144, 2, sub, 8, '#e8f0f5').setOrigin(0, 0.5));
      if (extra) c.add(txt(this, -144, 24, extra, 8, '#ffd23f').setOrigin(0, 0.5));
    };
    mode(y0, 'LEVELS', 'Hand-made rooms to solve', 'levels', 0x3fa34d, '');
    mode(y0 + 100, 'RUSH', 'Beat the shrinking clock', 'rush', 0xd9602e, `BEST ${best[`rush:${place.id}`] ?? 0}`);
    mode(y0 + 200, 'ENDLESS', 'Unlimited rooms, 3 lives', 'endless', 0x3b6ea5, `BEST ${best[`endless:${place.id}`] ?? 0}`);

    button(this, W / 2, H - 40, 140, 36, 'BACK', () => this.scene.start('Menu'), 0x4a5866);
  }
}
