// One scoring function grades every seat in every place, so levels never need a hand-written answer key.
import { GLOBAL_TAGS } from './parse';
import type { Cell, Level, Place, Where } from './types';

export interface Reason {
  label: string;
  delta: number;
}

export interface Scored {
  pickable: boolean;
  score: number;
  pct: number; // 0..100, relative to the best seat in the room
  reasons: Reason[];
}

export const seatsOf = (level: Level): Cell[] => level.cells.flat().filter((c) => c.kind === 'seat');

function related(w: Where, u: Cell, o: Cell, cells: Cell[][]): boolean {
  const dx = o.x - u.x;
  const dy = o.y - u.y;
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  switch (w) {
    case 'side':
      return dy === 0 && ax === 1;
    case 'adj':
      return Math.max(ax, ay) === 1;
    case 'diag':
      return ax === 1 && ay === 1;
    case 'front':
      return dx === 0 && dy === -1;
    case 'behind':
      return dx === 0 && dy === 1;
    case 'across':
      return dy === 0 && ax === 2 && cells[u.y][u.x + dx / 2]?.kind === 'gap';
    case 'opp':
      return dx === 0 && ay === 2 && cells[u.y + dy / 2][u.x]?.kind === 'table';
    case 'near':
      return Math.max(ax, ay) === 2;
    case 'row':
      return dy === 0 && ax > 0;
  }
}

/** Scores every seat of a level, in the same order as seatsOf(level). */
export function scoreRoom(place: Place, level: Level): Scored[] {
  const seats = seatsOf(level);
  const people = seats.filter((s) => s.person);

  const raw = seats.map((u): Scored => {
    if (!u.free) return { pickable: false, score: 0, pct: 0, reasons: [] };
    const merged = new Map<string, { delta: number; n: number }>();
    const add = (label: string, delta: number) => {
      if (!delta) return;
      const m = merged.get(label) ?? { delta: 0, n: 0 };
      merged.set(label, { delta: m.delta + delta, n: m.n + 1 });
    };

    for (const t of u.tags) {
      const rule = level.boost?.[t] ?? place.tags[t] ?? GLOBAL_TAGS[t];
      if (rule) add(rule.label, rule.delta);
    }

    for (const o of people) {
      const p = place.people[o.person!];
      for (const e of p?.effects ?? []) if (related(e.where, u, o, level.cells)) add(e.label, e.delta);
    }

    const reasons: Reason[] = [...merged].map(([label, m]) => ({ label: m.n > 1 ? `${label} x${m.n}` : label, delta: m.delta }));
    return { pickable: true, score: 100 + reasons.reduce((a, r) => a + r.delta, 0), pct: 0, reasons };
  });

  const best = Math.max(...raw.filter((r) => r.pickable).map((r) => r.score));
  for (const r of raw) if (r.pickable) r.pct = best > 0 ? Math.max(0, Math.round((r.score / best) * 100)) : 0;
  return raw;
}

export interface Grade {
  name: string;
  stars: number;
  color: number;
  css: string;
}

export function grade(pct: number): Grade {
  if (pct >= 95) return { name: 'PERFECT', stars: 3, color: 0x3fbf5f, css: '#3fbf5f' };
  if (pct >= 70) return { name: 'GOOD', stars: 2, color: 0xd9c23f, css: '#d9c23f' };
  if (pct >= 40) return { name: 'AWKWARD', stars: 1, color: 0xe0802e, css: '#e0802e' };
  return { name: 'DISASTER', stars: 0, color: 0xd94040, css: '#d94040' };
}

const CAPTIONS: Record<string, string[]> = {
  PERFECT: ['Textbook. The unwritten rules approve.', 'Maximum comfort achieved.', 'You read that room like a pro.'],
  GOOD: ["Acceptable. Nobody's writing about this.", 'Not perfect, but you kept your dignity.', 'Solid choice. Slightly sus.'],
  AWKWARD: ["They're going to remember your face.", 'That was a choice. A weird one.', 'You could have done better.'],
  DISASTER: ['Violation of the unwritten rules.', 'This is how you end up in a group chat.', 'Bro chose violence.'],
  'TIME UP': ['You froze. It happens to the best of us.', 'Overthinking is the enemy.', 'Too slow. Someone else took it.'],
};

export const captionsFor = (place: Place, g: string): string[] => [...(CAPTIONS[g] ?? []), ...(place.captions?.[g] ?? [])];
