import Phaser from 'phaser';
import { sfx } from './audio';

export const W = 360;
// Width is fixed; height stretches to the phone's shape (640–800) so tall screens aren't letterboxed.
export const H = Math.round(Math.min(800, Math.max(640, (W * window.innerHeight) / Math.max(1, window.innerWidth))));
export const FONT = '"Press Start 2P", monospace';

/** True once a scene has been open long enough that a tap is a new tap, not the one that opened it. */
export const ready = (scene: Phaser.Scene) => scene.time.now - (scene.data.get('t0') ?? 0) > 250;
export const markOpened = (scene: Phaser.Scene) => scene.data.set('t0', scene.time.now);

export function txt(scene: Phaser.Scene, x: number, y: number, s: string, size = 8, color = '#ffffff') {
  return scene.add.text(x, y, s, { fontFamily: FONT, fontSize: `${size}px`, color, align: 'center', lineSpacing: 6 }).setOrigin(0.5);
}

/** Chunky pixel button with a pressed state. */
export function button(scene: Phaser.Scene, x: number, y: number, w: number, h: number, label: string, onTap: () => void, fill = 0x3fa34d) {
  const c = scene.add.container(x, y);
  const shadow = scene.add.rectangle(0, 4, w, h, 0x000000, 0.45);
  const body = scene.add.rectangle(0, 0, w, h, fill).setStrokeStyle(3, 0x1b1f2a);
  const t = txt(scene, 0, 0, label, 8);
  c.add([shadow, body, t]);
  body.setInteractive({ useHandCursor: true });
  body.on('pointerdown', () => {
    body.y = 3;
    t.y = 3;
  });
  body.on('pointerout', () => {
    body.y = 0;
    t.y = 0;
  });
  body.on('pointerup', () => {
    body.y = 0;
    t.y = 0;
    sfx.click();
    onTap();
  });
  return c;
}

export function goFullscreen(scene: Phaser.Scene) {
  try {
    if (!scene.scale.isFullscreen) scene.scale.startFullscreen();
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    o.lock?.('portrait').catch(() => {});
  } catch {
    /* fullscreen refused (e.g. inside an embedded frame) – game still works */
  }
}

function load(key: string): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}');
  } catch {
    return {};
  }
}
function save(key: string, data: Record<string, number>) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* storage unavailable – progress just won't persist */
  }
}

const STARS = 'seat-protocol.stars';
const BEST = 'seat-protocol.best';
/** Stars are stored per level as "place:level". */
export const loadStars = () => load(STARS);
export function saveStars(key: string, stars: number) {
  const all = load(STARS);
  all[key] = Math.max(all[key] ?? 0, stars);
  save(STARS, all);
}
/** Best scores are stored per "mode:place". */
export const loadBest = () => load(BEST);
export function saveBest(key: string, score: number): boolean {
  const all = load(BEST);
  const isNew = score > (all[key] ?? 0);
  if (isNew) {
    all[key] = score;
    save(BEST, all);
  }
  return isNew;
}

export function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* not supported */
  }
}
