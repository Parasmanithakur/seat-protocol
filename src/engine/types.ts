import type Phaser from 'phaser';

/** How an occupant relates to the free seat being scored (o = occupant, u = the seat). */
export type Where =
  | 'side' // same row, directly beside
  | 'adj' // any of the 8 surrounding cells
  | 'diag' // diagonal neighbour
  | 'front' // directly in front (row above)
  | 'behind' // directly behind (row below)
  | 'across' // same row, across an aisle gap
  | 'opp' // two rows away across a table
  | 'near' // exactly two cells away in any direction
  | 'row'; // anywhere in the same row

export type Anim = 'chat' | 'phone' | 'sleep' | 'music' | 'cough' | 'munch' | 'type' | 'sway';

export interface Effect {
  where: Where;
  delta: number; // negative = annoying, positive = pleasant
  label: string;
}

/** Someone sitting (or standing) in the room. Their effects are what make a seat good or bad. */
export interface Person {
  name: string;
  tip: string; // shown in the info panel, keep it under ~32 characters
  shirt: string;
  hair: string;
  skin: string;
  anim?: Anim;
  generic?: boolean; // plain stranger: no name tag, picked most often by the generator
  effects: Effect[];
}

export interface TagRule {
  delta: number;
  label: string;
}

export type CellKind = 'seat' | 'gap' | 'void' | 'table';

/** What one character of a level map means in a given place. */
export interface Token {
  kind: CellKind;
  person?: string; // id of a Person: the seat is taken
  tags?: string[];
  blocked?: boolean; // seat can't be used
}

export type SeatKind = 'bus' | 'desk' | 'cinema' | 'stand' | 'chair';
export type Face = 'up' | 'down';

export interface Cell {
  x: number;
  y: number;
  kind: CellKind;
  free: boolean; // a seat you can pick
  person?: string;
  blocked?: boolean;
  tags: string[];
  face: Face;
}

export interface Level {
  id: string;
  title: string;
  hint: string;
  /** Per-level replacement for a tag rule, e.g. "hide from the teacher" flips front/back row. */
  boost?: Record<string, TagRule>;
  cells: Cell[][];
  cols: number;
  rows: number;
}

export interface Geo {
  cell: number; // size of one grid cell in pixels
  scale: number; // pixel-art scale for people
  colW: number[]; // width of each column in cells (aisle columns are narrower)
  cx: (x: number) => number;
  cy: (y: number) => number;
  x0: number; // bounds of the whole grid
  x1: number;
  y0: number;
  y1: number;
}

/** Everything that makes a place a place. Adding a new place = adding one of these. */
export interface Place {
  id: string;
  name: string;
  blurb: string;
  color: number; // menu card colour
  rules: string; // two short lines shown before you pick
  seat: SeatKind;
  decorTop: number; // pixels reserved above the grid for the screen / board / door
  margin?: number; // pixels kept free left and right of the grid for walls and windows (default 8)
  tokens: Record<string, Token>;
  people: Record<string, Person>;
  tags: Record<string, TagRule>;
  extras: string[]; // tokens the random generator may sprinkle on free seats
  layouts: string[][]; // base room shapes for Rush / Endless; '.' = free seat
  levels: Level[];
  captions?: Partial<Record<string, string[]>>;
  autoTags: (x: number, y: number, cells: Cell[][]) => string[];
  facing: (x: number, y: number, cells: Cell[][]) => Face;
  draw: (scene: Phaser.Scene, geo: Geo, level: Level) => void;
}
