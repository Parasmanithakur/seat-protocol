import Phaser from 'phaser';
import { getPlace, PLACES } from '../places';
import type { Cell, Level, Place } from '../engine/types';
import { scoreRoom, seatsOf, grade, captionsFor, type Grade, type Scored } from '../engine/score';
import { randomLevel } from '../engine/generate';
import { computeGeo, TOP } from '../engine/geo';
import type { Geo } from '../engine/types';
import { personKey } from '../render/art';
import { drawCells } from '../render/seats';
import { W, H, txt, button, markOpened, ready, saveStars, vibrate } from '../ui';
import { sfx, playGrade } from '../audio';
import * as fx from '../fx';

export interface RunData {
  placeId: string;
  mode: 'levels' | 'rush' | 'endless';
  idx?: number;
  round: number;
  lives: number;
  score: number;
  streak: number;
  door?: boolean;
  mix?: boolean; // random Rush: every round is a different place
  last?: string; // the place of the previous round, so a mixed run never repeats it back to back
}

const rushTime = (round: number) => Math.max(1.2, 5 - 0.35 * (round - 1));

/** One round of any mode in any place. */
export class RoundScene extends Phaser.Scene {
  private run!: RunData;
  private place!: Place;
  private level!: Level;
  private geo!: Geo;
  private scores: Scored[] = [];
  private seats: Cell[] = [];
  private sprites = new Map<string, Phaser.GameObjects.Image>();
  private done = false;
  private timeLeft = 0;
  private tickAt = 0;
  private bar?: Phaser.GameObjects.Rectangle;
  private scoreText?: Phaser.GameObjects.Text;
  private info?: Phaser.GameObjects.Text;
  private skip?: () => void;

  constructor() {
    super('Round');
  }

  create(data: RunData) {
    markOpened(this);
    if (data.mix) {
      const pool = PLACES.filter((p) => p.id !== data.last);
      data = { ...data, placeId: pool[Math.floor(Math.random() * pool.length)].id };
    }
    this.run = data;
    this.done = false;
    this.sprites.clear();
    this.skip = undefined;
    this.info = undefined; // the old text object died with the previous round
    this.bar = undefined;
    this.scoreText = undefined;
    this.place = getPlace(data.placeId);
    this.level = data.mode === 'levels' ? this.place.levels[data.idx ?? 0] : randomLevel(this.place, data.round);
    this.geo = computeGeo(this.place, this.level);
    this.seats = seatsOf(this.level);
    this.scores = scoreRoom(this.place, this.level);

    this.place.draw(this, this.geo, this.level);
    drawCells(this, this.place, this.geo, this.level);
    this.drawPeople();
    this.drawHud();
    this.drawZones();
    this.say(this.place.rules);

    if (data.mode === 'rush') {
      this.timeLeft = rushTime(data.round);
      this.tickAt = Math.ceil(this.timeLeft);
    }
    if (data.door) fx.doorsOpen(this);
  }

  // ---------- drawing ----------

  private drawPeople() {
    const { geo, level, place } = this;
    const flip = (c: Cell) => c.face === 'down';
    for (const c of this.seats) {
      if (!c.person) continue;
      const p = place.people[c.person];
      const img = this.add.image(geo.cx(c.x), geo.cy(c.y) + (flip(c) ? -2 : 2), personKey(place.id, c.person)).setScale(geo.scale).setDepth(5);
      if (flip(c)) img.setFlipY(true);
      this.sprites.set(`${c.x},${c.y}`, img);
      fx.idle(this, img, p.anim, geo.scale);
      const sameOnLeft = level.cells[c.y][c.x - 1]?.person === c.person; // one tag per run of identical neighbours
      if (!p.generic && !sameOnLeft) fx.nameTag(this, img.x, geo.cy(c.y) + geo.cell * 0.42, p.name);
    }
  }

  private drawHud() {
    this.add.rectangle(W / 2, TOP / 2, W, TOP, 0x1b1f2a, 0.92).setDepth(40);
    const title = this.run.mode === 'levels' ? `${(this.run.idx ?? 0) + 1}. ${this.level.title}` : `${this.place.name} · ROUND ${this.run.round}`;
    txt(this, W / 2, 16, title.toUpperCase(), 10, '#ffffff').setDepth(41);
    if (this.run.mode === 'levels') {
      txt(this, W / 2, 40, this.level.hint, 8, '#ffd23f').setDepth(41);
      return;
    }
    this.scoreText = txt(this, 60, 40, `SCORE ${this.run.score}`, 8, '#ffd23f').setDepth(41);
    for (let i = 0; i < 3; i++) this.add.image(W - 84 + i * 24, 40, i < this.run.lives ? 'heart' : 'heart_empty').setScale(2).setDepth(41);
    if (this.run.streak >= 2) txt(this, W / 2 + 20, 40, `x${this.run.streak}`, 8, '#e0802e').setDepth(41);
    if (this.run.mode === 'rush') {
      this.add.rectangle(W / 2, TOP - 5, W - 20, 6, 0x39424b).setDepth(41);
      this.bar = this.add.rectangle(10, TOP - 5, W - 20, 6, 0x3fbf5f).setOrigin(0, 0.5).setDepth(42);
    }
  }

