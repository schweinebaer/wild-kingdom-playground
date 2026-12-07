// The rules of the anaconda game, with no drawing in them, so the balance can be tested without a browser
// (scripts/wrestle-balance.mjs plays a few thousand rounds with clumsy, average and steady hands).
//
// A round follows the 1968 scene from "Giants of Dadanawa" in four acts:
//   1  the head     Marlin has the catch pole. Get the noose over the snake's head.
//   2  deep water   He drags both men off the ledge. Hold on to the head. Half way through a coil goes over Stan's head and has to come off.
//   3  the coils    "He's got Marlin." Pull the coils off one at a time before the breath runs out, while Stan hauls them to the shallows.
//   4  the bag      Hold the head while Stan feeds him into the bag tail first. Then the head goes in.
//
// Everything happens on a flat sheet in front of Marlin: x to the side, y up, in metres. The water is at y = 0.
// The player only ever does one thing: keep the hands on the ring.

export const REGIONS = {            // where the ring can go in each act
  1: { cx: 0.1, cy: 0.3, rx: 0.9, ry: 0.14 },
  2: { cx: 0, cy: 0.4, rx: 0.78, ry: 0.25 },
  3: { cx: 0, cy: 0.42, rx: 0.42, ry: 0.19 },
  4: { cx: -0.22, cy: 0.56, rx: 0.52, ry: 0.27 },
};
export const STAN_HEAD = { x: 0.64, y: 0.27 };   // where Stan's head is when the coil goes over it
export const CHEST = { x: 0, y: 0.42 };          // the coils around Marlin
export const BAG = { x: 0.74, y: 0.32 };         // the mouth of the bag

// The dials. scripts/wrestle-balance.mjs can override them to try other settings.
// Pairs are [easy, hard]. How hard he pulls follows the player: every yank survived makes him bolder, every slip calms him down,
// so slow hands and quick hands both get a fight they can win and can lose.
export const DIALS = {
  gripR: 0.18,              // how close the hands have to be to the ring, in metres (a little more on touch screens)
  breakR: 0.8,              // further away than this and the grip is gone at once
  strainT: [0.68, 0.4],     // seconds the hands may be off the head before he slips free
  teleT: [0.6, 0.42],       // the wind-up before a yank
  yankT: 0.34,              // how long a yank lasts
  yankDist: [0.36, 0.72],   // how far a yank goes
  yankEvery: [4.2, 2.3],    // seconds between yanks
  twoYanks: 0.6,            // from this much boldness, a yank can be followed by a second one the other way
  wander: [0.22, 0.6],      // how fast he struggles in the grip
  bold: [0.3, 0.13, 0.2],   // boldness at the start, gained per yank survived, lost per slip
  nooseT: 0.22,             // act 1: seconds the noose has to be over the head
  holdT: 13,                // act 2: seconds of holding on in deep water
  rescueT: 1.6,             // act 2: seconds on the coil to get it off Stan
  pullT: 2.5,               // act 3: seconds of pulling per coil
  coils: 3,                 // act 3: coils around Marlin
  bagT: 11,                 // act 4: seconds of holding while Stan feeds him into the bag
  bagSlipBack: 0.12,        // act 4: how much of him comes back out of the bag when he slips free
  headInT: 0.7,             // act 4: seconds the head has to be at the mouth of the bag
  freeRate: [0.078, 0.125], // squeeze gained per second while the head is loose (start of the round, end of the round)
  heldRate: 0.02,           // squeeze lost per second while Marlin holds on
  slipCost: 0.09,           // squeeze gained the moment he slips free
  coilStart: 0.4,           // act 3: the squeeze is at least this when he has Marlin
  coilRate: [0.024, 0.075], // act 3: squeeze gained per second while pulling, and while not pulling
  coilRelief: 0.15,         // act 3: squeeze lost with every coil that comes off
};

