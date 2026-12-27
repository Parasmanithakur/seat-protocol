import Phaser from 'phaser';
import { W, H } from './ui';
import { unlock } from './audio';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { ModeScene } from './scenes/ModeScene';
import { SelectScene } from './scenes/SelectScene';
import { RoundScene } from './scenes/RoundScene';
import { GameOverScene } from './scenes/GameOverScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#1d2b35',
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, MenuScene, ModeScene, SelectScene, RoundScene, GameOverScene],
});

window.addEventListener('pointerdown', unlock, { passive: true });
document.getElementById('loading')?.remove();

// handle for testing in the browser console (dev server only)
if (import.meta.env.DEV) (window as unknown as { game: Phaser.Game }).game = game;

// offline support, only over https and never inside an embedded frame
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window.self) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
