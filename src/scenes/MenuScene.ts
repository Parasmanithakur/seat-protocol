import Phaser from 'phaser';
import { PLACES } from '../places';
import { W, H, txt, button, goFullscreen, markOpened, loadStars, loadBest } from '../ui';
import { isMuted, setMuted, sfx } from '../audio';

/** Pick a place. */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    markOpened(this);
    this.add.rectangle(W / 2, H / 2, W, H, 0x1d2b35);
    for (let y = 0; y < H; y += 24) for (let x = (y / 24) % 2 ? 0 : 24; x < W; x += 48) this.add.rectangle(x + 12, y + 12, 24, 24, 0x22323e);

    this.add.image(W / 2 - 100, 56, 'you').setScale(3);
    this.add.image(W / 2 + 100, 56, 'p_bus_stranger').setScale(3);
    txt(this, W / 2, 44, 'SEAT', 18, '#ffd23f').setStroke('#1b1f2a', 6);
    txt(this, W / 2, 80, 'PROTOCOL', 16, '#ffffff').setStroke('#1b1f2a', 6);
    txt(this, W / 2, 106, 'WHERE DO YOU SIT?', 8, '#9fb3c1');

    const stars = loadStars();
    const top = 150;
    const gap = Math.min(92, (H - top - 130) / PLACES.length); // leaves room for the random button
    PLACES.forEach((p, i) => {
      const y = top + i * gap;
      const got = p.levels.reduce((a, l) => a + (stars[`${p.id}:${l.id}`] ?? 0), 0);
      const c = button(this, W / 2, y, 312, gap - 12, '', () => {
        goFullscreen(this);
        this.scene.start('Mode', { placeId: p.id });
      }, p.color);
      c.add(txt(this, -148, -8, p.name, 12, '#ffffff').setOrigin(0, 0.5));
      c.add(txt(this, -148, 12, p.blurb.length > 34 ? p.blurb.slice(0, 33) + '…' : p.blurb, 8, '#e8f0f5').setOrigin(0, 0.5));
      c.add(txt(this, 146, -8, `${got}/${p.levels.length * 3}`, 8, '#ffd23f').setOrigin(1, 0.5));
      c.add(this.add.image(146 - 44, -8, 'star').setScale(1.5));
    });

    // Random Rush: every round is a different place
    const bestMix = loadBest()['rush:mix'] ?? 0;
    const ry = top + (PLACES.length - 1) * gap + gap / 2 + 32;
    const rb = button(this, W / 2, ry, 312, 48, '', () => {
      goFullscreen(this);
      this.scene.start('Round', { placeId: PLACES[0].id, mode: 'rush', round: 1, lives: 3, score: 0, streak: 0, mix: true });
    }, 0xd9602e);
    rb.add(txt(this, -144, -8, 'RANDOM RUSH', 12, '#ffffff').setOrigin(0, 0.5));
    rb.add(txt(this, -144, 12, 'Every round, a different place', 8, '#ffe9d6').setOrigin(0, 0.5));
    rb.add(txt(this, 146, -8, `BEST ${bestMix}`, 8, '#ffd23f').setOrigin(1, 0.5));

    const toggle = () => (isMuted() ? 'SOUND OFF' : 'SOUND ON');
    const t = txt(this, W / 2, H - 28, toggle(), 8, '#9fb3c1');
    t.setInteractive({ useHandCursor: true }).on('pointerup', () => {
      setMuted(!isMuted());
      t.setText(toggle());
      sfx.click();
    });
    txt(this, W / 2, H - 10, 'v0.1', 8, '#4a5866');
  }
}
