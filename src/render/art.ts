import Phaser from 'phaser';
import type { Person } from '../engine/types';

// A person seen from above, facing up: nose and ears on the head, shoulders behind it.
const HEAD = [
  '.......nn.......',
  '.....kkkkkk.....',
  '....khhhhhhk....',
  '...khhhhhhhhk...',
  '..nkhhhhhhhhkn..',
  '..nkhhhhhhhhkn..',
  '...khhhhhhhhk...',
  '....khhhhhhk....',
  '..kkkkhhhhkkkk..',
  '.kssssssssssssk.',
  'kssssssssssssssk',
  'kssssssssssssssk',
  'kssssssssssssssk',
  'kssssssssssssssk',
  '.kssssssssssssk.',
  '..kkkkkkkkkkkk..',
];
const STAR = ['....k....', '...kSk...', 'kkkSSSkkk', '.kSSSSSk.', '..kSSSk..', '.kSSkSSk.', '.kk...kk.'];
const HEART = ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];

function paint(scene: Phaser.Scene, key: string, rows: string[], pal: Record<string, string>) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, Math.max(...rows.map((r) => r.length)), rows.length);
  if (!tex) return;
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (!pal[c]) return;
      tex.context.fillStyle = pal[c];
      tex.context.fillRect(x, y, 1, 1);
    }),
  );
  tex.refresh();
}

export const personKey = (placeId: string, personId: string) => `p_${placeId}_${personId}`;

export function makePersonTexture(scene: Phaser.Scene, placeId: string, personId: string, p: Person) {
  paint(scene, personKey(placeId, personId), HEAD, { k: '#1b1f2a', h: p.hair, n: p.skin, s: p.shirt });
}

export function makeSharedTextures(scene: Phaser.Scene) {
  paint(scene, 'star', STAR, { k: '#1b1f2a', S: '#ffd23f' });
  paint(scene, 'star_empty', STAR, { k: '#1b1f2a', S: '#4a5866' });
  paint(scene, 'heart', HEART, { r: '#d94f4f' });
  paint(scene, 'heart_empty', HEART, { r: '#4a5866' });
  paint(scene, 'you', HEAD, { k: '#1b1f2a', h: '#3b2a1e', n: '#e0ac80', s: '#3fa34d' });
}
