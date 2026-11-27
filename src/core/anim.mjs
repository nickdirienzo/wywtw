// Small animation helpers in place of a game engine: tweens, 1-bit particles and a verlet rope.
// All of them step on the page's own frame time and draw in hard pixels.

export const ease = {
  linear: u => u,
  out: u => 1 - (1 - u) ** 2,
  in: u => u * u,
  inOut: u => u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2,
  back: u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2,
};

// Tweens: tween(obj, { x: 10 }, 0.4, { ease, delay, done }). Step them with tweens.step(dt).
export function createTweens() {
  let list = [];
  const api = {
    add(obj, to, dur, { ease: e = ease.out, delay = 0, done = null } = {}) {
      const tw = { obj, to, dur: Math.max(0.0001, dur), t: -delay, from: null, e, done };
      list.push(tw); return tw;
    },
    step(dt) {
      for (const tw of list) {
        tw.t += dt; if (tw.t < 0) continue;
        if (!tw.from) { tw.from = {}; for (const k in tw.to) tw.from[k] = tw.obj[k]; }
        const u = Math.min(1, tw.t / tw.dur), v = tw.e(u);
        for (const k in tw.to) tw.obj[k] = tw.from[k] + (tw.to[k] - tw.from[k]) * v;
        if (u >= 1) { tw.over = true; tw.done?.(); }
      }
      list = list.filter(tw => !tw.over);
    },
    clear() { list = []; },
    get busy() { return list.length > 0; },
  };
  return api;
}

// Particles: square pixels with velocity, gravity and a lifetime. emit(n, at, spec).
export function createParticles() {
  let ps = [];
  return {
    emit(n, x, y, { color, colors, speed = 40, spread = Math.PI * 2, angle = -Math.PI / 2, life = 0.8, gravity = 80, size = 1 } = {}) {
      for (let i = 0; i < n; i++) {
        const a = angle + (Math.random() - 0.5) * spread, v = speed * (0.4 + Math.random() * 0.8);
        ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: life * (0.6 + Math.random() * 0.6), gravity, size,
          color: colors ? colors[i % colors.length] : color });
      }
    },
    step(dt) {
      for (const p of ps) { p.t += dt; p.vy += p.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      ps = ps.filter(p => p.t < p.life);
    },
    draw(g) { for (const p of ps) { g.fillStyle = p.color; g.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size); } },
    clear() { ps = []; },
    get count() { return ps.length; },
  };
}

// A verlet rope between two pinned ends: sags under gravity, wobbles when tugged, pulls taut with tension.
export function createRope(n = 16) {
  const pts = Array.from({ length: n }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
  let inited = false;
  return {
    pts,
    // a, b: end points; length: rest length (shorter = tauter); gravity in px/s².
    step(dt, a, b, { length, gravity = 220, iterations = 8, damping = 0.985 } = {}) {
      if (!inited) {
        pts.forEach((p, i) => { const u = i / (n - 1); p.x = p.px = a.x + (b.x - a.x) * u; p.y = p.py = a.y + (b.y - a.y) * u; });
        inited = true;
      }
      dt = Math.min(dt, 1 / 30);
      for (const p of pts) {
        const vx = (p.x - p.px) * damping, vy = (p.y - p.py) * damping;
        p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + gravity * dt * dt;
      }
      const seg = length / (n - 1);
      for (let k = 0; k < iterations; k++) {
        pts[0].x = a.x; pts[0].y = a.y; pts[n - 1].x = b.x; pts[n - 1].y = b.y;
        for (let i = 0; i < n - 1; i++) {
          const p = pts[i], q = pts[i + 1], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1e-6;
          const diff = (d - seg) / d * 0.5;
          if (i > 0) { p.x += dx * diff; p.y += dy * diff; }
          if (i + 1 < n - 1) { q.x -= dx * diff; q.y -= dy * diff; }
        }
      }
    },
    kick(vx, vy) { for (let i = 1; i < n - 1; i++) { const s = Math.sin(i / (n - 1) * Math.PI); pts[i].px -= vx * s; pts[i].py -= vy * s; } },
    reset() { inited = false; },
  };
}

// Screen shake: shake.add(amount); offset = shake.step(dt).
export function createShake() {
  let amt = 0;
  return { add(a) { amt = Math.min(6, amt + a); }, step(dt) { amt *= Math.pow(0.02, dt); if (amt < 0.3) { amt = 0; return [0, 0]; } return [Math.round((Math.random() - 0.5) * amt), Math.round((Math.random() - 0.5) * amt)]; } };
}
