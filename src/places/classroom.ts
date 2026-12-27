import type { Place, Level } from '../engine/types';
import { makeLevel } from '../engine/parse';
import { TOP } from '../engine/geo';
import { H } from '../ui';
import { gfx, box, label } from '../render/draw';

export const classroom: Place = {
  id: 'classroom',
  name: 'CLASSROOM',
  blurb: 'Front row, back row or next to your buddy?',
  color: 0x3fa34d,
  rules: 'Loud kids and copycats cost points.\nBuddies and a clear board win them.',
  seat: 'desk',
  decorTop: 52,
  margin: 24,
  tokens: {
    a: { kind: 'seat', person: 'classmate' },
    b: { kind: 'seat', person: 'buddy' },
    l: { kind: 'seat', person: 'loud' },
    c: { kind: 'seat', person: 'copycat' },
    h: { kind: 'seat', person: 'hand' },
    z: { kind: 'seat', person: 'sleeper' },
  },
  people: {
    classmate: { name: 'CLASSMATE', tip: '', shirt: '#6b8fb8', hair: '#2a1d14', skin: '#e0ac80', generic: true, effects: [{ where: 'side', delta: -8, label: 'Next to a classmate' }] },
    buddy: {
      name: 'BUDDY',
      tip: 'BUDDY: your study partner',
      shirt: '#3fa34d',
      hair: '#5a3a20',
      skin: '#f1c8a0',
      effects: [
        { where: 'side', delta: 25, label: 'Your study buddy' },
        { where: 'near', delta: 8, label: 'Buddy nearby' },
      ],
    },
    loud: {
      name: 'LOUD',
      tip: 'LOUD: never sit near him',
      shirt: '#d94040',
      hair: '#b33a2a',
      skin: '#c68a5c',
      anim: 'chat',
      effects: [
        { where: 'side', delta: -35, label: 'The loud kid' },
        { where: 'behind', delta: -15, label: 'Chatter behind you' },
        { where: 'near', delta: -15, label: 'Noise nearby' },
      ],
    },
    copycat: {
      name: 'COPYCAT',
      tip: 'COPYCAT: peeks at your paper',
      shirt: '#8a6bd9',
      hair: '#2a1d14',
      skin: '#8d5a3b',
      effects: [
        { where: 'side', delta: -25, label: 'Wants to copy you' },
        { where: 'diag', delta: -15, label: 'Peeking at your paper' },
      ],
    },
    hand: {
      name: 'HAND',
      tip: 'HAND: raised arm blocks the board',
      shirt: '#2fb5a5',
      hair: '#c9a23a',
      skin: '#f1c8a0',
      effects: [{ where: 'front', delta: -30, label: 'Raised hand blocks the board' }],
    },
    sleeper: { name: 'SNORER', tip: 'SNORER: loud in a quiet room', shirt: '#7a9cc6', hair: '#8a8a8a', skin: '#e0ac80', anim: 'sleep', effects: [{ where: 'adj', delta: -12, label: 'Snoring neighbour' }] },
  },
  tags: {
    front: { delta: 10, label: 'Close to the board' },
    back: { delta: -10, label: 'Hard to see the board' },
    window: { delta: 8, label: 'Light from the window' },
    door: { delta: -10, label: 'Door draught' },
  },
  extras: ['g', 's'],
  layouts: [['..|..', '..|..', '..|..', '..|..', '..|..'], ['..|..|..', '..|..|..', '..|..|..', '..|..|..']],
  levels: [],
  captions: { PERFECT: ['Teacher is impressed. Allegedly.'], DISASTER: ['The teacher noticed. Everyone noticed.'] },
  autoTags: (x, y, cells) => {
    const t: string[] = [];
    if (y <= 1) t.push('front');
    if (y >= cells.length - 2) t.push('back');
    if (x === 0) t.push('window');
    if (x === cells[0].length - 1 && y === cells.length - 1) t.push('door');
    return t;
  },
  facing: () => 'up',
  draw(scene, geo, level) {
    const g = gfx(scene);
    for (let r = 0; r * 24 < H; r++) box(g, r % 2 ? 0xbf9658 : 0xc9a063, 0, r * 24, 360, 24);
    level.cells[0].forEach((c, x) => c.kind === 'gap' && box(g, 0xa77f4a, geo.cx(x) - geo.cell * 0.25, TOP, geo.cell * 0.5, H - TOP));
    // board and teacher's desk
    box(g, 0x6b4a2a, 14, TOP + 4, 332, 34);
    box(g, 0x2d5a3d, 19, TOP + 9, 322, 24);
    label(scene, 180, TOP + 21, 'BOARD', '#d8f0d8');
    box(g, 0x8c6a3c, 130, TOP + 42, 100, 8, 0x5a3f26);
    // window wall and door
    for (let y = 0; y < level.rows; y += 2) box(g, 0xcfe9f7, 4, geo.cy(y) - geo.cell * 0.4, 14, geo.cell * 1.2, 0x6b4a2a);
    box(g, 0x7a5230, 360 - 18, geo.y1 - geo.cell * 0.9, 14, geo.cell * 0.9, 0x4a3018);
  },
};

const boardFirst = { front: { delta: 20, label: 'Right in front of the board' }, back: { delta: -15, label: 'Too far to read the board' } };
const hide = { front: { delta: -20, label: "In the teacher's eye line" }, back: { delta: 20, label: "Out of the teacher's sight" } };

const lv = (id: string, title: string, hint: string, rows: string[], boost?: Level['boost']) => makeLevel(classroom, id, title, hint, rows, boost);
classroom.levels = [
  lv('first-day', 'First Day', 'Sit where you can see the board.', ['..|..', '.b|..', '..|l.', '..|..', '..|..']),
  lv('pop-quiz', 'Surprise Quiz', "You didn't study. Hide!", ['..|..', 'h.|..', '..|.c', '..|..', 'z.|..'], hide),
  lv('exam-day', 'Exam Day', 'Focus. Avoid the copycat.', ['..|c.', '..|..', '.l|..', '..|.h', '..|..'], boardFirst),
];
