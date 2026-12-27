# Seat Protocol

*Where do you sit?* A pixel-art phone game about the unwritten rules of choosing a spot. Pick the least awkward seat in a **bus**, **classroom**, **cinema**, **elevator** or **library**.

Sister project of [Urinal Protocol](https://github.com/Parasmanithakur/urinal-protocol). It is built on the same idea, with an engine that is driven entirely by data, so a new place is one file.

## Play

- Installable web app (PWA). Open the game link in Chrome on Android, tap **⋮ → Add to Home screen**, and it runs fullscreen and offline.
- Every place has three modes:
  - **Levels**: hand-made rooms. Earn a star to unlock the next one.
  - **Rush**: random rooms against a shrinking clock, 3 lives. Fast, good picks score more.
  - **Endless**: unlimited random rooms, 3 lives, no clock.
- **Random Rush** (button on the main menu): a Rush run where every round is a different place, never the same one twice in a row. It keeps its own best score.
- Tap a free seat. After you pick, every seat shows its score as a % of the best seat, with the reasons for yours.

## Run it

```powershell
npm install
npm run dev      # http://localhost:5174 (also reachable from your phone on the same Wi-Fi)
npm run build    # type-checks, then builds to dist/
```

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## How it works

One scoring function grades **every** seat in **every** place, so levels never need a hand-written answer key.

```
score(seat) = 100 + seat tags (window, front row, outlet…) + sum of what nearby people do to you
best seat   = 100%        grade: PERFECT ≥95 · GOOD ≥70 · AWKWARD ≥40 · DISASTER <40
```

People are data: each has a list of `{ where, delta, label }` effects such as `side −30 "Chatty seat-mate"`, `front −40 "Tall head blocks the screen"` or `opp −15 "Eating across from you"`. See [docs/PLACES.md](docs/PLACES.md) for the places and the full list of positions.

```
src/
  engine/   types · parse (map → grid) · score · geo (layout) · generate (random rooms)
  places/   bus · classroom · cinema · elevator · library      ← one file per place
  render/   art (pixel people) · seats (seat sprites) · draw (helpers)
  scenes/   Boot · Menu · Mode · Select · Round · GameOver
  fx.ts · audio.ts · ui.ts
```

## Add a place

1. Copy `src/places/library.ts` to `src/places/<name>.ts`.
2. Change the `tokens` (what each map letter means), `people`, `tags`, `autoTags` (which seats are "front row", "corner"…) and `draw` (the backdrop).
3. Add levels as strings. `.` is a free seat, `|` an aisle, `#` empty floor, `T` a table (when the place defines it), letters are people or special seats:
   ```ts
   makeLevel(place, 'commute', 'Morning Commute', 'Quiet ride.', ['.a|..', '..|..', '..|a.'])
   ```
4. Add it to the `PLACES` list in `src/places/index.ts`. That's it: menu card, level list, Rush and Endless all appear.

## Roadmap

- Arrivals mode (people sit down after you), Daily Room and share card
- More places (see [docs/PLACES.md](docs/PLACES.md))
- Phone level editor, Android APK through Capacitor