function mulberry(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function createSim(seed = (Math.random() * 2 ** 31) | 0, dials = {}) {
  const R = mulberry(seed), K = { ...DIALS, ...dials };
  const s = {
    act: 1,
    beat: 'aim',                   // aim · hold · rescue · topple · pull · bag · head
    mode: 'free',                  // free: the head is loose · held: Marlin has it · dive: he is under · task: a coil to pull at · carry: the head goes where the hands go
    gx: -0.55, gy: 0.3, vx: 0, vy: 0,   // the ring
    nx: -0.55, ny: 0.3,            // the snake's neck (under the ring, except while a coil is being pulled)
    wx: -0.55, wy: 0.3, hover: 2.2,
    sq: 0.06,                      // the squeeze, 0 to 1. At 1 it is over.
    p: 0,                          // how far the act has come, 0 to 1
    q: 0,                          // how far the coil in hand (or the head at the bag) has come, 0 to 1
    coilsLeft: 0, rescued: false, wind: false, pause: 0,
    strain: 0, latch: 0, tele: 0, yank: 0, yankIn: 4, ydx: 0, ydy: 0, ydist: 0, again: false,
    ang: R() * 6.28, lurch: 1.5, dive: 0, diveX: 0, diveY: 0, fromX: 0, fromY: 0,
    bold: K.bold[0], slips: 0, yanksHeld: 0, t: 0, heldFor: 0, bestHold: 0, grabs: 0,
    aimX: -0.55, aimY: 0.3,        // where the hands should be right now (for the stand-in player)
    over: null,                    // 'won' | 'lost'
    lengthIn: 186 + Math.floor(R() * 41),   // 15 ft 6 in to 18 ft 10 in
  };
  let region = REGIONS[1];
  const ev = [];
  const emit = (e, d) => ev.push({ e, d });
  const overall = () => (s.act - 1 + s.p) / 4;
  const edge = () => clamp(0.3 * overall() + 0.7 * s.bold, 0, 1);   // how hard things are right now
  const inRegion = (x, y, k = 1) => ((x - region.cx) / (region.rx * k)) ** 2 + ((y - region.cy) / (region.ry * k)) ** 2 <= 1;

  function pickSpot(px, py, minFromPointer, minTravel) {
    for (let i = 0; i < 40; i++) {
      const a = R() * 6.283, r = Math.sqrt(R());
      const x = region.cx + Math.cos(a) * r * region.rx, y = region.cy + Math.sin(a) * r * region.ry;
      if (Math.hypot(x - px, y - py) >= minFromPointer && Math.hypot(x - s.gx, y - s.gy) >= minTravel) return [x, y];
    }
    return [region.cx - Math.sign(px - region.cx || 1) * region.rx * 0.6, region.cy];
  }
  function toAct(n, beat) { s.act = n; s.beat = beat; s.p = 0; s.q = 0; region = REGIONS[n]; emit('act', n); }

  function grab() {
    s.mode = s.beat === 'head' ? 'carry' : 'held'; s.strain = 0; s.latch = 0; s.grabs++; s.heldFor = 0; s.tele = 0; s.yank = 0;
    s.yankIn = lerp(2.6, 1.7, edge()) * (0.85 + R() * 0.3);
    s.ang = R() * 6.283;
    emit('grab', s.grabs);
  }
  function slip(px, py) {
    s.mode = 'free'; s.slips++; s.strain = 0; s.latch = 0; s.tele = 0; s.yank = 0; s.q = 0;
    s.bestHold = Math.max(s.bestHold, s.heldFor);
    s.sq += K.slipCost; s.bold = Math.max(0, s.bold - K.bold[2]);
    if (s.beat === 'bag') s.p = Math.max(0, s.p - K.bagSlipBack);
    [s.wx, s.wy] = pickSpot(px, py, 0.45, 0.3);
    s.hover = lerp(0.95, 0.65, overall());
    emit('slip', s.slips);
  }
  function aimYank(px, py, back) {
    const far = lerp(K.yankDist[0], K.yankDist[1], edge());
    const [tx, ty] = pickSpot(back ? s.gx + s.ydx : px, back ? s.gy + s.ydy : py, back ? 0.6 : 0, far * 0.9);
    const ddx = tx - s.gx, ddy = ty - s.gy, dd = Math.hypot(ddx, ddy) || 1;
    s.ydx = ddx / dd; s.ydy = ddy / dd; s.ydist = Math.min(dd, far);
  }

  // the head is loose: it goes somewhere, rests, goes somewhere else. Now and then it goes under.
  function loose(dt, px, py, d, hands, dives) {
    if (s.mode === 'dive') {
      const T = 1.25; s.dive += dt; const u = Math.min(1, s.dive / T), down = Math.min(1, u / 0.3), up = Math.max(0, (u - 0.7) / 0.3);
      s.gx = lerp(s.fromX, s.diveX, u * u * (3 - 2 * u));
      s.gy = u < 0.7 ? lerp(s.fromY, -0.32, down * down) : lerp(-0.32, s.diveY, up * (2 - up));
      s.vx = 0; s.vy = 0;
      if (u >= 1) { s.mode = 'free'; s.wx = s.diveX; s.wy = s.diveY; s.hover = lerp(0.8, 0.6, overall()); emit('surface'); }
      s.sq += lerp(K.freeRate[0], K.freeRate[1], overall()) * dt * 0.6;
      return;
    }
    const sp = s.act === 1 ? 0.95 : lerp(1.3, 2.0, overall());
    const dx = s.wx - s.gx, dy = s.wy - s.gy, dist = Math.hypot(dx, dy);
    const want = Math.min(sp, dist * 7), k = 1 - Math.exp(-9 * dt);
    s.vx += ((dist > 1e-4 ? dx / dist * want : 0) - s.vx) * k; s.vy += ((dist > 1e-4 ? dy / dist * want : 0) - s.vy) * k;
    s.gx += s.vx * dt; s.gy += s.vy * dt;
    if (dist < 0.06) {
      s.hover -= dt;
      if (s.hover <= 0) {
        if (dives && s.grabs > 1 && R() < 0.24) {
          [s.diveX, s.diveY] = pickSpot(px, py, 0.4, 0.45);
          s.mode = 'dive'; s.dive = 0; s.fromX = s.gx; s.fromY = s.gy; emit('dive');
        } else {
          [s.wx, s.wy] = pickSpot(px, py, s.act === 1 ? 0.3 : 0.42, 0.38);
          s.hover = (s.act === 1 ? 1.1 : lerp(0.8, 0.52, overall())) * (0.8 + R() * 0.5);
        }
      }
    }
    const need = s.act === 1 ? K.nooseT : 0.1;
    if (hands && d < K.gripR) { s.latch += dt; if (s.latch >= need) grab(); } else s.latch = Math.max(0, s.latch - dt * 2);
    if (s.act > 1) s.sq += lerp(K.freeRate[0], K.freeRate[1], overall()) * dt;
  }

  // Marlin has the head: it struggles in the grip, and now and then it yanks. Returns true while the hands are on it.
  function gripped(dt, px, py, d) {
    s.heldFor += dt;
    let mvx, mvy;
    if (s.tele > 0) {                                 // winding up: he pulls back a little, the other way
      s.tele -= dt; mvx = -s.ydx * 0.16; mvy = -s.ydy * 0.16;
      if (s.tele <= 0) { s.yank = K.yankT; emit('yank'); }
    } else if (s.yank > 0) {                          // the yank itself: fast at first, then spent
      const v = (s.ydist / K.yankT) * 2 * (s.yank / K.yankT);
      mvx = s.ydx * v; mvy = s.ydy * v; s.yank -= dt;
      if (s.yank <= 0) {
        s.yanksHeld++; s.bold = Math.min(1, s.bold + K.bold[1]);
        if (s.again) { s.again = false; aimYank(px, py, true); s.yank = K.yankT; emit('yank'); }   // and straight back the other way
      }
    } else {
      const sp = lerp(K.wander[0], K.wander[1], edge());
      s.ang += (R() - 0.5) * 9 * Math.sqrt(dt);
      if (!inRegion(s.gx, s.gy, 0.82)) {              // near the edge: turn back towards the middle
        const home = Math.atan2(region.cy - s.gy, region.cx - s.gx);
        let da = home - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); s.ang += da * Math.min(1, 5 * dt);
      }
      mvx = Math.cos(s.ang) * sp; mvy = Math.sin(s.ang) * sp * 0.75;
      if (s.pause <= 0) s.yankIn -= dt;
      if (s.yankIn <= 0) {
        aimYank(px, py, false);
        s.again = edge() >= K.twoYanks && R() < 0.5;
        s.tele = lerp(K.teleT[0], K.teleT[1], edge()); s.yankIn = lerp(K.yankEvery[0], K.yankEvery[1], edge()) * (0.75 + R() * 0.5);
        emit('tele');
      }
    }
    const k = 1 - Math.exp(-14 * dt);
    s.vx += (mvx - s.vx) * k; s.vy += (mvy - s.vy) * k;
    s.gx += s.vx * dt; s.gy += s.vy * dt;
    s.gy = clamp(s.gy, Math.max(0.06, region.cy - region.ry * 1.15), region.cy + region.ry * 1.1);
    s.gx = clamp(s.gx, region.cx - region.rx * 1.1, region.cx + region.rx * 1.1);
    const st = lerp(K.strainT[0], K.strainT[1], edge()), on = d <= K.gripR;
    if (s.pause > 0) s.strain = 0;                    // a scripted moment: nothing can be lost in it
    else if (!on) s.strain += dt / st; else s.strain = Math.max(0, s.strain - dt / (st * 0.4));
    s.sq = Math.max(0, s.sq - K.heldRate * dt);
    if (s.pause <= 0 && (s.strain >= 1 || d > K.breakR)) { slip(px, py); return false; }
    return on;
  }

  // a coil to pull at: the ring jerks about a fixed spot. Nothing slips here; staying on it is what counts.
  function coilRing(dt, anchor, amp) {
    s.lurch -= dt;
    if (s.lurch <= 0) { s.lurch = 1.2 + R() * 1.2; s.ang += Math.PI * (0.6 + R() * 0.8); emit('lurch'); }
    s.ang += (R() - 0.5) * 5 * Math.sqrt(dt);
    const tx = anchor.x + Math.cos(s.ang) * amp, ty = anchor.y + Math.sin(s.ang) * amp * 0.55, k = 1 - Math.exp(-5.5 * dt);
    const ox = s.gx, oy = s.gy;
    s.gx += (tx - s.gx) * k; s.gy += (ty - s.gy) * k; s.vx = (s.gx - ox) / dt; s.vy = (s.gy - oy) / dt;
  }

  function step(dt, px, py, hands = true) {
    ev.length = 0;
    if (s.over) return ev;
    s.t += dt;
    const coilsBefore = Math.floor(s.sq * 4 + 1e-6);
    const d = hands ? Math.hypot(px - s.gx, py - s.gy) : 9;
    if (s.pause > 0) s.pause -= dt;

    if (s.act === 1) {                                 // ---- the head
      loose(dt, px, py, d, hands, false);
      if (s.mode === 'held') {                         // the noose is on: and at once he drags them off the ledge
        emit('noosed'); toAct(2, 'hold'); s.pause = 1.7; s.yankIn = 3.2;
      }
    } else if (s.act === 2) {                          // ---- deep water
      if (s.beat === 'rescue') {
        coilRing(dt, STAN_HEAD, 0.1);
        const on = d <= K.gripR * 1.1;
        s.q = clamp(s.q + (on ? dt / K.rescueT : -dt * 0.3), 0, 1);
        s.sq += lerp(K.freeRate[0], K.freeRate[1], overall()) * 0.55 * dt;
        if (s.q >= 1) {                                // Stan is up again; Marlin gets both hands back on the head, right there
          s.rescued = true; s.beat = 'hold'; s.mode = 'held'; s.q = 0; s.pause = 0.9; s.yankIn = 2.4; s.strain = 0; s.vx = 0; s.vy = 0;
          emit('stanFree');
        }
      } else if (s.mode === 'held') {
        if (gripped(dt, px, py, d)) s.p += dt / K.holdT;
        if (s.mode === 'held' && s.tele <= 0 && s.yank <= 0 && s.pause <= 0) {
          if (!s.rescued && s.p >= 0.5) { s.beat = 'rescue'; s.mode = 'task'; s.q = 0; s.gx = STAN_HEAD.x; s.gy = STAN_HEAD.y; s.lurch = 1.4; emit('stanUnder'); }
          else if (s.p >= 1) {                         // "He's got Marlin."
            toAct(3, 'topple'); s.mode = 'task'; s.coilsLeft = K.coils; s.sq = Math.max(s.sq, K.coilStart); s.pause = 2.0; s.lurch = 2.4;
            s.gx = CHEST.x; s.gy = CHEST.y; emit('gotMarlin');
          }
        }
      } else loose(dt, px, py, d, hands, s.p > 0.15);
    } else if (s.act === 3) {                          // ---- the coils
      coilRing(dt, CHEST, s.beat === 'topple' ? 0.06 : lerp(0.2, 0.3, edge()));
      if (s.beat === 'topple') { if (s.pause <= 0) { s.beat = 'pull'; emit('pullNow'); } }
      else {
        const on = d <= K.gripR * 1.1;
        s.q = clamp(s.q + (on ? dt / K.pullT : -dt * 0.4), 0, 1);
        s.sq += (on ? K.coilRate[0] : K.coilRate[1]) * dt;
        s.p = (K.coils - s.coilsLeft + s.q) / K.coils;
        if (s.q >= 1) {
          s.coilsLeft--; s.q = 0; s.sq = Math.max(0, s.sq - K.coilRelief); emit('coiloff', s.coilsLeft);
          if (!s.coilsLeft) {                          // free. He gets to his feet with the head in his hands, in the shallows.
            toAct(4, 'bag'); s.mode = 'held'; s.pause = 1.6; s.yankIn = 2.8; s.strain = 0; s.vx = 0; s.vy = 0;
            s.bold = Math.max(0.12, s.bold - 0.25);    // the snake is tiring too
            s.gx = clamp(s.gx, region.cx - region.rx, region.cx + region.rx); emit('bagNow');
          }
        }
      }
    } else if (s.beat === 'bag') {                     // ---- the bag: tail first
      if (s.mode === 'held') {
        if (gripped(dt, px, py, d)) s.p += dt / K.bagT;
        if (!s.wind && s.p >= 0.6) { s.wind = true; s.bold = Math.min(1, s.bold + 0.3); s.yankIn = Math.min(s.yankIn, 0.3); emit('secondWind'); }
        if (s.mode === 'held' && s.p >= 1 && s.tele <= 0 && s.yank <= 0) { s.p = 1; s.beat = 'head'; s.mode = 'carry'; s.q = 0; s.yankIn = 1.8; s.strain = 0; emit('headNow'); }
      } else loose(dt, px, py, d, hands, false);
    } else {                                           // ---- the head goes in last
      if (s.mode === 'carry') {
        const st = lerp(K.strainT[0], K.strainT[1], edge());
        if (s.tele > 0) { s.tele -= dt; if (s.tele <= 0) { s.yank = K.yankT; emit('yank'); } }
        if (s.yank > 0) {                              // he snaps away from the bag
          const v = (s.ydist / K.yankT) * 2 * (s.yank / K.yankT); s.gx += s.ydx * v * dt; s.gy += s.ydy * v * dt; s.yank -= dt;
        } else if (d <= K.gripR * 1.5) {               // in hand: the head goes where the hands go, as fast as he lets it
          const dx = px - s.gx, dy = py - s.gy, dd = Math.hypot(dx, dy), mv = Math.min(dd, 1.9 * dt);
          if (dd > 1e-4) { s.gx += dx / dd * mv; s.gy += dy / dd * mv; }
          s.gx -= 0.1 * dt;                            // and he keeps leaning away from the bag
          s.yankIn -= dt;
          if (s.yankIn <= 0 && s.tele <= 0) { s.ydx = -0.92; s.ydy = (R() - 0.3) * 0.6; s.ydist = lerp(0.3, 0.46, edge()); s.tele = 0.45; s.yankIn = 2 + R() * 1.2; emit('tele'); }
        }
        s.gy = clamp(s.gy, 0.1, 0.95); s.gx = clamp(s.gx, -0.9, 0.9);
        if (d > K.gripR * 1.5) s.strain += dt / st; else s.strain = Math.max(0, s.strain - dt / (st * 0.4));
        s.sq = Math.max(0, s.sq - K.heldRate * dt);
        if (s.strain >= 1 || d > K.breakR) slip(px, py);
        else if (Math.hypot(s.gx - BAG.x, s.gy - BAG.y) < 0.15) { s.q += dt / K.headInT; if (s.q >= 1) { s.q = 1; s.over = 'won'; emit('won'); } }
        else s.q = Math.max(0, s.q - dt * 2);
      } else loose(dt, px, py, d, hands, false);
    }

    if (s.mode !== 'task') { s.nx = s.gx; s.ny = s.gy; }
    s.aimX = s.gx; s.aimY = s.gy;
    if (s.mode === 'carry' && s.yank <= 0 && s.tele <= 0) {   // lead the head towards the bag, a hand's width ahead of it
      const bx = BAG.x - s.gx, by = BAG.y - s.gy, bd = Math.hypot(bx, by) || 1, lead = Math.min(bd, K.gripR * 0.9);
      s.aimX += bx / bd * lead; s.aimY += by / bd * lead;
    }
    const coils = Math.floor(s.sq * 4 + 1e-6);
    if (coils > coilsBefore) emit('coil', coils); else if (coils < coilsBefore) emit('uncoil', coils);
    if (!s.over && s.sq >= 1) { s.sq = 1; s.over = 'lost'; s.bestHold = Math.max(s.bestHold, s.heldFor); emit('lost'); }
    return ev;
  }

  return { s, step, K };
}

