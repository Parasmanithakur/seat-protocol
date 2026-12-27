import Phaser from 'phaser';
import { getPlace } from '../places';
import { W, H, txt, button, loadStars } from '../ui';

/** Level list for one place. A level unlocks when the one before it has at least one star. */
export class SelectScene extends Phaser.Scene {
  constructor() {
    super('Select');
  }

  create(data: { placeId: string }) {
    const place = getPlace(data.placeId);
    const stars = loadStars();
    this.add.rectangle(W / 2, H / 2, W, H, 0x1d2b35);
    this.add.rectangle(W / 2, 40, W, 80, place.color);
    txt(this, W / 2, 40, `${place.name} LEVELS`, 14, '#ffffff').setStroke('#1b1f2a', 5);

    place.levels.forEach((l, i) => {
      const y = 130 + i * 100;
      const got = stars[`${place.id}:${l.id}`] ?? 0;
      const open = i === 0 || (stars[`${place.id}:${place.levels[i - 1].id}`] ?? 0) > 0;
      const c = button(this, W / 2, y, 312, 84, '', () => open && this.scene.start('Round', { placeId: place.id, mode: 'levels', idx: i, round: 1, lives: 3, score: 0, streak: 0 }), open ? place.color : 0x39424b);
      c.add(txt(this, -144, -22, `${i + 1}. ${l.title}`, 10, open ? '#ffffff' : '#7b8791').setOrigin(0, 0.5));
      c.add(txt(this, -144, 4, open ? l.hint : 'LOCKED: earn a star on the last level', 8, open ? '#e8f0f5' : '#7b8791').setOrigin(0, 0.5));
      for (let s = 0; s < 3; s++) c.add(this.add.image(-114 + s * 32, 28, s < got ? 'star' : 'star_empty').setScale(2));
    });

    button(this, W / 2, H - 40, 140, 36, 'BACK', () => this.scene.start('Mode', { placeId: place.id }), 0x4a5866);
  }
}
