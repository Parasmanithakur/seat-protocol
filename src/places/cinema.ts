import type { Place } from '../engine/types';
import { makeLevel } from '../engine/parse';
import { TOP } from '../engine/geo';
import { H } from '../ui';
import { gfx, box, label } from '../render/draw';

export const cinema: Place = {
  id: 'cinema',
  name: 'CINEMA',
  blurb: 'The perfect view, minus the crunching.',
  color: 0x8a2f4a,
  rules: 'Tall heads, phones and crunchers cost points.\nThe middle of the room wins them.',
  seat: 'cinema',
  decorTop: 60,
  margin: 8,
  tokens: {
    a: { kind: 'seat', person: 'stranger' },
    k: { kind: 'seat', person: 'cruncher' },
    t: { kind: 'seat', person: 'tall' },
    p: { kind: 'seat', person: 'phone' },
    j: { kind: 'seat', person: 'kicker' },
    c: { kind: 'seat', person: 'couple' },
  },
  people: {
    stranger: { name: 'STRANGER', tip: '', shirt: '#6b8fb8', hair: '#2a1d14', skin: '#f1c8a0', generic: true, effects: [{ where: 'side', delta: -20, label: 'Armrest war' }] },
    cruncher: {
      name: 'CRUNCH',
      tip: 'CRUNCH: loud popcorn beside you',
      shirt: '#e0a020',
      hair: '#5a3a20',
      skin: '#c68a5c',
      anim: 'munch',
      effects: [
        { where: 'side', delta: -30, label: 'Popcorn crunching' },
        { where: 'near', delta: -10, label: 'Rustling snacks' },
      ],
    },
    tall: {
      name: 'TALL',
      tip: 'TALL: his head blocks the screen',
      shirt: '#444a55',
      hair: '#2a1d14',
      skin: '#8d5a3b',
      effects: [
        { where: 'front', delta: -40, label: 'Tall head blocks the screen' },
        { where: 'diag', delta: -8, label: 'Head in the way' },
      ],
    },
    phone: { name: 'PHONE', tip: 'PHONE: glare ruins the movie', shirt: '#8a4fd9', hair: '#b33a2a', skin: '#e0ac80', anim: 'phone', effects: [{ where: 'front', delta: -15, label: 'Phone glare' }] },
    kicker: { name: 'KICKER', tip: 'KICKER: kicks the seat in front', shirt: '#e0c030', hair: '#c9a23a', skin: '#f1c8a0', effects: [{ where: 'behind', delta: -30, label: 'Kid kicks your seat' }] },
    couple: { name: 'COUPLE', tip: "COUPLE: don't intrude", shirt: '#d94f8a', hair: '#5a3a20', skin: '#f1c8a0', effects: [{ where: 'side', delta: -15, label: 'Intruding on a date' }] },
  },
  tags: {
    sweet: { delta: 20, label: 'Perfect viewing spot' },
    front: { delta: -20, label: 'Neck-bending front row' },
    edge: { delta: -10, label: 'Skewed side view' },
    aisle: { delta: 5, label: 'Easy to slip out' },
  },
  extras: ['g'],
  layouts: [['...|...', '...|...', '...|...', '...|...', '...|...', '...|...'], ['...|...', '...|...', '...|...', '...|...', '...|...']],
  levels: [],
  captions: { PERFECT: ['Dead centre. The movie thanks you.'], DISASTER: ['You will not see a single frame.'] },
  autoTags: (x, y, cells) => {
    const cols = cells[0].length;
    const rows = cells.length;
    const t: string[] = [];
    if (Math.abs(x - (cols - 1) / 2) <= cols * 0.18 && y >= rows * 0.4 && y <= rows * 0.8) t.push('sweet');
    if (y <= 1) t.push('front');
    if (x === 0 || x === cols - 1) t.push('edge');
    if (cells[y][x - 1]?.kind === 'gap' || cells[y][x + 1]?.kind === 'gap') t.push('aisle');
    return t;
  },
  facing: () => 'up',
  draw(scene, geo, level) {
    const g = gfx(scene);
    box(g, 0x1d1030, 0, 0, 360, H);
    for (let y = 0; y < level.rows; y++) box(g, 0x24143c, 0, geo.cy(y) - geo.cell * 0.5, 360, 2);
    level.cells[0].forEach((c, x) => {
      if (c.kind !== 'gap') return;
      box(g, 0x2e1b4e, geo.cx(x) - geo.cell * 0.27, TOP, geo.cell * 0.54, H - TOP);
      for (let y = 0; y < level.rows; y++) g.fillStyle(0xffd23f).fillRect(geo.cx(x) - 2, geo.cy(y) - 2, 4, 4);
    });
    // glowing screen
    g.fillStyle(0x6f8fd6, 0.35).fillRect(14, TOP + 2, 332, 40);
    box(g, 0xdff0ff, 24, TOP + 8, 312, 28, 0x9bb7e8);
    label(scene, 180, TOP + 22, 'SCREEN', '#2a3a66');
  },
};

const lv = (id: string, title: string, hint: string, rows: string[]) => makeLevel(cinema, id, title, hint, rows);
cinema.levels = [
  lv('opening', 'Opening Night', 'Find the sweet spot.', ['aaa|aaa', 'a.a|a.a', 'aaa|aa.', 'a.a|aaa', '.aa|a.a', 'aaa|aaa']),
  lv('tall-order', 'Tall Order', 'He is tall. You are not.', ['aaa|aaa', 'a.a|a.a', 'aat|.aa', 'aa.|aaa', 'aaa|a.a', 'aa.|aaa']),
  lv('date-night', 'Date Night', 'Popcorn, phones and a couple.', ['aaa|aaa', 'a.a|.pa', 'aaa|aaa', 'c.c|a.a', 'a.k|aaa', 'aa.|jaa']),
];