  private drawZones() {
    const { geo } = this;
    for (const [i, c] of this.seats.entries()) {
      if (c.kind !== 'seat') continue;
      const zone = this.add.rectangle(geo.cx(c.x), geo.cy(c.y), geo.cell * 0.98, geo.cell * 0.98, 0xffffff, 0.001).setDepth(20).setInteractive({ useHandCursor: c.free });
      zone.on('pointerup', () => {
        if (this.done) return this.skip?.();
        if (!ready(this)) return;
        if (c.free) this.pick(c, i);
        else this.denied(c, zone);
      });
      zone.on('pointerover', () => !this.done && c.person && this.say(this.place.people[c.person].tip || this.place.rules));
    }
    this.input.on('pointerup', () => this.done && this.skip?.());
  }

  private say(s: string) {
    if (!this.info) {
      this.add.rectangle(W / 2, H - 88, W, 176, 0x1b1f2a, 0.94).setDepth(40);
      this.info = txt(this, W / 2, H - 120, '', 8, '#e8f0f5').setDepth(41).setWordWrapWidth(W - 28);
    }
    this.info.setText(s);
  }

  private denied(c: Cell, zone: Phaser.GameObjects.Rectangle) {
    sfx.taken();
    this.tweens.add({ targets: zone, x: zone.x + 4, duration: 40, yoyo: true, repeat: 2 });
    const p = c.person && this.place.people[c.person];
    this.say(c.blocked ? 'That seat is out of order.' : p ? `Taken. ${p.tip || 'Someone is sitting there.'}` : 'Taken.');
  }

  // ---------- game flow ----------

  update(_: number, dt: number) {
    if (this.done || this.run.mode !== 'rush' || !this.bar) return;
    this.timeLeft -= dt / 1000;
    const frac = Math.max(0, this.timeLeft / rushTime(this.run.round));
    this.bar.setScale(frac, 1).setFillStyle(frac > 0.5 ? 0x3fbf5f : frac > 0.25 ? 0xd9c23f : 0xd94040);
    if (this.timeLeft <= 3 && this.timeLeft > 0 && Math.ceil(this.timeLeft) < this.tickAt) {
      this.tickAt = Math.ceil(this.timeLeft);
      sfx.tick(this.timeLeft <= 1);
    }
    if (this.timeLeft <= 0) this.finish(0, null, true);
  }

  private pick(c: Cell, i: number) {
    this.finish(this.scores[i].pct, c, false);
  }

  private finish(pct: number, chosen: Cell | null, timedOut: boolean) {
    if (this.done) return;
    this.done = true;
    const g: Grade = timedOut ? { name: 'TIME UP', stars: 0, color: 0xd94040, css: '#d94040' } : grade(pct);
    const idx = chosen ? this.seats.indexOf(chosen) : -1;
    const best = Math.max(...this.scores.filter((s) => s.pickable).map((s) => s.pct));

    // show everyone's percentage so you can see what you missed
    this.seats.forEach((c, i) => {
      const s = this.scores[i];
      if (!s.pickable) return;
      const col = grade(s.pct);
      const isBest = s.pct === best;
      // the seat you picked shows your avatar, so its tag sits on the bottom edge instead of over your face
      const dy = i === idx ? this.geo.cell * 0.36 : 0;
      const tag = this.add.rectangle(this.geo.cx(c.x), this.geo.cy(c.y) + dy, Math.min(this.geo.cell * 0.9, 46), 18, col.color).setStrokeStyle(2, isBest ? 0xffffff : 0x1b1f2a).setDepth(30);
      txt(this, tag.x, tag.y + 1, `${s.pct}`, 8, '#1b1f2a').setDepth(31);
      if (i === idx) this.add.rectangle(tag.x, tag.y, tag.width + 8, tag.height + 8).setStrokeStyle(3, 0xffffff).setDepth(31);
    });

    if (chosen) {
      const x = this.geo.cx(chosen.x);
      const y = this.geo.cy(chosen.y);
      const me = this.add.image(x, y, 'you').setScale(this.geo.scale).setDepth(6);
      if (chosen.face === 'down') me.setFlipY(true);
      fx.squash(this, me);
      if (g.stars === 3) fx.sparkle(this, x, y);
      // neighbours that don't like it jump
      if (g.stars <= 1)
        for (const [k, sp] of this.sprites) {
          const [sx, sy] = k.split(',').map(Number);
          if (Math.max(Math.abs(sx - chosen.x), Math.abs(sy - chosen.y)) === 1) fx.startle(this, sp);
        }
    }

    playGrade(g.name);
    if (g.stars <= 1) {
      this.cameras.main.shake(260, 0.012);
      vibrate(g.stars === 0 ? [80, 40, 80] : 60);
      fx.shout(this, g.stars === 0 ? 'NOPE!' : 'HMM...', g.css);
    } else {
      fx.shout(this, g.stars === 3 ? 'NICE!' : 'OK', g.css);
    }

    const picks = captionsFor(this.place, g.name);
    const caption = picks[Math.floor(Math.random() * picks.length)] ?? '';
    const reasons = chosen ? this.scores[idx].reasons : [];
    const panelTop = H - 176;
    this.add.rectangle(W / 2, panelTop + 88, W, 176, 0x1b1f2a, 0.96).setDepth(40);
    this.info?.destroy();
    this.info = undefined;
    txt(this, W / 2, panelTop + 18, g.name, 16, g.css).setDepth(41).setStroke('#000000', 4);
    txt(this, W / 2, panelTop + 44, timedOut ? "You didn't choose in time." : `${pct}% of the best seat`, 8, '#ffffff').setDepth(41);
    const lines = reasons.sort((a, b) => a.delta - b.delta).slice(0, 3).map((r) => `${r.delta > 0 ? '+' : ''}${r.delta} ${r.label}`);
    txt(this, W / 2, panelTop + 78, lines.length ? lines.join('\n') : timedOut ? '' : 'Clean seat, no complaints.', 8, '#c9d4dc').setDepth(41).setWordWrapWidth(W - 24);
    txt(this, W / 2, panelTop + 124, caption, 8, '#9fb3c1').setDepth(41).setWordWrapWidth(W - 24);

    if (this.run.mode === 'levels') this.levelsEnd(g);
    else this.modeEnd(pct, g, timedOut);
  }

