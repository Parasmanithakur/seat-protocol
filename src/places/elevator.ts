import type { Place } from '../engine/types';
import { makeLevel } from '../engine/parse';
import { TOP } from '../engine/geo';
import { H } from '../ui';
import { gfx, box, label } from '../render/draw';

export const elevator: Place = {
  id: 'elevator',
  name: 'ELEVATOR',
  blurb: 'Corners first. Personal space always.',
  color: 0x6b7782,
  rules: 'Perfume, coughs and suitcases cost points.\nCorners and distance win them.',
  seat: 'stand',
  decorTop: 44,
  margin: 40,
  tokens: {
    a: { kind: 'seat', person: 'stranger' },
    p: { kind: 'seat', person: 'perfume' },
    c: { kind: 'seat', person: 'cougher' },
    u: { kind: 'seat', person: 'suitcase' },
    t: { kind: 'seat', person: 'caller' },
  },
  people: {
    stranger: { name: 'STRANGER', tip: '', shirt: '#6b8fb8', hair: '#2a1d14', skin: '#f1c8a0', generic: true, effects: [{ where: 'adj', delta: -25, label: 'Way too close' }] },
    perfume: {
      name: 'PERFUME',
      tip: 'PERFUME: a cloud you can taste',
      shirt: '#d94f8a',
      hair: '#c9a23a',
      skin: '#e0ac80',
      effects: [
        { where: 'adj', delta: -35, label: 'Perfume cloud' },
        { where: 'near', delta: -15, label: 'Faint perfume' },
      ],
    },
    cougher: {
      name: 'COUGHER',
      tip: 'COUGHER: keep well away',
      shirt: '#7a9cc6',
      hair: '#8a8a8a',
      skin: '#f1c8a0',
      anim: 'cough',
      effects: [
        { where: 'adj', delta: -40, label: 'Coughing beside you' },
        { where: 'near', delta: -10, label: 'Coughing nearby' },
      ],
    },
    suitcase: { name: 'SUITCASE', tip: 'SUITCASE: rolls over your toes', shirt: '#2fb5a5', hair: '#2a1d14', skin: '#8d5a3b', effects: [{ where: 'adj', delta: -20, label: 'Suitcase on your toes' }] },
    caller: {
      name: 'CALLER',
      tip: 'CALLER: loud phone call',
      shirt: '#e08a2e',
      hair: '#5a3a20',
      skin: '#c68a5c',
      anim: 'chat',
      effects: [
        { where: 'adj', delta: -25, label: 'Loud phone call' },
        { where: 'near', delta: -15, label: 'Overhearing everything' },
      ],
    },
  },
  tags: {
    door: { delta: -15, label: 'Blocking the doors' },
    corner: { delta: 12, label: 'Corner: the classic spot' },
    middle: { delta: -15, label: 'Awkward middle' },
    panel: { delta: 8, label: 'Reach the buttons' },
  },
  extras: [],
  layouts: [['...', '...', '...'], ['....', '....', '....'], ['...', '...', '...', '...']],
  levels: [],
  captions: { PERFECT: ['Corner. Eyes on the floor numbers. Legend.'], DISASTER: ['You stood in the middle. Nobody forgives that.'] },
  autoTags: (x, y, cells) => {
    const cols = cells[0].length;
    const rows = cells.length;
    const t: string[] = [];
    if (y === 0) t.push('door');
    if ((x === 0 || x === cols - 1) && (y === 0 || y === rows - 1)) t.push('corner');
    if (x > 0 && x < cols - 1 && y > 0 && y < rows - 1) t.push('middle');
    if (x === cols - 1 && y === 0) t.push('panel');
    return t;
  },
  facing: () => 'up',
  draw(scene, geo) {
    const g = gfx(scene);
    box(g, 0x2a3036, 0, 0, 360, H);
    // the cabin
    box(g, 0xaab2b9, geo.x0 - 16, TOP + 4, geo.x1 - geo.x0 + 32, geo.y1 - TOP + 12, 0x6b747c);
    box(g, 0xc2c9cf, geo.x0 - 8, geo.y0 - 6, geo.x1 - geo.x0 + 16, geo.y1 - geo.y0 + 10);
    // doors at the front
    const mid = (geo.x0 + geo.x1) / 2;
    box(g, 0x8a95a0, mid - 52, TOP + 8, 50, 26, 0x555d66);
    box(g, 0x8a95a0, mid + 2, TOP + 8, 50, 26, 0x555d66);
    label(scene, mid, TOP + 22, 'DOORS', '#2a3036');
    // button panel on the right wall
    box(g, 0x3a4048, geo.x1 + 12, geo.y0, 16, geo.cell * 1.6, 0x1b1f2a);
    for (let i = 0; i < 4; i++) g.fillStyle(0xffd23f).fillRect(geo.x1 + 17, geo.y0 + 8 + i * 12, 6, 6);
    // handrail on the left wall
    box(g, 0x7f8a94, geo.x0 - 14, geo.y0 + 8, 5, geo.y1 - geo.y0 - 16);
  },
};

const lv = (id: string, title: string, hint: string, rows: string[]) => makeLevel(elevator, id, title, hint, rows);
elevator.levels = [
  lv('going-up', 'Going Up', 'Someone got in first.', ['...', '...', 'a..']),
  lv('perfume', 'Perfume Cloud', 'Follow your nose. Then avoid it.', ['p..', '...', '.a.']),
  lv('full-car', 'Full Car', 'Nobody wants to be here.', ['a.c', '...', '.u.', 't..']),
];
