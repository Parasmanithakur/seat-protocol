import Phaser from 'phaser';
import { getPlace } from '../places';
import { W, H, txt, button, saveBest, loadBest } from '../ui';
import { sfx } from '../audio';

/** Shown when you run out of lives. */
export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  create(data: { placeId: string; mode: 'rush' | 'endless'; score: number; round: number; mix?: boolean }) {
    const place = getPlace(data.placeId);
    const key = `${data.mode}:${data.mix ? 'mix' : place.id}`; // a random run has its own best score
    const fresh = saveBest(key, data.score);
    const best = loadBest()[key] ?? 0;
    fresh ? sfx.newBest() : sfx.gameOver();

    this.add.rectangle(W / 2, H / 2, W, H, 0x1d2b35);
    txt(this, W / 2, 110, 'GAME OVER', 24, '#d94040').setStroke('#1b1f2a', 8);
    txt(this, W / 2, 170, `${data.mix ? 'ALL PLACES' : place.name} · ${data.mode.toUpperCase()}`, 8, '#9fb3c1');
    txt(this, W / 2, 240, 'SCORE', 10, '#ffffff');
    txt(this, W / 2, 275, String(data.score), 28, '#ffd23f').setStroke('#1b1f2a', 6);
    txt(this, W / 2, 330, `ROUND ${data.round}`, 10, '#ffffff');
    txt(this, W / 2, 370, fresh ? 'NEW BEST!' : `BEST ${best}`, 10, fresh ? '#3fbf5f' : '#9fb3c1');

    button(this, W / 2, 450, 240, 46, 'PLAY AGAIN', () => this.scene.start('Round', { placeId: place.id, mode: data.mode, round: 1, lives: 3, score: 0, streak: 0, mix: data.mix }), 0x3fa34d);
    if (!data.mix) button(this, W / 2, 516, 240, 40, 'MODES', () => this.scene.start('Mode', { placeId: place.id }), 0x3b6ea5);
    button(this, W / 2, data.mix ? 516 : 576, 240, 40, 'ALL PLACES', () => this.scene.start('Menu'), 0x4a5866);
  }
}