export const feetInches = (inches) => { const i = Math.round(inches); return [Math.floor(i / 12), i % 12]; };

// A stand-in player for the balance script and for the self-playing preview (?auto=…): it sees the ring a moment late and moves a hand that has a top speed.
export function createBot({ delay = 0.24, speed = 3.5, noise = 0.03, seed = 7 } = {}) {
  const R = mulberry(seed);
  const seen = [];
  let px = 0.2, py = 0.5, nx = 0, ny = 0, nt = 0;
  return (dt, sim) => {
    const s = sim.s;
    seen.push([s.t, s.aimX, s.aimY, s.mode]);
    while (seen.length > 2 && seen[1][0] <= s.t - delay) seen.shift();
    const [, tx, ty, mode] = seen[0];
    nt -= dt; if (nt <= 0) { nt = 0.12; nx = (R() - 0.5) * 2 * noise; ny = (R() - 0.5) * 2 * noise; }
    const gx = mode === 'dive' ? px : tx + nx, gy = mode === 'dive' ? py : ty + ny;
    const dx = gx - px, dy = gy - py, d = Math.hypot(dx, dy), stepLen = Math.min(d, speed * dt);
    if (d > 1e-5) { px += dx / d * stepLen; py += dy / d * stepLen; }
    return [px, py];
  };
}
