import type { Place } from '../engine/types';
import { makeLevel } from '../engine/parse';
import { TOP } from '../engine/geo';
import { H } from '../ui';
import { gfx, box, label } from '../render/draw';

export const bus: Place = {
  id: 'bus',
  name: 'BUS',
  blurb: 'Window, aisle or next to a stranger?',
  color: 0x3b6ea5,
  rules: 'Strangers, bags and kids cost points.\nWindows and empty pairs win them.',
  seat: 'bus',
  decorTop: 44,
  margin: 30,
  tokens: {
    a: { kind: 'seat', person: 'stranger' },
    c: { kind: 'seat', person: 'chatty' },
    m: { kind: 'seat', person: 'music' },
    z: { kind: 'seat', person: 'sleeper' },
    b: { kind: 'seat', person: 'bag' },
    k: { kind: 'seat', person: 'kid' },
    p: { kind: 'seat', tags: ['priority'] },
  },
  people: {
    stranger: { name: 'STRANGER', tip: '', shirt: '#6b8fb8', hair: '#2a1d14', skin: '#f1c8a0', generic: true, effects: [{ where: 'side', delta: -30, label: 'Next to a stranger' }] },
    chatty: {
      name: 'CHATTY',
      tip: 'CHATTY: never sit beside him',
      shirt: '#e08a2e',
      hair: '#5a3a20',
      skin: '#c68a5c',
      anim: 'chat',
      effects: [
        { where: 'side', delta: -45, label: 'Chatty seat-mate' },
        { where: 'near', delta: -10, label: 'Within earshot' },
      ],
    },
    music: { name: 'MUSIC', tip: 'MUSIC: headphones leak sound', shirt: '#8a4fd9', hair: '#b33a2a', skin: '#e0ac80', anim: 'music', effects: [{ where: 'side', delta: -20, label: 'Tinny headphones' }] },
    sleeper: { name: 'SLEEPER', tip: 'SLEEPER: leans on your shoulder', shirt: '#7a9cc6', hair: '#8a8a8a', skin: '#f1c8a0', anim: 'sleep', effects: [{ where: 'side', delta: -15, label: 'Sleeper leans on you' }] },
    bag: { name: 'BAG', tip: 'BAG: takes up two seats', shirt: '#2fb5a5', hair: '#2a1d14', skin: '#8d5a3b', effects: [{ where: 'side', delta: -40, label: 'Giant bag in the way' }] },
    kid: {
      name: 'KID',
      tip: 'KID: kicks the seat in front',
      shirt: '#e0c030',
      hair: '#c9a23a',
      skin: '#f1c8a0',
      effects: [
        { where: 'behind', delta: -25, label: 'Kid kicks your seat' },
        { where: 'near', delta: -10, label: 'Noisy kid' },
      ],
    },
  },
  tags: {
    window: { delta: 10, label: 'Window view' },
    front: { delta: 5, label: 'Near the driver' },
    back: { delta: -10, label: 'Bumpy back row' },
    priority: { delta: -25, label: 'Priority seat' },
  },
  extras: ['g', 's', 'p'],
  layouts: [['..|..', '..|..', '..|..', '..|..'], ['..|..', '..|..', '..|..', '..|..', '..|..'], ['.|..', '.|..', '.|..', '.|..']],
  levels: [],
  captions: { PERFECT: ['Window seat. Earbuds in. Bliss.'], DISASTER: ['You sat on the lap of a stranger. Emotionally.'] },
  autoTags: (x, y, cells) => {
    const row = cells[y];
    const t: string[] = [];
    if (x === 0 || x === row.length - 1) t.push('window');
    if (y === 0) t.push('front');
    if (y === cells.length - 1) t.push('back');
    return t;
  },
  facing: () => 'up',
  draw(scene, geo, level) {
    const g = gfx(scene);
    box(g, 0xbdb6a6, 0, 0, 360, H);
    // aisle runner and stripes
    level.cells[0].forEach((c, x) => c.kind === 'gap' && box(g, 0x8d8678, geo.cx(x) - geo.cell * 0.25, TOP, geo.cell * 0.5, H - TOP));
    // side walls with windows
    const wall = geo.x0 - 4;
    box(g, 0x2f6f9f, 0, TOP, wall, H - TOP);
    box(g, 0x2f6f9f, geo.x1 + 4, TOP, 360 - geo.x1 - 4, H - TOP);
    for (let y = 0; y < level.rows; y++) {
      const wy = geo.cy(y) - geo.cell * 0.36;
      box(g, 0xcfe9f7, 5, wy, Math.max(8, wall - 10), geo.cell * 0.72, 0x1f4d70);
      box(g, 0xcfe9f7, geo.x1 + 9, wy, Math.max(8, 360 - geo.x1 - 14), geo.cell * 0.72, 0x1f4d70);
    }
    // windscreen and driver at the front
    box(g, 0x7fb3d6, 10, TOP + 4, 340, 20, 0x1f4d70);
    g.fillStyle(0x333a40).fillCircle(geo.x0 + geo.cell * 0.9, TOP + 34, 9);
    label(scene, geo.x0 + geo.cell * 0.9 + 44, TOP + 34, 'DRIVER', '#3a3328');
    // door at the front right
    box(g, 0xe8c040, geo.x1 + 6, geo.y0, 360 - geo.x1 - 10, geo.cell * 1.4, 0x6b5a14);
  },
};

bus.levels = [
  makeLevel(bus, 'commute', 'Morning Commute', 'Quiet ride. Almost empty.', ['.a|..', '..|..', '..|a.', '..|..']),
  makeLevel(bus, 'chatty', 'Meet The Chatty', "Don't make eye contact.", ['c.|..', '..|.a', '..|..', '.k|..']),
  makeLevel(bus, 'rush', 'Rush Hour', 'Everyone is on this bus.', ['a.|.m', '.z|.a', 'p.|.c', '.a|g.', 'k.|b.']),
];