  private levelsEnd(g: Grade) {
    const i = this.run.idx ?? 0;
    saveStars(`${this.place.id}:${this.level.id}`, g.stars);
    const stars = Array.from({ length: 3 }, (_, s) => this.add.image(W / 2 - 40 + s * 40, H - 176 - 22, s < g.stars ? 'star' : 'star_empty').setScale(0).setDepth(41));
    stars.forEach((s, n) => this.tweens.add({ targets: s, scale: 3, delay: 250 + n * 150, duration: 220, ease: 'Back.out' }));
    const y = H - 30;
    button(this, 60, y, 100, 34, 'RETRY', () => this.scene.restart({ ...this.run, door: true }), 0x4a5866).setDepth(45);
    button(this, 180, y, 100, 34, 'LEVELS', () => this.scene.start('Select', { placeId: this.place.id }), 0x3b6ea5).setDepth(45);
    if (i + 1 < this.place.levels.length && g.stars > 0) button(this, 300, y, 100, 34, 'NEXT', () => this.scene.restart({ ...this.run, idx: i + 1, door: true }), 0x3fa34d).setDepth(45);
  }

  private modeEnd(pct: number, g: Grade, timedOut: boolean) {
    const r = this.run;
    const speed = r.mode === 'rush' && !timedOut ? Math.round(Math.max(0, this.timeLeft) * 10) : 0;
    const gain = timedOut ? 0 : pct + speed;
    const streak = pct >= 95 ? r.streak + 1 : 0;
    const lives = r.lives - (timedOut || pct < 50 ? 1 : 0);
    const next: RunData = { ...r, round: r.round + 1, score: r.score + gain, streak, lives, door: true, last: this.place.id };

    const chosenPos = this.input.activePointer;
    if (gain > 0 && this.scoreText) {
      fx.flyScore(this, chosenPos.x || W / 2, chosenPos.y || H / 2, 80, 40, `+${gain}`, () => {
        this.scoreText?.setText(`SCORE ${next.score}`);
        if (this.scoreText) fx.bump(this, this.scoreText);
      });
    }
    if (streak >= 3) fx.flame(this, W / 2, 40);
    if (lives < r.lives) txt(this, W / 2, H - 14, 'LIFE LOST', 8, '#d94040').setDepth(41);

    let moved = false;
    const go = () => {
      if (moved) return;
      moved = true;
      if (lives <= 0) {
        this.scene.start('GameOver', { placeId: this.place.id, mode: r.mode, score: next.score, round: r.round, mix: r.mix });
      } else {
        fx.doorsClose(this, () => this.scene.restart(next));
      }
    };
    this.skip = () => ready(this) && this.time.now - (this.data.get('doneAt') ?? 0) > 250 && go();
    this.data.set('doneAt', this.time.now);
    this.time.delayedCall(r.mode === 'rush' ? 1000 : 1600, go);
    void g;
  }
}
