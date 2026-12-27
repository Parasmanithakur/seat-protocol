import type { Place } from '../engine/types';
import { makeLevel } from '../engine/parse';
import { TOP } from '../engine/geo';
import { H } from '../ui';
import { gfx, box, floor, label } from '../render/draw';

const SPINES = [0xc0392b, 0x2e86c1, 0x27ae60, 0xf1c40f, 0x8e44ad, 0xe67e22, 0x16a085];

export const library: Place = {
  id: 'library',
  name: 'LIBRARY',
  blurb: 'Quiet, near an outlet, far from the whisperers.',
  color: 0x7a5a3a,
  rules: 'Typists, whisperers and snackers cost points.\nOutlets and window light win them.',
  seat: 'chair',
  decorTop: 40,
  margin: 20,
  tokens: {
    T: { kind: 'table' },
    a: { kind: 'seat', person: 'reader' },
    t: { kind: 'seat', person: 'typist' },
    h: { kind: 'seat', person: 'whisperer' },
    e: { kind: 'seat', person: 'eater' },
    z: { kind: 'seat', person: 'snorer' },
    o: { kind: 'seat', tags: ['outlet'] },
    n: { kind: 'seat', tags: ['window'] },
  },
  people: {
    reader: {
      name: 'READER',
      tip: '',
      shirt: '#6b8fb8',
      hair: '#2a1d14',
      skin: '#f1c8a0',
      generic: true,
      effects: [
        { where: 'side', delta: -15, label: 'No elbow room' },
        { where: 'opp', delta: -8, label: 'Staring across the table' },
      ],
    },
    typist: {
      name: 'TYPIST',
      tip: 'TYPIST: clack clack clack',
      shirt: '#2fb5a5',
      hair: '#5a3a20',
      skin: '#e0ac80',
      anim: 'type',
      effects: [
        { where: 'adj', delta: -25, label: 'Keyboard clatter' },
        { where: 'near', delta: -12, label: 'Faint clacking' },
      ],
    },
    whisperer: {
      name: 'WHISPER',
      tip: 'WHISPER: shhh, they never do',
      shirt: '#e08a2e',
      hair: '#b33a2a',
      skin: '#c68a5c',
      anim: 'chat',
      effects: [
        { where: 'adj', delta: -30, label: 'Whispering' },
        { where: 'near', delta: -15, label: 'Whispers carry' },
      ],
    },
    eater: {
      name: 'SNACKER',
      tip: 'SNACKER: crunching chips',
      shirt: '#e0a020',
      hair: '#2a1d14',
      skin: '#8d5a3b',
      anim: 'munch',
      effects: [
        { where: 'adj', delta: -25, label: 'Crunching chips' },
        { where: 'opp', delta: -15, label: 'Eating across from you' },
      ],
    },
    snorer: { name: 'SNORER', tip: 'SNORER: asleep on a textbook', shirt: '#7a9cc6', hair: '#8a8a8a', skin: '#f1c8a0', anim: 'sleep', effects: [{ where: 'adj', delta: -20, label: 'Snoring' }, { where: 'near', delta: -10, label: 'Snoring nearby' }] },
  },
  tags: {
    outlet: { delta: 15, label: 'Power outlet' },
    window: { delta: 10, label: 'Window light' },
    door: { delta: -10, label: 'Door traffic' },
  },
  extras: ['o', 'n', 'g'],
  layouts: [['...|...', 'TTT|TTT', '...|...'], ['...|...', 'TTT|TTT', '...|...', '###|###', '...|...', 'TTT|TTT', '...|...']],
  levels: [],
  captions: { PERFECT: ['Outlet, quiet and a view. Peak study.'], DISASTER: ['You have been shushed. Publicly.'] },
  autoTags: (x, y, cells) => (x === cells[0].length - 1 && y === cells.length - 1 ? ['door'] : []),
  facing: (x, y, cells) => (cells[y + 1]?.[x]?.kind === 'table' ? 'down' : 'up'),
  draw(scene, geo, level) {
    const g = gfx(scene);
    floor(g, 0x6a7f70, 0x647967, 24);
    level.cells[0].forEach((c, x) => c.kind === 'gap' && box(g, 0x55695c, geo.cx(x) - geo.cell * 0.25, TOP, geo.cell * 0.5, H - TOP));
    // bookshelves
    box(g, 0x4a321c, 0, TOP, 360, 36);
    for (let i = 0; i < 30; i++) box(g, SPINES[(i * 3) % SPINES.length], 6 + i * 11.5, TOP + 5 + (i % 3), 9, 22 - (i % 3));
    box(g, 0x2e1f10, 0, TOP + 30, 360, 6);
    // window on the left wall, door at the bottom right
    for (let y = 0; y < level.rows; y += 3) box(g, 0xcfe9f7, 2, geo.cy(y) - geo.cell * 0.4, 14, geo.cell * 1.4, 0x4a321c);
    box(g, 0x7a5230, geo.x1 - geo.cell * 0.9, geo.y1 + 4, geo.cell * 0.8, 10, 0x4a3018);
    label(scene, geo.x1 - geo.cell * 0.5, geo.y1 + 22, 'DOOR', '#e8f0e8');
  },
};

const lv = (id: string, title: string, hint: string, rows: string[]) => makeLevel(library, id, title, hint, rows);
library.levels = [
  lv('quiet-hour', 'Quiet Hour', 'Study in peace.', ['.a.|...', 'TTT|TTT', '...|.t.']),
  lv('low-battery', 'Low Battery', 'Your laptop is at 3%.', ['o..|.a.', 'TTT|TTT', '.t.|..o', '###|###', '...|...', 'TTT|TTT', 'h..|..n']),
  lv('finals-week', 'Finals Week', 'Everyone is here. Find a seat.', ['a.e|.t.', 'TTT|TTT', '.z.|h.a', '###|###', '...|.o.', 'TTT|TTT', 'a.n|...']),
];
