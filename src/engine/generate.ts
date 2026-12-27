import { makeLevel } from './parse';
import { scoreRoom } from './score';
import type { Level, Place } from './types';

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T>(a: T[]): T => a[rnd(0, a.length - 1)];

function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function build(place: Place, round: number): Level {
  const grid = pick(place.layouts).map((r) => [...r]);
  const seats: [number, number][] = [];
  grid.forEach((row, y) => row.forEach((ch, x) => ch === '.' && seats.push([x, y])));
  shuffle(seats);

  // Keep the choice meaningful in big rooms too: a handful of free seats, fewer as the rounds go on.
  const maxFree = Math.max(4, 8 - Math.floor(round / 4));
  const free = Math.max(3, Math.min(Math.round(seats.length * 0.6), maxFree));
  const taken = Math.max(1, seats.length - free);
  const withPerson = Object.entries(place.tokens).filter(([, t]) => t.person);
  const special = withPerson.filter(([, t]) => !place.people[t.person!].generic).map(([ch]) => ch);
  const plain = withPerson.filter(([, t]) => place.people[t.person!].generic).map(([ch]) => ch);
  const charChance = round < 2 ? 0.15 : Math.min(0.3 + round * 0.04, 0.75);

  seats.slice(0, taken).forEach(([x, y]) => {
    grid[y][x] = special.length && (!plain.length || Math.random() < charChance) ? pick(special) : pick(plain);
  });
  const extraChance = Math.min(0.04 + round * 0.02, 0.2);
  seats.slice(taken).forEach(([x, y]) => {
    if (place.extras.length && Math.random() < extraChance) grid[y][x] = pick(place.extras);
  });
  return makeLevel(place, `r${round}`, `Round ${round}`, '', grid.map((r) => r.join('')));
}

/** Random room for Rush / Endless. Always has at least two free seats to choose between. */
export function randomLevel(place: Place, round: number): Level {
  for (let t = 0; t < 30; t++) {
    const lv = build(place, round);
    if (scoreRoom(place, lv).filter((s) => s.pickable).length >= 2) return lv;
  }
  return build(place, round);
}
