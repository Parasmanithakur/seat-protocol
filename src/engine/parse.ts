import type { Cell, Level, Place, TagRule, Token } from './types';

/** Characters every place understands. A place's own tokens override these. */
const DEFAULT_TOKENS: Record<string, Token> = {
  '.': { kind: 'seat' },
  '|': { kind: 'gap' },
  '#': { kind: 'void' },
  g: { kind: 'seat', tags: ['gross'] },
  s: { kind: 'seat', tags: ['sunny'] },
  x: { kind: 'seat', blocked: true },
};

/** Tag rules every place understands unless it defines its own. */
export const GLOBAL_TAGS: Record<string, TagRule> = {
  gross: { delta: -20, label: 'Sticky seat' },
  sunny: { delta: -15, label: 'Sun in your eyes' },
};

/** Turns rows of characters into a grid of cells, with each seat's tags worked out from its position. */
export function parseMap(place: Place, rows: string[]): Cell[][] {
  const tokens = { ...DEFAULT_TOKENS, ...place.tokens };
  const cells = rows.map((row, y) =>
    [...row].map((ch, x): Cell => {
      const t = tokens[ch];
      if (!t) throw new Error(`Unknown token "${ch}" in ${place.id} (row ${y}, column ${x})`);
      return { x, y, kind: t.kind, free: t.kind === 'seat' && !t.person && !t.blocked, person: t.person, blocked: t.blocked, tags: [...(t.tags ?? [])], face: 'up' };
    }),
  );
  for (const row of cells)
    for (const c of row) {
      c.face = place.facing(c.x, c.y, cells);
      if (c.kind === 'seat') c.tags.push(...place.autoTags(c.x, c.y, cells));
    }
  return cells;
}

export function makeLevel(place: Place, id: string, title: string, hint: string, rows: string[], boost?: Record<string, TagRule>): Level {
  const cells = parseMap(place, rows);
  return { id, title, hint, boost, cells, cols: cells[0].length, rows: cells.length };
}
