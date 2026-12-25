// The redrawn and added designs for the garden. garden-engine.js uses these in place of its own model
// for every stage listed in DESIGNS, and draws the connectors in DRAWN_CONNECTORS.
// To drop an added plant, remove it from PLANT_PICKS.drawn; to drop a connector, remove it from CONNECTORS.
const R = (() => {
  const L = 40,
    TAU = Math.PI * 2,
    GOLD = 2.399963,
    { sin, cos, PI, exp, sqrt, hypot, abs, min, max, atan2, floor } = Math;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => hypot(a[0], a[1], a[2]),
    norm = (a) => mul(a, 1 / (len(a) || 1)),
    lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
    mix = (a, b, t) => a + (b - a) * t,
    smooth = (a, b, x) => {
      x = clamp((x - a) / (b - a));
      return x * x * (3 - 2 * x);
    };
  const polar = (a, r = 1, y = 0) => [r * cos(a), y, r * sin(a)],
    UP = [0, 1, 0],
    sum = (...v) => v.reduce(add),
    frac = (x) => x - floor(x);
  const O3 = [0, 0, 0],
    combo = (p, u, a, v = O3, b = 0, w, c) => [
      p[0] + u[0] * a + v[0] * b + (w ? w[0] * c : 0),
      p[1] + u[1] * a + v[1] * b + (w ? w[1] * c : 0),
      p[2] + u[2] * a + v[2] * b + (w ? w[2] * c : 0),
    ];
  const spin = (v, w) => {
    const a = len(w);
    if (a < 1e-6) return v;
    const k = mul(w, 1 / a),
      c = cos(a),
      s = sin(a),
      d = dot(k, v) * (1 - c),
      x = cross(k, v);
    return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d];
  };
  const rand = (seed) => {
    let s = seed >>> 0 || 1;
    return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  };
  const quad = (a, b, c) => (t) => {
    const u = 1 - t;
    return combo(mul(a, u * u), b, 2 * u * t, c, t * t);
  };
  const spline = (P) => {
    const n = P.length - 1;
    return (t) => {
      const x = clamp(t) * n,
        i = min(n - 1, floor(x)),
        s = x - i,
        a = P[max(0, i - 1)],
        b = P[i],
        c = P[i + 1],
        d = P[min(n, i + 2)];
      return [0, 1, 2].map(
        (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * s + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * s * s + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * s * s * s),
      );
    };
  };
  const tangent = (f, t) => norm(sub(f(min(1, t + 0.004)), f(max(0, t - 0.004))));
  const side = (d) => {
    const c = cross(d, UP);
    return len(c) < 1e-3 ? [1, 0, 0] : norm(c);
  };
  // A frame that is carried along the curve, so tubes never twist or pinch.
  const frames = (f, n = 48) => {
    const F = [];
    let u = side(tangent(f, 0));
    for (let i = 0; i <= n; i++) {
      const T = tangent(f, i / n);
      u = norm(sub(u, mul(T, dot(u, T))));
      F.push([u, cross(T, u), T]);
    }
    return (t) => F[clamp(Math.round(t * n), 0, n)];
  };

  // Wind arrives as gusts that cross the plant from one side.
  const heading = (t) => 0.5 + 0.4 * sin(0.11 * t),
    gust = (t) => 0.5 + 0.3 * sin(0.43 * t) + 0.17 * sin(0.97 * t + 1.3) + 0.08 * sin(1.71 * t + 0.4);

  class Fig {
    constructor(seed = 7) {
      this.S = [];
      this.D = [];
      this.bone = [];
      this.dbone = [];
      this.fx = [];
      this.dfx = [];
      this.bones = [];
      this.r = rand(seed);
      this.b = -1;
      this.wind = 0.5;
    }
    // A bone bends progressively from its pivot to its length. Children ride on it.
    joint(p, dir, length, flex, { parent = this.b, hinge = 0, hang = 0, beat = 1, own } = {}) {
      const e = norm(dir);
      this.bones.push({
        p,
        e,
        len: length,
        flex,
        parent,
        hinge,
        hang,
        own,
        d: parent >= 0 ? len(sub(p, this.bones[parent].p)) : 0,
        w: (1.35 / sqrt(max(0.2, length))) * beat,
        h: this.r() * TAU,
        s: side(e),
        v: cross(side(e), e),
        P: p,
        W: [0, 0, 0],
        A: [0, 0, 0],
      });
      return this.bones.length - 1;
    }
    on(b, fn) {
      const was = this.b;
      this.b = b;
      const v = fn();
      this.b = was;
      return v;
    }
    strand(f, fx) {
      const s = [];
      for (let i = 0; i < L; i++) s.push(f(i / (L - 1)));
      this.S.push(s);
      this.bone.push(this.b);
      this.fx.push(fx);
      return f;
    }
    line(a, b, fx) {
      this.strand((t) => lerp(a, b, t), fx);
    }
    poly(pts, fx) {
      const n = pts.length - 1;
      this.strand((t) => {
        const x = t * n,
          i = min(n - 1, floor(x));
        return lerp(pts[i], pts[i + 1], x - i);
      }, fx);
    }
    // Corners land exactly on sample points, so needles and teeth stay sharp.
    sharp(pts, fx) {
      const s = Array.from({ length: L }, (_, i) => pts[min(pts.length - 1, i)]);
      this.S.push(s);
      this.bone.push(this.b);
      this.fx.push(fx);
    }
    dot(p, r = 1.2, fx) {
      this.D.push([p[0], p[1], p[2], r, this.D.length]);
      this.dbone.push(this.b);
      this.dfx.push(fx);
    }
    tube(f, r, ribs = 5, { twist = 0, phase = 0, from = 0, to = 1, shape } = {}) {
      const F = frames(f);
      for (let j = 0; j < ribs; j++)
        this.strand((s) => {
          const t = mix(from, to, s),
            [u, v] = F(t),
            a = phase + (j * TAU) / ribs + twist * t,
            k = r(t) * (shape ? shape(a, t) : 1);
          return combo(f(t), u, k * cos(a), v, k * sin(a));
        });
      return F;
    }
    ring(f, t, r, F = frames(f), shape) {
      const c = f(t),
        [u, v] = F(t);
      this.strand((s) => {
        const a = s * TAU,
          k = r * (shape ? shape(a, t) : 1);
        return combo(c, u, k * cos(a), v, k * sin(a));
      });
    }
    loop(c, u, v, a, b = a) {
      this.strand((s) => combo(c, u, a * cos(s * TAU), v, b * sin(s * TAU)));
    }
    trunk(f, r, ribs, { flex = 0.045, twist = 0, phase = 0, shape, to = 1 } = {}) {
      const l = len(sub(f(1), f(0))),
        b = this.joint(f(0), sub(f(1), f(0)), l, flex, { parent: -1 }),
        F = this.on(b, () => this.tube(f, r, ribs, { twist, phase, shape, to }));
      return { f, r, F, b, l };
    }
    // Grow a limb out of a parent. angle is measured from the parent, roll goes round it, lift curves it to the light.
    limb(
      P,
      u,
      { angle = 0.8, roll = 0, length = 1, lift = 0.3, w = 0.5, ribs = 3, flex = 0.09, wig = 0.05, taper = 0.9, hinge = 0, hang = 0, bare = false } = {},
    ) {
      const [U, V, T] = P.F(u),
        out = combo([0, 0, 0], U, cos(roll), V, sin(roll)),
        d = norm(combo([0, 0, 0], T, cos(angle), out, sin(angle))),
        R = P.r(u),
        p = add(P.f(u), mul(out, R * 0.55)),
        s = side(d),
        k = this.r() * TAU,
        n = cross(s, d),
        r0 = min(R * w, R * 0.92);
      const raw = (t) => {
        const g = length * t,
          q = combo(p, d, g * (1 - 0.18 * abs(lift) * t), s, wig * length * sin(4.2 * t + k) * t, n, wig * length * 0.7 * sin(5.3 * t + 2 * k) * t);
        q[1] += lift * length * t * t * 0.55;
        return q;
      };
      const r = (t) => r0 * (1 - taper * t + 0.55 * exp(-t * length * 16)),
        b = this.joint(p, sub(raw(1), p), length, flex, { parent: P.b, hinge, hang }),
        F = frames(raw, 24),
        me = { f: raw, r, F, b, l: length };
      if (!bare) this.on(b, () => (ribs < 2 ? this.strand(raw) : this.tube(raw, r, ribs, { phase: k })));
      return me;
    }
    // Pointed leaf with midrib. shape(t) is the half width.
    leaf(
      p,
      dir,
      l,
      w,
      { up = UP, curl = 0, fold = 0.25, veins = 0, shape = (t) => sin(PI * t ** 0.8), teeth = 0, flex = 0.3, joint = true, rib = true, parent } = {},
    ) {
      const e = norm(dir),
        s = norm(cross(e, up)),
        n = cross(s, e),
        at = (t, v) => {
          t = clamp(t);
          const k = w * max(0, shape(t)) * (teeth ? 1 - 0.16 * frac(t * teeth) : 1);
          return combo(p, e, l * t, s, v * k, n, fold * abs(v) * k + curl * l * t * t);
        },
        make = () => {
          this.strand((t) => (t < 0.5 ? at(2 * t, 1) : at(2 - 2 * t, -1)));
          if (rib) this.strand((t) => at(t, 0));
          for (let i = 1; i <= veins; i++)
            for (const v of [-1, 1]) {
              const t = (i / (veins + 1)) * 0.8;
              this.strand((q) => at(min(1, t + 0.16 * q), v * 0.92 * q));
            }
        };
      joint ? this.on(this.joint(p, e, l, flex, { parent: parent ?? this.b, hinge: 0.35 }), make) : make();
      return at;
    }
    // Many straight needles in one strand: out to a tip and back, along the shoot.
    needles(f, l, { n = 13, turns = 4, lean = 0.75, from = 0, to = 1, phase = 0, F = frames(f, 24), taper = 0.35 } = {}) {
      const pts = [];
      for (let i = 0; i < n; i++) {
        const t = mix(from, to, i / (n - 1)),
          a = phase + (i / n) * turns * TAU,
          [u, v, T] = F(t),
          c = f(t),
          k = l * (1 - taper * t);
        pts.push(c, combo(c, u, k * sin(lean) * cos(a), v, k * sin(lean) * sin(a), T, k * cos(lean)), c);
      }
      this.sharp(pts);
    }
    stones(list) {
      this.on(-1, () => {
        for (const [x, z, s] of list) {
          const k = this.r() * 6,
            q = (a, h, m) => [x + s * m * cos(a) * (1 + 0.2 * sin(3 * a + k)), h * s, z + s * m * sin(a) * (1 + 0.16 * cos(2 * a + k))];
          this.poly(Array.from({ length: 8 }, (_, i) => q((i / 7) * TAU, 0.02, 1)));
          this.poly(Array.from({ length: 6 }, (_, i) => q((i / 5) * TAU + 0.4, 0.62, 0.58)));
          for (let i = 0; i < 4; i++) this.line(q((i * TAU) / 4, 0.02, 1), q((i * TAU) / 4 + 0.3, 0.62, 0.58));
        }
      });
    }
    ground(rx, rz = rx, n = 3, step = 0.16, wob = 0.06) {
      this.on(-1, () => {
        for (let i = 0; i < n; i++) {
          const k = i * 1.7;
          this.strand((t) => {
            const a = t * TAU,
              m = (1 + step * i) * (1 + wob * sin(3 * a + k) + wob * 0.6 * sin(7 * a + 2 * k));
            return [rx * m * cos(a), 0.012, rz * m * sin(a)];
          });
        }
      });
    }
    pose(t) {
      const h = heading(t),
        w = [cos(h), 0, sin(h)],
        K = this.wind;
      for (const b of this.bones) {
        if (b.parent >= 0) {
          const q = this.bones[b.parent];
          b.P = this.move(q, b.p);
          const s = clamp(b.d / q.len, 0, 1.15),
            k = 1 - b.hang;
          b.W = [(q.W[0] + q.A[0] * mix(q.hinge, 1, s)) * k, (q.W[1] + q.A[1] * mix(q.hinge, 1, s)) * k, (q.W[2] + q.A[2] * mix(q.hinge, 1, s)) * k];
        }
        if (b.own) {
          b.A = b.own(t, b);
          continue;
        }
        const g = gust(t - 0.5 * (b.p[0] * w[0] + b.p[2] * w[2]) - 0.15 * b.p[1]),
          c = cross(b.e, w),
          f = b.flex * K,
          o1 = f * 0.5 * (0.35 + 0.65 * g) * sin(b.w * t + b.h),
          o2 = f * 0.32 * (0.35 + 0.65 * g) * sin(b.w * 0.77 * t + b.h * 2.3),
          a = f * 0.8 * (g - 0.25);
        b.A = [c[0] * a + b.s[0] * o1 + b.v[0] * o2, c[1] * a + b.s[1] * o1 + b.v[1] * o2, c[2] * a + b.s[2] * o1 + b.v[2] * o2];
      }
    }
    move(b, p) {
      const v = sub(p, b.p),
        s = mix(b.hinge, 1, clamp(len(v) / b.len, 0, 1.15));
      return add(b.P, spin(v, [b.W[0] + b.A[0] * s, b.W[1] + b.A[1] * s, b.W[2] + b.A[2] * s]));
    }
    build(h = {}) {
      let at = NaN;
      const ct = cos(h.turn || 0),
        st = sin(h.turn || 0);
      const motion = (x, y, z, t, o, phase, group, idx) => {
        if (t !== at) {
          at = t;
          h.before?.(t);
          this.pose(t);
        }
        let p = [x, y, z],
          fx,
          b,
          u = 0;
        if (phase === undefined) {
          const k = floor(idx / L);
          fx = this.fx[k];
          b = this.bone[k];
          u = (idx % L) / (L - 1);
        } else {
          fx = this.dfx[phase];
          b = this.dbone[phase];
        }
        const f = fx?.(p, t, u, o);
        if (f) p = f;
        if (b >= 0 && !(f && f.free)) p = this.move(this.bones[b], p);
        if (f?.off) p = add(p, f.off);
        o[0] = p[0] * ct - p[2] * st;
        o[1] = p[1];
        o[2] = p[0] * st + p[2] * ct;
        return o;
      };
      return { S: this.S, D: this.D, motion };
    }
  }
  const free = (p) => {
      p.free = true;
      return p;
    },
    shifted = (p, s) => {
      p = p.slice();
      p.off = s;
      return p;
    };
  // Something that lets go, falls or floats away, lands, fades and grows back. q runs 0 to 1 over the trip.
  const cycle = (t, period, phase, life) => {
    const c = frac(t / period + phase) * period;
    return c < life ? { q: c / life, s: c, on: true } : { q: 0, s: c - life, rest: period - life, on: false };
  };
  // Motes: slow drifting lights.
  Fig.prototype.motes = function (n, box, { r = 1.1, glow = 0.7, rise = 0, speed = 1 } = {}) {
    this.on(-1, () => {
      for (let i = 0; i < n; i++) {
        const a = i * GOLD,
          R = sqrt((i + 0.5) / n),
          c = [box[0] * R * cos(a), box[1] + (box[2] - box[1]) * frac(i * 0.618), box[0] * R * sin(a)],
          k = (0.35 + 0.13 * (i % 4)) * speed;
        this.dot(c, r, (p, t, u, o) => {
          let y = c[1] + 0.1 * sin(0.8 * k * t + 3 * i);
          let e = 1;
          if (rise) {
            const q = frac(t * rise * 0.05 * (1 + 0.2 * (i % 3)) + i * 0.618);
            y = mix(box[1], box[2], rise > 0 ? q : 1 - q);
            e = sin(PI * q);
          }
          const b = max(0, sin(0.9 * speed * t + i * 2.4));
          o[3] = e * (0.45 + 0.6 * b);
          o[4] = e * glow * b * b;
          return free([c[0] + 0.16 * sin(k * t + i) + 0.06 * sin(2.3 * k * t + 2 * i), y, c[2] + 0.16 * cos(0.9 * k * t + 1.7 * i)]);
        });
      }
    });
  };
  return {
    L,
    TAU,
    GOLD,
    add,
    sub,
    mul,
    dot,
    cross,
    len,
    norm,
    lerp,
    clamp,
    mix,
    smooth,
    polar,
    UP,
    sum,
    frac,
    combo,
    spin,
    rand,
    quad,
    spline,
    tangent,
    side,
    frames,
    gust,
    heading,
    Fig,
    free,
    shifted,
    cycle,
  };
})();

const NEW = {},
  FRESH = {};

(() => {
  const {
      L,
      TAU,
      GOLD,
      add,
      sub,
      mul,
      dot,
      cross,
      len,
      norm,
      lerp,
      clamp,
      mix,
      smooth,
      polar,
      UP,
      sum,
      frac,
      combo,
      spin,
      quad,
      spline,
      tangent,
      side,
      frames,
      gust,
      heading,
      Fig,
      free,
      shifted,
      cycle,
    } = R,
    { sin, cos, PI, exp, sqrt, hypot, abs, min, max, atan2, floor } = Math;

  // Roots leave the trunk along its own ribs, dive and snake outward.
  function roots(F, T, n, reach, { ribs = 4, h = 0.16, seed = 0, w = 0.42, from } = {}) {
    F.on(-1, () => {
      for (let i = 0; i < n; i++) {
        const a = seed + (i * TAU) / n + 0.3 * sin(5 * i + seed),
          R = T.r(0.02),
          l = reach * (0.72 + 0.28 * sin(3.7 * i + 1)),
          s = 0.22 * sin(2.3 * i),
          c = T.f(0),
          at = (d, y, k = 0) => add(c, polar(a + k, d, y));
        const f = spline([
          from ? from(a) : at(R * 0.55, h * 1.5),
          at(R * 1.15, h * 0.62, s * 0.2),
          at(R + l * 0.35, 0.045, s * 0.8),
          at(R + l * 0.68, 0.03 + 0.02 * sin(4 * i), s * 1.5),
          at(R + l, 0.006, s * 1.1),
        ]);
        F.tube(f, (t) => (R * w * (1 - t) ** 1.25 + 0.004) * (from ? min(1, 0.05 + 5 * t) : 1), ribs);
        if (i % 2 === 0) {
          const q = f(0.5),
            b = a + (i % 4 ? 0.75 : -0.7);
          F.tube(quad(q, add(q, polar(b, l * 0.2, 0.02)), add(q, polar(b + 0.25, l * 0.38, -q[1] + 0.006))), (t) => R * w * 0.3 * (1 - t) + 0.003, 3);
        }
      }
    });
  }

  /* Bristlecone: one trunk whose grain runs unbroken from the roots into the bare spires. */
  function shoot(F, P, u, o) {
    const s = F.limb(P, u, { ribs: 1, flex: 0.1, wig: 0.05, ...o }),
      m = o.dense || 2;
    F.on(s.b, () => {
      for (let k = 0; k < m; k++)
        F.needles(s.f, 0.13 * (o.scale || 1), { n: 13, turns: 5, phase: (k * TAU) / m, from: 0.16 + 0.02 * k, to: 1, lean: 0.72, F: s.F, taper: 0.3 });
    });
    return s;
  }
  function cone(F, P, u, roll, k = 1) {
    const s = F.limb(P, u, { angle: 1.15, roll, length: 0.15 * k, lift: -0.6, ribs: 1, flex: 0.06, wig: 0 });
    F.on(s.b, () => {
      const c = s.f(1),
        d = s.F(1);
      for (const g of [1, -1])
        for (let j = 0; j < 3; j++)
          F.strand((t) => {
            const a = g * 2.6 * t + (j * TAU) / 3,
              r = 0.043 * k * sin(PI * (0.06 + 0.9 * t)) ** 0.7;
            return combo(c, d[0], r * cos(a), d[1], r * sin(a), d[2], (t - 0.25) * 0.15 * k);
          });
      const pts = [];
      for (let i = 0; i < 13; i++) {
        const a = i * GOLD,
          t = 0.15 + (0.75 * i) / 13,
          r = 0.043 * k * sin(PI * (0.06 + 0.9 * t)) ** 0.7,
          q = (m) => combo(c, d[0], m * cos(a), d[1], m * sin(a), d[2], (t - 0.25) * 0.15 * k);
        pts.push(q(r), q(r + 0.022 * k), q(r));
      }
      F.sharp(pts);
    });
  }
  function bristlecone(level) {
    const F = new Fig(31),
      H = [1.0, 1.5, 2.15, 2.7][level],
      W = [0.075, 0.17, 0.25, 0.31][level],
      spires = [1, 2, 3, 4][level],
      ribs = [7, 12, 18, 24][level];
    const axis = spline([
      [0, 0, 0],
      [-0.07 * H, 0.2 * H, 0.03],
      [-0.02 * H, 0.42 * H, -0.05 * H],
      [0.1 * H, 0.6 * H, 0.01],
      [0.09 * H, 0.8 * H, 0.04 * H],
      [0.06 * H, H, 0.02],
    ]);
    const top = [
        [0.17, 1, -0.02, 0.56],
        [-0.13, 0.9, 0.07, 0.6],
        [0.05, 0.8, -0.17, 0.54],
        [0.3, 0.72, 0.1, 0.58],
      ].slice(0, spires),
      twist = 1.7;
    const lump = (a, t) => 1 + 0.17 * cos(2 * a + 3 * t) + 0.09 * cos(5 * a - 4 * t) + 0.42 * exp(-9 * t) * (0.5 + 0.5 * cos(5 * a + 0.6)),
      rad = (t) => W * (1.05 - 0.62 * t + 0.35 * exp(-11 * t)),
      Fr = frames(axis);
    const T = { f: axis, r: (t) => rad(t) * 0.95, F: Fr, l: H, b: F.joint([0, 0, 0], UP, H, 0.022, { parent: -1 }) };
    const tips = top.map(([x, y, z, s]) => {
      const p = axis(s),
        d = tangent(axis, s);
      return {
        s,
        f: spline([
          p,
          add(p, mul(d, 0.13 * H * y)),
          add(p, [x * H * 0.62, 0.27 * H * y, z * H * 0.7]),
          add(p, [x * H * 0.86 + 0.02, 0.46 * H * y, z * H * 1.05]),
          add(p, [x * H * 0.92, 0.6 * H * y, z * H * 0.95]),
        ]),
      };
    });
    // Each grain line belongs to the trunk below and to one spire above, and passes between them smoothly.
    // Whole numbers of i are the drawn lines; anything between them lies on the bark. r = 0 gives the middle of the wood.
    const grain = (i, t, r = 1) => {
      const j = floor((i * spires) / ribs),
        n = ribs / spires,
        a = (i * TAU) / ribs + twist * t,
        b = ((i - j * n) / n) * TAU + j,
        tip = tips[j],
        sF = (tip.G ||= frames(tip.f, 24)),
        s0 = tip.s,
        on = smooth(s0 - 0.24, s0 + 0.16, t),
        [u, v] = Fr(min(1, t)),
        k = r * rad(t) * lump(a, t),
        c = axis(min(t, s0 + 0.1)),
        A = combo(c, u, k * cos(a), v, k * sin(a));
      A[1] = mix(c[1], A[1], smooth(0, 0.2, t));
      if (on <= 0) return A;
      const m = clamp((t - s0 + 0.12) / (1.12 - s0)),
        [U, V] = sF(m),
        rr = r * (((W * 0.5 * (1 - m) ** 0.8) / sqrt(spires)) * 1.5 + 0.004);
      return lerp(A, combo(tip.f(m), U, rr * cos(b + 2 * m), V, rr * sin(b + 2 * m)), on);
    };
    F.on(T.b, () => {
      for (let i = 0; i < ribs; i++) {
        const end = level ? 0.8 + 0.2 * frac(i * 0.618) : 1;
        F.strand((q) => grain(i, q * end));
      }
      if (level > 1)
        for (const [t0, a0, w, h] of [
          [0.3, 2.2, 0.5, 0.1],
          [0.47, 4.4, 0.3, 0.05],
        ])
          for (let m = 0; m < 3; m++)
            F.strand((s) => {
              const g = s * TAU,
                t = t0 + (1 - 0.28 * m) * h * sin(g),
                a = a0 + twist * t + (1 - 0.28 * m) * w * cos(g) * (1 - 0.25 * sin(g)),
                [u, v] = Fr(t),
                k = rad(t) * lump(a, t) * (1 + 0.03 - 0.07 * m);
              return combo(axis(t), u, k * cos(a), v, k * sin(a));
            });
      if (level > 1)
        for (let i = 0; i < 5 * level; i++) {
          const t0 = 0.1 + 0.5 * frac(i * 0.618),
            line = floor(frac(i * 0.382) * ribs) + 0.4,
            l = 0.1 + 0.06 * sin(i);
          F.strand((s) => grain(line + 0.4 * sin(PI * s), t0 + l * s));
        }
    });
    // A sparse trunk shows where a root starts, so there each one leaves from a grain line.
    const foot = (a) => {
      const c = grain(0, 0.13, 0),
        d = polar(a, 1);
      return Array.from({ length: ribs }, (_, i) => grain(i, 0.13)).reduce((p, q) => (dot(sub(q, c), d) > dot(sub(p, c), d) ? q : p));
    };
    roots(F, T, [4, 5, 7, 8][level], [0.2, 0.5, 0.85, 1.1][level], { ribs: [3, 4, 5, 5][level], h: W * 1.05, seed: 0.6, w: 0.4, from: level < 2 && foot });
    // Dead limbs: bare, forked, weathered.
    const dead = [
      [0.52, 2.9, 0.5, 1.0],
      [0.36, 5.4, 0.42, 1.2],
      [0.66, 0.4, 0.34, 0.9],
    ].slice(0, [0, 0, 2, 3][level]);
    for (const [u, roll, l, angle] of dead) {
      const a = F.limb(T, u, { roll, angle, length: l * H * 0.42, lift: 0.5, w: 0.42, ribs: 4, flex: 0.03, wig: 0.09 });
      for (const [v, r2, k] of [
        [0.45, 1, 0.5],
        [0.68, 4, 0.38],
        [0.84, 2.4, 0.24],
      ]) {
        const b = F.limb(a, v, { roll: r2, angle: 0.75, length: l * H * 0.42 * k, lift: 0.4, w: 0.7, ribs: 2, flex: 0.03, wig: 0.1 });
        if (k > 0.3) F.limb(b, 0.55, { roll: r2 + 2, angle: 0.7, length: l * H * 0.2 * k, lift: 0.3, w: 0.7, ribs: 1, flex: 0.03 });
      }
    }
    // Living limbs: shoots spiral around the limb, open at an angle and turn up at the ends.
    const live = [
      [0.42, 0, 0.84, 1.15],
      [0.58, 3.9, 0.7, 1.0],
      [0.3, 2.0, 0.62, 1.25],
    ].slice(0, [0, 1, 2, 3][level]);
    for (const [u, roll, l, angle] of live) {
      const a = F.limb(T, u, { roll, angle, length: l * H * 0.52, lift: 0.42, w: 0.46, ribs: 4, flex: 0.045, wig: 0.08 }),
        n = [0, 3, 5, 6][level];
      for (let i = 0; i < n; i++) {
        const v = 0.34 + (0.62 * i) / n,
          b = F.limb(a, v, { roll: i * GOLD + 1, angle: 0.85, length: l * H * (0.25 - (0.1 * i) / n), lift: 0.55, w: 0.6, ribs: 2, flex: 0.07, wig: 0.07 });
        for (let k = 0; k < (level > 1 ? 3 : 2); k++)
          shoot(F, b, 0.4 + 0.27 * k, { roll: k * GOLD + i, angle: 0.62, length: 0.24 + 0.05 * sin(i + k), lift: 0.5 });
        shoot(F, b, 0.97, { roll: 0, angle: 0.08, length: 0.27, lift: 0.3 });
        if (level > 1 && i % 2 === 1) cone(F, b, 0.62, i + 2, 1.1);
      }
      shoot(F, a, 0.97, { angle: 0.08, length: 0.34, lift: 0.4, dense: 3 });
    }
    const wood = (t) => grain(0, t, 0),
      young = { f: wood, F: frames(wood), r: (t) => len(sub(grain(0, t), wood(t))), b: T.b };
    if (!level) for (let i = 0; i < 5; i++) shoot(F, young, 0.4 + 0.13 * i, { roll: i * GOLD, angle: 0.8, length: 0.2, lift: 0.7 });
    if (!level) shoot(F, { f: tips[0].f, F: frames(tips[0].f), r: () => 0.01, b: T.b }, 0.96, { angle: 0.02, length: 0.26, lift: 0.2, dense: 4 });
    if (level > 1)
      F.stones([
        [0.95, 0.5, 0.1],
        [1.12, 0.34, 0.06],
        [-0.8, 0.75, 0.08],
        [-1.05, -0.4, 0.11],
        [0.35, -0.95, 0.07],
      ]);
    // Fine snow carried past on the wind.
    if (level === 3)
      for (let i = 0; i < 64; i++) {
        const y0 = 0.1 + 2.8 * frac(i * 0.7548),
          z0 = 1.5 * (2 * frac(i * 0.5698) - 1);
        F.dot([0, y0, z0], 0.75, (p, t, u, o) => {
          const q = frac(t * (0.028 + 0.012 * frac(i * 0.27)) + i * 0.137),
            h = heading(t * 0),
            x = mix(-2, 2, q);
          o[3] = sin(PI * q) ** 0.5;
          o[4] = 0;
          return free([x, y0 - 0.35 * q + 0.09 * sin(5 * q * TAU * 0.4 + i) + 0.05 * sin(1.1 * t + i), z0 + 0.16 * sin(3 * q + i)]);
        });
      }
    return F.build();
  }
  NEW["bristlecone-snag"] = { sprout: () => bristlecone(0), medium: () => bristlecone(1), specimen: () => bristlecone(2), landmark: () => bristlecone(3) };

  /* Alder: a full crown hung with catkins that swing one by one and shed pollen. */
  function catkin(F, P, u, roll, l = 0.3, shed = false) {
    const p = P.f(u),
      top = add(p, polar(roll, 0.03, -0.02)),
      b = F.joint(p, [0, -1, 0], l, 0.42, { parent: P.b, hinge: 0.55, hang: 0.85, beat: 0.9 }),
      w = 0.021 + 0.012 * l;
    F.on(b, () => {
      const at = (t, a) => {
        const r = w * sin(PI * (0.05 + 0.93 * t)) ** 0.6 * (1 + 0.34 * abs(sin(t * 11 * PI)));
        return add(top, [r * cos(a), -l * t, r * sin(a)]);
      };
      F.strand((t) => (t < 0.08 ? lerp(p, top, t / 0.08) : add(top, [0, (-l * (t - 0.08)) / 0.92, 0])));
      for (let j = 0; j < 2; j++) F.strand((t) => at(t, j * PI + 3.6 * t));
    });
    if (shed)
      for (let i = 0; i < 2; i++) {
        const h = F.r();
        F.on(b, () =>
          F.dot(add(top, [0, -l * (0.5 + 0.4 * i), 0]), 0.8, (q, t, _, o) => {
            const c = cycle(t, 9 + 3 * h, h + 0.5 * i, 6);
            o[3] = c.on ? sin(PI * c.q) ** 0.5 : 0;
            o[4] = 0;
            return shifted(q, [
              0.75 * c.q ** 1.3 + 0.05 * sin(3 * c.s + h * 9),
              -0.5 * c.q + 0.05 * sin(2 * c.s + h * 7),
              0.4 * c.q ** 1.4 + 0.05 * cos(2.6 * c.s),
            ]);
          }),
        );
      }
  }
  function alderLeaf(F, P, u, roll, l, angle = 0.9) {
    const [U, V, T] = P.F(u),
      d = norm(add(combo([0, 0, 0], T, cos(angle), combo([0, 0, 0], U, cos(roll), V, sin(roll)), sin(angle)), [0, 0.12, 0]));
    F.leaf(P.f(u), d, l, l * 0.4, { parent: P.b, veins: l > 0.13 ? 3 : 0, teeth: 7, shape: (t) => sin(PI * t ** 0.72) ** 0.75, flex: 0.35, curl: -0.16 });
  }
  function woodyCones(F, P, u, roll) {
    const s = F.limb(P, u, { roll, angle: 0.9, length: 0.12, lift: 0.3, ribs: 1, flex: 0.1 });
    F.on(s.b, () => {
      for (let k = 0; k < 3; k++) {
        const c = add(s.f(0.55 + 0.22 * k), polar(roll + k * 2.2, 0.028)),
          r = 0.024;
        for (let j = 0; j < 2; j++) F.loop(c, polar((j * PI) / 2 + k), UP, r, r * 1.35);
        F.loop(c, [1, 0, 0], [0, 0, 1], r);
      }
    });
  }
  function alder(level) {
    const F = new Fig(12),
      H = [1.1, 1.7, 2.2, 2.75][level],
      T = F.trunk(
        spline([
          [0, 0, 0],
          [0.05, 0.28 * H, -0.02],
          [-0.05, 0.55 * H, 0.04],
          [0.04, 0.8 * H, 0],
          [0.07, H, 0.01],
        ]),
        (t) => [0.02, 0.045, 0.07, 0.105][level] * (1.08 - t + 0.5 * exp(-14 * t)),
        [3, 4, 5, 7][level],
        { flex: 0.05, twist: 0.5 },
      );
    if (level) roots(F, T, [0, 4, 5, 6][level], [0, 0.3, 0.45, 0.62][level], { ribs: 3, h: 0.1, w: 0.5 });
    if (level > 1)
      for (let i = 0; i < 6 * level; i++) {
        const t0 = 0.04 + 0.6 * frac(i * 0.618),
          a = i * GOLD;
        F.on(T.b, () =>
          F.strand((s) => {
            const [u, v] = T.F(t0),
              r = T.r(t0) * 1.01;
            return add(combo(T.f(t0), u, r * cos(a + 0.9 * s), v, r * sin(a + 0.9 * s)), [0, 0.01 * sin(PI * s), 0]);
          }),
        );
      }
    if (!level) {
      for (let i = 0; i < 4; i++) alderLeaf(F, T, 0.35 + 0.2 * i, i * GOLD, 0.28, 0.9);
      catkin(F, T, 0.74, 2, 0.2);
      catkin(F, T, 0.97, 4.2, 0.24);
      return F.build();
    }
    const n = [0, 5, 8, 12][level];
    for (let i = 0; i < n; i++) {
      const q = i / (n - 1),
        u = mix(0.3, 0.97, q),
        l = sin(PI * (0.36 + 0.52 * q)) * H * [0, 0.38, 0.42, 0.46][level],
        a = F.limb(T, u, { roll: i * GOLD + 0.4, angle: mix(1.2, 0.5, q), length: l, lift: mix(0.3, 0.7, q), w: 0.5, ribs: 3, flex: 0.07, wig: 0.05 }),
        m = q > 0.8 ? 2 : [0, 2, 3, 4][level];
      for (let k = 0; k < m; k++) {
        const v = 0.38 + (0.5 * k) / m,
          b = F.limb(a, v, {
            roll: k * PI + 0.5 * sin(i) + (k % 2 ? 0.3 : -0.3) + PI / 2,
            angle: 0.72,
            length: l * (0.5 - (0.22 * k) / m),
            lift: 0.18,
            w: 0.55,
            ribs: 2,
            flex: 0.12,
          });
        catkin(F, b, 0.98, k, 0.2 + 0.14 * F.r(), level === 3 && i % 3 === 0);
        if (level > 1 && q < 0.8) {
          catkin(F, b, 0.86, k + 2, 0.18 + 0.12 * F.r());
          if (k % 2) catkin(F, b, 0.6, k + 4, 0.16 + 0.1 * F.r());
        }
        alderLeaf(F, b, 0.45, k * 2 + 1, 0.16);
        if (k % 2 === 0) alderLeaf(F, b, 0.72, k * 2 + 4, 0.15);
        if (level > 1 && k === 1) woodyCones(F, b, 0.5, 2);
      }
      catkin(F, a, 0.99, 0, 0.3);
      if (q < 0.8) catkin(F, a, 0.9, 2.5, 0.24);
      alderLeaf(F, a, 0.99, 1, 0.17, 0.3);
      if (level > 1) alderLeaf(F, a, 0.84, 3, 0.16);
    }
    return F.build();
  }
  NEW["alder-catkins"] = { sprout: () => alder(0), medium: () => alder(1), specimen: () => alder(2), landmark: () => alder(3) };

  // A leaf that lets go, rocks down on the air, rests, then grows back on its twig.
  function falling(F, P, u, period, phase, kind, l) {
    const p = P.f(u),
      fall = 7.5,
      y = p[1],
      drift = polar(0.5 + 2 * F.r(), 0.35 + 0.5 * F.r()),
      h = F.r() * TAU,
      spinK = kind === "fan" ? 3.2 : 1.1;
    return (q, t) => {
      const c = cycle(t, period, phase, fall + 3),
        v = sub(q, p);
      if (!c.on) return add(p, mul(v, smooth(0, 5, c.s)));
      const g = min(1, c.s / fall),
        sw = sin(2.4 * c.s + h) * (1 - g) * smooth(0, 0.15, g),
        keep = 1 - smooth(fall + 1.2, fall + 3, c.s);
      const w = [1.25 * sw + (PI / 2) * 0.2 * g, spinK * c.s * (g < 1 ? 1 : fall / c.s) * smooth(0, 0.2, g), 0.9 * sw];
      const e = g * g * (1.6 - 0.6 * g);
      return free(add(add(p, mul(spin(v, w), keep)), [drift[0] * e + 0.16 * sw, -(y - 0.02) * e, drift[2] * e + 0.1 * sw]));
    };
  }

  /* Birch: white bark, weeping twigs, leaves that come away now and then. */
  NEW["forest-birch"] = {
    landmark() {
      const F = new Fig(5),
        H = 3.1,
        trunks = [
          F.trunk(
            spline([
              [0, 0, 0],
              [0.08, 0.7, 0.03],
              [-0.02, 1.5, -0.05],
              [0.1, 2.4, 0.02],
              [0.18, H, 0.04],
            ]),
            (t) => 0.115 * (1.05 - 0.95 * t + 0.5 * exp(-16 * t)),
            6,
            { flex: 0.06 },
          ),
          F.trunk(
            spline([
              [-0.12, 0, 0.06],
              [-0.3, 0.6, 0.14],
              [-0.44, 1.25, 0.1],
              [-0.5, 1.9, 0.2],
              [-0.62, 2.45, 0.22],
            ]),
            (t) => 0.08 * (1.05 - 0.95 * t + 0.5 * exp(-16 * t)),
            5,
            { flex: 0.07 },
          ),
        ];
      let leafN = 0;
      trunks.forEach((T, z) => {
        roots(F, T, 5, 0.5, { ribs: 3, h: 0.1, seed: z });
        F.on(T.b, () => {
          for (let i = 0; i < 30 - 8 * z; i++) {
            const t0 = 0.03 + 0.82 * frac(i * 0.618),
              a = i * GOLD,
              w = 0.5 + 0.5 * frac(i * 0.37),
              [u, v] = T.F(t0),
              r = T.r(t0) * 1.01,
              at = (s, k = 1, dy = 0) => add(combo(T.f(t0), u, k * r * cos(a + w * s), v, k * r * sin(a + w * s)), [0, dy, 0]);
            F.strand((s) => at(s, 1, 0.006 * sin(PI * s)));
            if (i % 3 === 0) F.strand((s) => at(s, 1, 0.022 + 0.004 * sin(7 * s)));
            if (i % 7 === 2) for (const e of [0, 0.05]) F.strand((s) => at(1 + 0.5 * s, 1 + 1.1 * s * s, e + 0.045 * sin(PI * s)));
          }
        });
        const n = z ? 7 : 10;
        for (let i = 0; i < n; i++) {
          const q = i / (n - 1),
            l = mix(1.0, 0.42, q) * (z ? 0.8 : 1),
            a = F.limb(T, mix(0.36, 0.97, q), { roll: i * GOLD + 2 * z, angle: mix(0.95, 0.4, q), length: l, lift: 0.5, w: 0.46, ribs: 3, flex: 0.08 });
          for (let k = 0; k < 4; k++) {
            const b = F.limb(a, 0.42 + 0.19 * k, {
              roll: k * PI + 0.6,
              angle: 0.8,
              length: 0.36 + 0.16 * F.r(),
              lift: -1.5,
              w: 0.4,
              ribs: 1,
              flex: 0.24,
              hang: 0.35,
              wig: 0.04,
            });
            for (let j = 0; j < 4; j++) {
              const u = 0.3 + 0.22 * j,
                d = norm(add(mul(tangent(b.f, u), 0.5), add(polar(j * PI + k, 0.55), [0, -0.6, 0]))),
                first = F.S.length;
              F.leaf(b.f(u), d, 0.115, 0.04, { parent: b.b, shape: (t) => (t < 0.34 ? (t / 0.34) ** 0.8 : ((1 - t) / 0.66) ** 0.85), flex: 0.6, teeth: 0 });
              leafN++;
              if (leafN % 13 === 0) {
                const fx = falling(F, b, u, 46, leafN * 0.0618, "leaf");
                for (let s = first; s < F.S.length; s++) F.fx[s] = fx;
              }
            }
          }
        }
      });
      return F.build();
    },
  };

  /* Ginkgo: fans on spur shoots, and the fall the plant is named for. */
  function fan(F, p, d, l, parent, fx) {
    const e = norm(d),
      s = side(e),
      n = cross(s, e),
      q = add(p, mul(e, l * 0.62)),
      b = F.joint(p, e, l * 1.4, 0.5, { parent, hinge: 0.3, beat: 0.8 });
    F.on(b, () => {
      F.strand((t) => add(lerp(p, q, t), mul(n, -0.05 * l * sin(PI * t))), fx);
      const rim = (v) => {
        const a = v * 1.25,
          r = l * (0.72 + 0.03 * cos(9 * v)) * (1 - 0.22 * exp(-70 * v * v));
        return combo(q, e, r * cos(a), s, r * sin(a), n, 0.11 * l * cos(3 * v));
      };
      F.strand((t) => (t < 0.16 ? lerp(q, rim(-1), t / 0.16) : t > 0.84 ? lerp(rim(1), q, (t - 0.84) / 0.16) : rim(-1 + (2 * (t - 0.16)) / 0.68)), fx);
      const pts = [];
      for (let i = 1; i < 7; i++) pts.push(q, rim(-1 + i / 3.5));
      F.sharp([...pts, q], fx);
    });
  }
  NEW["grove-ginkgo-fall"] = {
    landmark() {
      const F = new Fig(9),
        T = F.trunk(
          spline([
            [0, 0, 0],
            [-0.06, 0.7, 0.04],
            [0.04, 1.5, -0.03],
            [0.0, 2.2, 0.04],
            [0.08, 2.8, 0],
          ]),
          (t) => 0.125 * (1.05 - 0.93 * t + 0.5 * exp(-14 * t)),
          8,
          { flex: 0.05, twist: 0.7 },
        );
      roots(F, T, 6, 0.62, { ribs: 4, h: 0.13 });
      let k0 = 0;
      for (let i = 0; i < 12; i++) {
        const q = i / 11,
          l = mix(1.05, 0.34, q ** 1.3),
          a = F.limb(T, mix(0.32, 0.98, q), { roll: i * GOLD, angle: mix(1.1, 0.4, q), length: l, lift: 0.5, w: 0.46, ribs: 3, flex: 0.075 });
        const tuft = (P, u, roll, n) => {
          const p = P.f(u),
            [U, V, W] = P.F(u);
          for (let j = 0; j < n; j++) {
            const b = roll + (j * TAU) / n,
              d = add(combo([0, 0, 0], W, 0.35, combo([0, 0, 0], U, cos(b), V, sin(b)), 0.9), [0, 0.25, 0]);
            k0++;
            fan(F, p, d, 0.135, P.b, k0 % 9 === 0 ? falling(F, P, u, 52, k0 * 0.0382, "fan") : undefined);
          }
        };
        for (let k = 0; k < 3; k++) {
          tuft(a, 0.48 + 0.2 * k, k * 2, 3);
          if (l > 0.5 && k < 2) {
            const b = F.limb(a, 0.42 + 0.22 * k, { roll: k * PI + 1.2, angle: 0.75, length: l * 0.42, lift: 0.35, w: 0.6, ribs: 2, flex: 0.11 });
            tuft(b, 0.55, 1, 2);
            tuft(b, 0.98, 0, 3);
          }
        }
        tuft(a, 0.99, 0, 4);
      }
      F.on(-1, () => {
        for (let i = 0; i < 16; i++) {
          const a = i * GOLD,
            r = 0.55 + 0.85 * sqrt(i / 16),
            p = polar(a, r, 0.012),
            b = i * 2.1,
            at = (v) => add(p, polar(b + v * 1.2, 0.09 * (1 - 0.22 * exp(-70 * v * v)), 0.012 * cos(4 * v)));
          F.strand((t) => (t < 0.16 ? lerp(p, at(-1), t / 0.16) : t > 0.84 ? lerp(at(1), p, (t - 0.84) / 0.16) : at(-1 + (2 * (t - 0.16)) / 0.68)));
          F.line(p, add(p, polar(b + PI, 0.08)));
        }
      });
      return F.build();
    },
  };

  /* Cedar of Lebanon: level plates of foliage that ride the wind like boats at anchor. */
  NEW["grove-lebanon-terraces"] = {
    landmark() {
      const F = new Fig(21),
        T = F.trunk(
          spline([
            [0, 0, 0],
            [-0.1, 0.5, 0.03],
            [-0.12, 1.1, 0.08],
            [0.05, 1.75, 0.02],
            [0.18, 2.3, -0.04],
            [0.22, 2.75, 0],
          ]),
          (t) => 0.16 * (1.05 - 0.92 * t + 0.55 * exp(-12 * t)),
          9,
          { flex: 0.035, twist: 1.1, shape: (a, t) => 1 + 0.1 * cos(4 * a) * (1 - t) },
        );
      roots(F, T, 7, 0.85, { ribs: 4, h: 0.17 });
      const tiers = [
        [0.33, 0.3, 1.35],
        [0.43, 3.3, 1.5],
        [0.55, 5.2, 1.15],
        [0.63, 1.7, 1.2],
        [0.74, 3.9, 1.0],
        [0.84, 0.5, 0.85],
        [0.93, 2.7, 0.62],
        [0.985, 5.4, 0.45],
      ];
      tiers.forEach(([u, roll, l], i) => {
        const a = F.limb(T, u, { roll, angle: 1.25, length: l, lift: 0.18, w: 0.48, ribs: 4, flex: 0.055, wig: 0.045 }),
          flat0 = (d) => norm([d[0], d[1] * 0.15 + 0.05, d[2]]),
          n = 7;
        for (let k = 0; k < n; k++) {
          const v = 0.3 + (0.66 * k) / (n - 1),
            p = a.f(v),
            D = flat0(tangent(a.f, v)),
            s = k % 2 ? 1 : -1,
            dir = flat0(add(mul(D, 0.62), mul(cross(D, UP), s * 0.85))),
            m = l * (0.46 - 0.3 * (k / n) ** 1.5),
            f = quad(p, add(p, add(mul(dir, m * 0.5), [0, 0.05, 0])), add(p, add(mul(dir, m), [0, 0.035, 0]))),
            b = F.joint(p, dir, m, 0.07, { parent: a.b });
          F.on(b, () => {
            F.strand(f);
            for (let j = 0; j < 7; j++) {
              const w = 0.16 + (0.8 * j) / 6,
                c = f(w),
                z = j % 2 ? 1 : -1,
                e = flat0(add(mul(dir, 0.75), mul(cross(dir, UP), z * 0.8))),
                h = m * 0.44 * (1 - 0.55 * w),
                tip = add(c, add(mul(e, h), [0, 0.03, 0])),
                g = quad(c, add(c, add(mul(e, h * 0.5), [0, 0.035, 0])), tip);
              F.strand(g);
              const pts = [];
              for (let x = 0; x < 13; x++) {
                const y = 0.08 + (0.92 * x) / 12,
                  o = g(y),
                  r = x * 2.1;
                pts.push(o, add(o, add(mul(e, 0.028), polar(r, 0.03, 0.042 + 0.01 * sin(r)))), o);
              }
              F.sharp(pts);
            }
            if (k % 3 === 1) {
              const o = add(f(0.42), [0, 0.02, 0]);
              for (let j = 0; j < 3; j++) F.strand((t) => add(o, polar((j * TAU) / 3 + 2.2 * t, 0.03 * sin(PI * (0.08 + 0.88 * t)) ** 0.5, 0.1 * t)));
              for (const h of [0.03, 0.055, 0.08]) F.loop(add(o, [0, h, 0]), [1, 0, 0], [0, 0, 1], 0.028);
            }
          });
        }
      });
      F.stones([
        [0.9, 0.6, 0.09],
        [-0.95, 0.35, 0.07],
      ]);
      F.motes(16, [1.5, 0.3, 2.7], { rise: 1, r: 1 });
      return F.build();
    },
  };

  /* Moss curtain: long strands that carry a slow wave, with dew sliding down them. */
  NEW["grove-moss-curtain"] = {
    landmark() {
      const F = new Fig(17),
        T = F.trunk(
          spline([
            [0, 0, 0],
            [0.07, 0.7, 0],
            [0.02, 1.4, 0.05],
            [-0.08, 2.1, 0.02],
            [-0.04, 2.75, 0],
          ]),
          (t) => 0.13 * (1.05 - 0.9 * t + 0.6 * exp(-12 * t)),
          8,
          { flex: 0.04, twist: 0.6 },
        );
      roots(F, T, 6, 0.75, { ribs: 4, h: 0.15 });
      let n = 0;
      for (let i = 0; i < 9; i++) {
        const q = i / 8,
          l = mix(1.3, 0.5, q ** 1.2),
          a = F.limb(T, mix(0.42, 0.97, q), { roll: i * GOLD + 0.5, angle: mix(1.25, 0.6, q), length: l, lift: 0.28, w: 0.5, ribs: 3, flex: 0.05, wig: 0.06 });
        for (let k = 0; k < 3; k++) {
          const b = F.limb(a, 0.35 + 0.22 * k, { roll: k * PI + PI / 2, angle: 0.85, length: l * 0.4, lift: 0.3, w: 0.55, ribs: 1, flex: 0.09 });
          F.on(b.b, () => {
            for (let m = 0; m < 2; m++) F.needles(b.f, 0.075, { F: b.F, lean: 1.0, turns: 4, phase: m * PI, from: 0.3 });
          });
        }
        F.on(a.b, () => {
          for (let m = 0; m < 2; m++) F.needles(a.f, 0.08, { F: a.F, lean: 1.0, turns: 3, phase: m * PI, from: 0.72 });
        });
        for (let k = 0; k < 7; k++) {
          const u = 0.26 + (0.72 * k) / 6,
            p = a.f(u),
            z = 0.32 + 0.62 * abs(sin(2.1 * k + i)),
            long = min(z * (1.15 - 0.4 * q), p[1] - 0.12),
            h = F.r() * TAU,
            wave = (y, t) => {
              const c = max(0, y / long),
                A = 0.065 * c ** 1.15 * long ** 0.5,
                x = 0.9 * t - 3.1 * c * long + 0.5 * k + i;
              return [A * sin(x) * (0.5 + 0.6 * gust(t - c)), 0, A * 0.75 * cos(0.83 * x + h)];
            };
          F.on(F.joint(p, [0, -1, 0], long, 0, { parent: a.b, hang: 1 }), () => {
            for (let j = 0; j < 3; j++) {
              const lj = long * [1, 0.74, 0.52][j],
                o = polar(j * 2.1 + h, 0.018);
              F.strand(
                (t) => add(p, [o[0] * sin(PI * t) + 0.014 * sin(17 * t + j * 2 + h), -lj * t, o[2] * sin(PI * t) + 0.014 * cos(15 * t + h + j)]),
                (v, t) => shifted(v, wave(p[1] - v[1], t)),
              );
            }
            n++;
            if (n % 3 === 0)
              F.dot(p, 1.25, (v, t, _, o) => {
                const c = cycle(t, 8 + ((3 * F.S.length) % 3) + k * 0.7, h, 6.5),
                  y = long * c.q ** 1.5;
                o[3] = c.on ? smooth(0, 0.1, c.q) * (1 - smooth(0.97, 1, c.q)) : 0;
                o[4] = 0.75 * o[3] * (0.6 + 0.4 * sin(3 * t + h));
                return shifted(sub(p, [0, y, 0]), wave(y, t));
              });
          });
        }
      }
      return F.build();
    },
  };

  /* Redwood: fluted, buttressed trunk with reiterated tops, standing in drifting fog. */
  NEW.redwood = {
    landmark() {
      const F = new Fig(3),
        H = 3.7,
        T = F.trunk(
          spline([
            [0, 0, 0],
            [0.02, 0.9, 0.02],
            [-0.03, 1.9, 0],
            [0.03, 2.9, -0.02],
            [0, H, 0],
          ]),
          (t) => 0.21 * (1.06 - 0.95 * t ** 0.9) + 0.17 * exp(-11 * t),
          18,
          { flex: 0.016, twist: 0.35, shape: (a, t) => 1 + (0.1 + 0.3 * exp(-9 * t)) * abs(cos(3.5 * a + 0.4)) - 0.08 },
        );
      roots(F, T, 9, 0.62, { ribs: 4, h: 0.2, w: 0.3 });
      F.on(T.b, () => {
        for (const [t0, a0] of [[0.05, 1.2]])
          for (let m = 0; m < 3; m++)
            F.strand((s) => {
              const h = (0.13 - 0.025 * m) * s,
                a = a0 + (0.34 - 0.07 * m) * sin(PI * s) ** 0.6 * (s < 0.5 ? -1 : 1),
                y = 0.1 * sin(PI * s) ** 0.7 * (1 - 0.22 * m),
                [u, v] = T.F(y),
                r = T.r(y) * 1.12;
              return combo(T.f(y), u, r * cos(a), v, r * sin(a));
            });
      });
      const spray = (P, u, roll, l, angle = 0.8) => {
        const s = F.limb(P, u, { roll, angle, length: l, lift: 0.1, ribs: 1, flex: 0.1 }),
          n = s.F(0.5),
          pts = [];
        for (let i = 0; i < 13; i++) {
          const t = 0.06 + (0.92 * i) / 12,
            c = s.f(t),
            z = i % 2 ? 1 : -1,
            w = l * 0.42 * sin(PI * (0.12 + 0.82 * t)) ** 0.7,
            T2 = tangent(s.f, t),
            o = side(T2);
          pts.push(c, add(c, add(mul(o, z * w), mul(T2, w * 0.55))), c);
        }
        F.on(s.b, () => {
          F.sharp(pts);
          F.sharp(
            pts
              .map((q, i) => (i % 3 === 1 ? add(q, mul(sub(pts[i - 1], q), 2 - 1e-9)) : q))
              .map((q, i) => (i % 3 === 1 ? add(q, mul(tangent(s.f, 0.5), l * 0.42 * 0.5)) : q)),
          );
        });
      };
      for (let i = 0; i < 26; i++) {
        const q = i / 25,
          u = mix(0.44, 0.985, q),
          l = mix(0.72, 0.16, q ** 1.1) * (0.85 + 0.25 * sin(5 * i)),
          a = F.limb(T, u, { roll: i * GOLD, angle: mix(1.55, 0.7, q), length: l, lift: mix(-0.28, 0.4, q), w: 0.3, ribs: 2, flex: 0.07, wig: 0.05 }),
          n = q > 0.8 ? 2 : 4;
        for (let k = 0; k < n; k++) spray(a, 0.4 + (0.56 * k) / n, k * PI + (k % 2 ? 0.3 : -0.3), l * (0.5 - 0.06 * k));
        spray(a, 0.97, 0, l * 0.46, 0.12);
        if (i === 3 || i === 6 || i === 10) {
          const f = spline([a.f(0.62), add(a.f(0.62), [0.03, 0.22, 0.01]), add(a.f(0.62), [0.02, 0.62, -0.02])]),
            Q = { f, F: frames(f), r: (t) => 0.028 * (1.05 - t), l: 0.62, b: F.joint(f(0), UP, 0.62, 0.05, { parent: a.b }) };
          F.on(Q.b, () => F.tube(f, Q.r, 3));
          for (let k = 0; k < 7; k++) spray(Q, 0.3 + (0.68 * k) / 6, k * GOLD, 0.2 * (1.1 - 0.1 * k), 1);
        }
      }
      for (let i = 0; i < 6; i++) {
        const a = i * GOLD + 0.5,
          c = polar(a, 0.95 + 0.2 * sin(3 * i), 0);
        for (let k = 0; k < 4; k++) {
          const d = polar(a + (k - 1.5) * 0.9, 0.26, 0.2),
            f = quad(c, add(c, add(mul(d, 0.5), [0, 0.12, 0])), add(c, d));
          F.on(F.joint(c, d, 0.32, 0.2, { parent: -1 }), () => {
            F.strand(f);
            const pts = [];
            for (let j = 0; j < 13; j++) {
              const t = 0.15 + (0.82 * j) / 12,
                q = f(t),
                o = side(d);
              pts.push(q, add(q, mul(o, (j % 2 ? 1 : -1) * 0.06 * sin(PI * t))), q);
            }
            F.sharp(pts);
          });
        }
      }
      F.on(-1, () => {
        for (let i = 0; i < 90; i++) {
          const band = i % 3,
            y0 = [0.75, 1.45, 2.2][band] + 0.13 * (frac(i * 0.618) - 0.5),
            z0 = 1.2 * (2 * frac(i * 0.5698) - 1),
            sp = [0.016, 0.012, 0.02][band];
          F.dot([0, y0, z0], 0.8, (p, t, u, o) => {
            const q = frac(t * sp + i * 0.0907),
              x = mix(-1.7, 1.7, q);
            o[3] = sin(PI * q) ** 0.6;
            o[4] = 0.12 * o[3];
            return free([x, y0 + 0.07 * sin(2.4 * x + 0.35 * t + band), z0 + 0.08 * sin(0.4 * t + i)]);
          });
        }
      });
      return F.build();
    },
  };

  /* Palm: pinnate fronds, each leaflet trailing the rib it grows from. */
  NEW.palm = {
    landmark() {
      const F = new Fig(8),
        T = F.trunk(
          spline([
            [0, 0, 0],
            [-0.12, 0.55, 0.06],
            [-0.08, 1.15, 0.1],
            [0.14, 1.75, 0.08],
            [0.42, 2.3, 0.02],
          ]),
          (t) => 0.085 + 0.1 * exp(-13 * t) + 0.035 * t ** 7,
          7,
          { flex: 0.07 },
        );
      roots(F, T, 9, 0.42, { ribs: 2, h: 0.08, w: 0.35 });
      F.on(T.b, () => {
        for (let i = 1; i < 24; i++) {
          const t = i / 24,
            c = T.f(t),
            [u, v] = T.F(t),
            r = T.r(t) * 1.07;
          F.strand((s) => {
            const a = s * TAU + i * GOLD;
            return add(combo(c, u, r * cos(a), v, r * sin(a)), [0, 0.02 * (s - 0.5) + 0.016 * abs(sin(1.5 * a)), 0]);
          });
        }
      });
      const top = T.f(1);
      for (let j = 0; j < 17; j++) {
        const q = j / 16,
          a = j * GOLD,
          l = mix(1.05, 1.5, sin(PI * min(1, 0.25 + q * 0.7))),
          el = mix(1.35, -0.25, q ** 0.8),
          d = norm([cos(a) * cos(el), sin(el), sin(a) * cos(el)]),
          droop = mix(0.35, 1.0, sin(PI * (0.2 + 0.6 * q))),
          f = (t) => add(top, add(mul(d, l * t * (1 - 0.12 * t)), [0, -droop * l * t * t * 0.72, 0])),
          b = F.joint(top, d, l, 0.2, { parent: T.b, hinge: 0.15, beat: 0.8 }),
          n = 15;
        F.on(b, () => {
          F.strand(f);
          F.strand((t) => add(f(t * 0.5), [0, -0.03 * (1 - t), 0]));
        });
        for (const z of [-1, 1])
          for (let k = 0; k < n; k++) {
            const t = 0.16 + (0.82 * k) / n,
              p = f(t),
              T2 = tangent(f, t),
              o = mul(side(T2), z),
              up = norm(cross(mul(o, z), T2)),
              w = l * 0.34 * sin(PI * (0.1 + 0.84 * t)) ** 0.75,
              e = norm(add(add(mul(o, 0.85), mul(T2, 0.55 + 0.5 * t)), mul(up, 0.28))),
              g = (s) => add(p, add(mul(e, w * s), [0, -0.42 * w * s * s, 0]));
            F.on(b, () =>
              F.strand(
                (s) => {
                  const y = s < 0.5 ? 2 * s : 2 - 2 * s;
                  return add(g(y), mul(T2, (s < 0.5 ? 1 : -1) * 0.017 * sin(PI * y ** 0.7)));
                },
                (v, tm, s) => {
                  const y = s < 0.5 ? 2 * s : 2 - 2 * s,
                    m = w * y * y * 0.16 * (0.4 + gust(tm - t * 0.6));
                  return shifted(v, [0, m * sin(2.3 * tm - 3.2 * t + j), 0]);
                },
              ),
            );
          }
      }
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6 + 0.4,
          c = add(top, polar(a, 0.13, -0.15 - 0.03 * (i % 2))),
          b = F.joint(add(top, polar(a, 0.05, -0.02)), [0, -1, 0], 0.16, 0.12, { parent: T.b, hang: 0.6, hinge: 0.5 });
        F.on(b, () => {
          F.line(add(top, polar(a, 0.05, -0.02)), add(c, [0, 0.06, 0]));
          for (let j = 0; j < 3; j++) F.strand((t) => add(c, spin([0.062 * cos(t * TAU), 0.076 * sin(t * TAU), 0], [0, (j * PI) / 3, 0])));
          F.loop(c, [1, 0, 0], [0, 0, 1], 0.062);
        });
      }
      F.motes(24, [1.5, 0.4, 2.3], { r: 1.2 });
      return F.build();
    },
  };

  /* Bamboo: a grove of culms that bow together as each gust crosses it. */
  NEW.bamboo = {
    landmark() {
      const F = new Fig(14);
      let k0 = 0;
      for (let j = 0; j < 11; j++) {
        const a = j * GOLD,
          r0 = 0.1 + 0.13 * sqrt(j),
          p = polar(a, r0),
          h = 2.0 + 1.15 * frac(j * 0.618 + 0.5),
          lean = 0.16 + 0.3 * frac(j * 0.41),
          f = (t) => add(p, [cos(a) * lean * h * 0.55 * t ** 2.2, h * t - 0.13 * h * lean * 2 * t ** 4, sin(a) * lean * h * 0.55 * t ** 2.2]),
          w = 0.02 + 0.02 * frac(j * 0.37),
          nodes = 11,
          T = F.trunk(f, (t) => w * (1.05 - 0.75 * t), 3, { flex: 0.17 });
        F.on(T.b, () => {
          for (let k = 1; k <= nodes; k++) {
            const t = (k / (nodes + 0.6)) ** 0.92,
              r = T.r(t) * 1.3;
            F.ring(f, t, r, T.F);
          }
        });
        for (let k = 5; k <= nodes; k++) {
          const t = (k / (nodes + 0.6)) ** 0.92,
            n = k % 2 ? 1 : 2;
          for (let m = 0; m < n; m++) {
            const b = F.limb(T, t, { roll: k * PI + m * 1.1 + j, angle: 0.75, length: 0.42 * (1.25 - 0.7 * t), lift: -0.15, w: 0.4, ribs: 1, flex: 0.16 });
            for (let i = 0; i < 5; i++) {
              const u = 0.45 + 0.135 * i,
                z = i % 2 ? 1 : -1,
                T2 = tangent(b.f, u),
                d = norm(add(add(mul(T2, 0.9), mul(side(T2), z * (i === 4 ? 0.1 : 0.7))), [0, -0.35, 0])),
                first = F.S.length;
              F.leaf(b.f(u), d, 0.2, 0.017, { parent: b.b, curl: -0.22, shape: (s) => sin(PI * s ** 0.6), flex: 0.55, rib: false });
              k0++;
              if (k0 % 61 === 0) {
                const fx = falling(F, b, u, 40, (k0 / 61) * 0.17, "leaf");
                for (let s = first; s < F.S.length; s++) F.fx[s] = fx;
              }
            }
          }
        }
      }
      for (let i = 0; i < 5; i++) {
        const a = i * 2.1 + 1,
          p = polar(a, 0.62 + 0.1 * sin(3 * i)),
          h = 0.16 + 0.12 * frac(i * 0.6);
        F.on(-1, () => {
          for (let k = 0; k < 5; k++) F.strand((t) => add(p, polar((k * TAU) / 5 + 1.1 * t, 0.042 * (1 - t) ** 0.7, h * t)));
          for (const y of [0.3, 0.6]) F.loop(add(p, [0, h * y, 0]), [1, 0, 0], [0, 0, 1], 0.042 * (1 - y) ** 0.7);
        });
      }
      F.stones([
        [0.75, 0.3, 0.07],
        [-0.65, 0.55, 0.09],
        [0.2, -0.8, 0.06],
      ]);
      return F.build();
    },
  };

  /* Fern: fronds with tapered leaflets, and fiddleheads that slowly unroll. */
  NEW.fern = {
    landmark() {
      const F = new Fig(19);
      F.on(-1, () => {
        for (let i = 0; i < 9; i++) F.strand((t) => polar((i * TAU) / 9 + 1.1 * t, 0.13 - 0.05 * t + 0.03 * exp(-9 * t), 0.3 * t));
        for (const y of [0.09, 0.2]) F.loop([0, y, 0], [1, 0, 0], [0, 0, 1], 0.13 - (0.05 * y) / 0.3);
      });
      for (let j = 0; j < 11; j++) {
        const a = j * GOLD,
          inner = j < 4,
          l = inner ? 1.75 : 1.5 + 0.15 * sin(3 * j),
          el = inner ? 1.28 : 0.98 - 0.03 * j,
          p = polar(a, 0.07, 0.27),
          f = (t) => {
            const th = el - (inner ? 1.35 : 1.75) * t ** 1.6;
            const n = 10;
            let x = 0,
              y = 0;
            for (let i = 0; i < n; i++) {
              const s = ((i + 0.5) / n) * t,
                w = el - (inner ? 1.25 : 1.7) * s ** 1.6;
              x += (cos(w) * t) / n;
              y += (sin(w) * t) / n;
            }
            return add(p, polar(a, l * x, l * y));
          },
          b = F.joint(p, polar(a, cos(el), sin(el)), l, 0.17, { parent: -1, hinge: 0.1 });
        F.on(b, () => {
          F.strand(f);
          F.strand((t) => add(f(0.35 * t), polar(a, -0.018 * (1 - t), 0)));
          const n = 17;
          for (const z of [-1, 1])
            for (let k = 0; k < n; k++) {
              const t = 0.15 + (0.83 * k) / n,
                c = f(t),
                T2 = tangent(f, t),
                o = mul(side(T2), z),
                w = l * 0.27 * sin(PI * (0.07 + 0.9 * t) ** 0.85) ** 0.85 * (1 - 0.35 * t),
                e = norm(add(o, mul(T2, 0.38 + 0.4 * t))),
                n2 = norm(cross(mul(o, z), T2)),
                g = (s) => add(c, add(mul(e, w * s), mul(n2, -0.13 * w * s * s))),
                pts = [];
              for (let i = 0; i < 13; i++) {
                const s = (i + 0.6) / 13,
                  q = g(s),
                  m = w * 0.19 * (1 - s) ** 0.7 + 0.004,
                  y = i % 2 ? 1 : -1;
                pts.push(q, add(q, add(mul(T2, y * m), mul(e, m * 0.5))), q);
              }
              const fx = (v, tm) => {
                const d = len(sub(v, c)) / (w || 1);
                return shifted(v, mul(n2, 0.05 * w * d * d * sin(2 * tm - 4 * t + j) * (0.4 + gust(tm)) * 2));
              };
              F.sharp(pts, fx);
              if (k < 13) F.strand((s) => g(min(1, s)), fx);
            }
        });
      }
      for (let j = 0; j < 3; j++) {
        const a = 0.9 + j * 2.1,
          h = 0.62 + 0.22 * j,
          p = polar(a, 0.08, 0.27),
          base = quad(p, add(p, polar(a, 0.05, h * 0.55)), add(p, polar(a, 0.13, h))),
          R = 0.15 + 0.03 * j;
        F.on(F.joint(p, UP, h, 0.1, { parent: -1 }), () => {
          for (const z of [-1, 0, 1]) F.strand((t) => add(base(t), polar(a + PI / 2, 0.014 * z)));
          const coil = (s, open, z) => {
            const turns = mix(1.75, 0.62, open),
              th = PI * 0.5 - s * turns * TAU,
              n = 14;
            let x = 0,
              y = 0;
            for (let i = 0; i < n; i++) {
              const q = ((i + 0.5) / n) * s,
                w = PI * 0.46 - turns * TAU * q ** 1.0 * (0.55 + 0.45 * q);
              x += (cos(w) * s) / n;
              y += (sin(w) * s) / n;
            }
            const k = R * TAU * 1.35 * (1 - 0.28 * (1 - open));
            return add(add(base(1), polar(a, k * x, k * y)), polar(a + PI / 2, 0.014 * z * (1 - s)));
          };
          const open = (t) => 0.5 - 0.5 * cos(0.19 * t + j * 2.1);
          for (const z of [-1, 0, 1])
            F.strand(
              (s) => coil(s, 0, z),
              (v, t, s) => coil(s, open(t), z),
            );
          for (const z of [-1, 1])
            F.sharp(
              Array.from({ length: 39 }, () => base(1)),
              (v, t, s) => {
                const i = Math.round(s * 39),
                  m = min(12, floor(i / 3)),
                  q = 0.12 + (0.85 * m) / 12,
                  o = open(t),
                  c = coil(q, o, 0);
                if (i % 3 !== 1) return c;
                const c2 = coil(min(1, q + 0.02), o, 0),
                  T2 = norm(sub(c2, c)),
                  l = (0.03 + 0.1 * o) * (1 - 0.7 * q);
                return add(c, add(polar(a + PI / 2, z * l), mul(T2, l * 0.5)));
              },
            );
        });
      }
      return F.build();
    },
  };

  /* Horsetail: jointed stems with whorls of fine branches, and cones that let spores go. */
  NEW.horsetail = {
    landmark() {
      const F = new Fig(23),
        stems = [
          [0, 0, 2.5, 0.05],
          [0.42, 0.5, 1.95, 0.12],
          [0.45, 2.7, 1.6, 0.14],
          [0.4, 4.5, 2.1, 0.1],
          [0.62, 1.6, 1.25, 0.16],
          [0.62, 3.6, 1.0, 0.15],
        ];
      stems.forEach(([d, a, h, lean], j) => {
        const p = polar(a, d),
          f = (t) => add(p, polar(a, lean * h * t * t, h * t)),
          w = 0.038 * (h / 2.2),
          n = Math.round(5 + h * 2),
          cone = j % 2 === 0 || h > 1.9,
          T = F.trunk(f, (t) => w * (1.1 - 0.6 * t), 6, { flex: 0.085 });
        for (let k = 1; k <= n; k++) {
          const t = k / (n + 0.7),
            c = f(t),
            r = T.r(t);
          F.on(T.b, () => {
            F.ring(f, t, r * 1.18, T.F);
            F.strand((s) => {
              const b = s * TAU,
                z = frac(s * 8);
              return add(c, polar(b, r * 1.25, 0.045 * (1 - abs(2 * z - 1))));
            });
          });
          const m = 9,
            l = h * 0.19 * sin(PI * (0.16 + 0.72 * t)) ** 0.8 * (cone ? 1 : 1.15);
          if (k > 1) {
            const b = F.joint(c, UP, l, 0.1, { parent: T.b, hinge: 0.2 });
            F.on(b, () => {
              for (let i = 0; i < m; i++) {
                const q = (i * TAU) / m + k * 0.29;
                F.strand(quad(add(c, polar(q, r)), add(c, polar(q, l * 0.62, l * 0.06)), add(c, polar(q, l * 0.86, l * 0.62))), (v, tm) => {
                  const g = hypot(v[0] - c[0], v[2] - c[2]) / l;
                  return shifted(v, [0, 0.045 * l * g * g * sin(2.1 * tm - 3 * t + q) * (0.4 + gust(tm)) * 2, 0]);
                });
              }
            });
          }
        }
        if (cone) {
          const c = f(1),
            H = (0.26 * h) / 2,
            R = (0.062 * h) / 2 + 0.012;
          F.on(T.b, () => {
            const g = (b, t) => add(c, polar(b, R * sin(PI * (0.1 + 0.84 * t)) ** 0.55, H * t));
            for (const z of [1, -1]) for (let i = 0; i < 5; i++) F.strand((t) => g(z * 1.9 * t + (i * TAU) / 5, t));
            for (const t of [0.12, 0.3, 0.5, 0.7, 0.88]) F.strand((s) => g(s * TAU, t));
            for (let i = 0; i < 9; i++) {
              const b = i * GOLD,
                s0 = g(b, 0.2 + 0.07 * i);
              F.dot(s0, 0.85, (v, t, _, o) => {
                const c2 = cycle(t, 10, j * 0.23 + i * 0.012, 7);
                o[3] = c2.on ? sin(PI * min(1, c2.q * 1.05)) ** 0.45 : 0;
                o[4] = 0.5 * o[3] * (1 - c2.q);
                const q = c2.q;
                return shifted(v, [
                  cos(b) * 0.28 * q ** 0.6 + 0.45 * q * q + 0.05 * sin(2.6 * c2.s + i),
                  0.1 * sin(PI * q) - 0.5 * q * q + 0.04 * sin(3.1 * c2.s + 2 * i),
                  sin(b) * 0.28 * q ** 0.6 + 0.2 * q * q,
                ]);
              });
            }
          });
        }
      });
      return F.build();
    },
  };
})();

(() => {
  const {
      L,
      TAU,
      GOLD,
      add,
      sub,
      mul,
      dot,
      cross,
      len,
      norm,
      lerp,
      clamp,
      mix,
      smooth,
      polar,
      UP,
      sum,
      frac,
      combo,
      spin,
      quad,
      spline,
      tangent,
      side,
      frames,
      gust,
      heading,
      Fig,
      free,
      shifted,
      cycle,
    } = R,
    { sin, cos, PI, exp, sqrt, hypot, abs, min, max, atan2, floor, acos } = Math;
  const X = [1, 0, 0],
    Z = [0, 0, 1];
  // A petal or leaf surface: at(t, v), drawn as its outline and any inner veins.
  const sheet = (F, at, inner = [0], fx) => {
    F.strand((s) => (s < 0.5 ? at(2 * s, 1) : at(2 - 2 * s, -1)), fx);
    for (const v of inner) F.strand((t) => at(t, v), fx);
  };
  // Deeply cut leaf, as on thistles and dandelions.
  function cutLeaf(F, p, a, l, h, w, { lobes = 6, parent = -1, droop = 0.4, back = -0.12, flex = 0.18 } = {}) {
    const dir = polar(a, l, h),
      o = polar(a + PI / 2),
      rib = (t) => add(p, [dir[0] * t, h * t * (2.2 - 1.2 * t) - droop * l * t * t * 0.5, dir[2] * t]);
    F.on(F.joint(p, dir, hypot(l, h), flex, { parent }), () => {
      F.strand(rib);
      for (const z of [-1, 1]) {
        const pts = [rib(0.02)];
        for (let i = 0; i < lobes; i++) {
          const t = 0.12 + (0.8 * i) / lobes,
            k = w * sin(PI * (0.12 + 0.8 * t) ** 1.1) ** 0.8,
            q = rib(t),
            e = rib(min(1, t + 0.5 / lobes));
          pts.push(add(q, mul(o, z * k * 0.24)), add(add(rib(clamp(t + back)), mul(o, z * k)), [0, 0.16 * k, 0]), add(e, mul(o, z * k * 0.3)));
        }
        pts.push(rib(1));
        F.poly(pts);
        F.sharp(pts.flatMap((q, i) => (i % 3 === 2 ? [rib(0.12 + (0.8 * floor(i / 3)) / lobes), q, rib(0.12 + (0.8 * floor(i / 3)) / lobes)] : [])));
      }
    });
  }

  /* Dandelion. A seed tilts, lifts, turns upright under its parachute and is carried off. */
  NEW.dandelion = {
    landmark() {
      const F = new Fig(4),
        T = F.trunk(
          spline([
            [0, 0, 0],
            [-0.05, 0.6, 0.03],
            [0.02, 1.3, 0.06],
            [0.16, 2.05, 0],
          ]),
          (t) => 0.042 * (1.05 - 0.4 * t),
          5,
          { flex: 0.13 },
        );
      for (let i = 0; i < 11; i++) cutLeaf(F, polar(i * GOLD, 0.04, 0.01), i * GOLD, 0.78 + 0.25 * sin(3 * i) ** 2, 0.16 + 0.1 * (i % 3), 0.17, { lobes: 6 });
      const head = T.f(1),
        N = 64,
        gap = 1.7,
        period = N * gap,
        R0 = 0.1;
      F.on(T.b, () => {
        for (let i = 0; i < 9; i++) {
          const a = (i * TAU) / 9;
          F.strand((t) => add(head, polar(a, 0.035 + 0.07 * sin(PI * t * 0.75), -0.05 - 0.2 * t ** 1.4)));
        }
        for (let i = 0; i < 4; i++) F.loop(add(head, [0, R0 * cos(0.5 + 0.7 * i), 0]), X, Z, R0 * sin(0.5 + 0.7 * i));
      });
      for (let i = 0; i < N; i++) {
        const y = 1 - ((2 * (i + 0.5)) / N) * 0.93,
          ph = i * GOLD,
          r = sqrt(1 - y * y),
          e = [r * cos(ph), y, r * sin(ph)],
          root = add(head, mul(e, R0)),
          l = 0.43 + 0.03 * sin(i * 7),
          hub = add(root, mul(e, l)),
          [u, v] = [side(e), cross(side(e), e)],
          when = ((i * 23) % N) / N,
          h = F.r() * TAU,
          k1 = 0.8 + 0.5 * F.r(),
          k2 = F.r() - 0.5,
          upright = mul(norm(cross(e, UP)), acos(clamp(e[1], -1, 1))),
          b = T.b;
        const fx = (q, t) => {
          const w = frac(t / period - when) * period,
            B = F.bones[b],
            base = F.move(B, hub),
            foot = F.move(B, root),
            d = sub(q, hub),
            fly = 10.5;
          if (w > fly) {
            // growing back: the stalk extends, then the parachute opens
            const g = smooth(0, 3.2, w - fly - 1.5),
              open = smooth(2.2, 5.5, w - fly - 1.5),
              along = dot(d, e),
              out = sub(d, mul(e, along));
            if (g >= 1 && open >= 1) return free(add(add(base, spin(d, mul(B.A, 1))), mul(cross(e, UP), 0.012 * sin(2.2 * t + h))));
            const c = lerp(foot, base, g),
              s = min(1, g * 1.2);
            return free(add(c, add(mul(e, along * s), mul(out, open))));
          }
          const s = w,
            q1 = s / fly,
            t0 = t - w,
            H = heading(t0) + 0.35 * k2,
            lift = smooth(0.5, 2.6, s),
            go = max(0, s - 0.7),
            dist = 0.05 * go + 0.052 * k1 * go ** 1.72,
            wd = polar(H),
            swing = (0.5 * exp(-0.22 * s) + 0.13) * smooth(0.3, 1.4, s);
          const c = add(
            base,
            sum(
              mul(wd, dist),
              [0, 0.16 * smooth(0.4, 3, s) + 0.055 * go * k1 + 0.07 * sin(1.15 * s + h) * lift - 0.012 * go * go * (k2 + 0.2), 0],
              mul(polar(H + PI / 2), (0.11 * sin(0.95 * s + h) - 0.11 * sin(h) + 0.1 * k2 * go) * lift),
            ),
          );
          const W = add(add(mul(upright, smooth(0.9, 3.4, s)), mul(polar(H + PI / 2), -0.42 * smooth(0, 0.8, s) * (1 - smooth(1, 3, s)))), [
              swing * sin(1.9 * s + h),
              0.45 * s * k2 * 2,
              swing * cos(1.6 * s + 2 * h),
            ]),
            size = 1 - smooth(0.62, 1, q1),
            open = 1 + 0.06 * sin(3 * s + h) * lift;
          return free(add(c, mul(spin(d, W), size * open)));
        };
        F.on(b, () => {
          F.line(root, hub, fx);
          const f = (t) => combo(root, u, 0.014 * sin(PI * t) * cos(9 * t), v, 0.014 * sin(PI * t) * sin(9 * t), e, 0.1 * t);
          F.strand(f, fx);
          const pts = [];
          for (let k = 0; k < 13; k++) {
            const a = (k * TAU) / 13,
              w = 0.15;
            pts.push(hub, combo(hub, u, w * cos(a), v, w * sin(a), e, 0.07 + 0.02 * sin(5 * a)), hub);
          }
          F.sharp(pts, fx);
        });
      }
      return F.build();
    },
  };

  /* Artichoke: overlapping bracts under a thistle crown that ripples. */
  NEW.artichoke = {
    landmark() {
      const F = new Fig(6),
        T = F.trunk(
          spline([
            [0, 0, 0],
            [0.03, 0.5, 0.02],
            [0.05, 1.0, 0],
            [0.08, 1.35, 0],
          ]),
          (t) => 0.085 * (1.1 - 0.2 * t),
          8,
          { flex: 0.05 },
        );
      for (let i = 0; i < 9; i++)
        cutLeaf(F, T.f(0.05 + 0.07 * i), i * GOLD, 1.15 - 0.07 * i, 0.42 - 0.01 * i, 0.3 - 0.014 * i, {
          lobes: 6,
          parent: T.b,
          droop: 0.75,
          back: 0.05,
          flex: 0.13,
        });
      // base is the width of the stalk below; top is where the florets start, from the middle out to r0.
      const globe = (P, c, Rr, H, tiers, n0, base, [top, r0, dip]) =>
        F.on(P, () => {
          for (let m = 0; m < tiers; m++) {
            const n = n0 - m,
              y0 = -0.02 + (0.66 * m) / tiers;
            for (let j = 0; j < n; j++) {
              const a = ((j + 0.5 * (m % 2)) * TAU) / n,
                w = (PI / n) * 1.12,
                at = (t, v) => {
                  const y = y0 + 0.42 * t,
                    body = sin(PI * clamp(0.1 + y * 0.8)) ** 0.8,
                    r = Rr * body + Rr * (0.05 + 0.24 * t ** 3 * (1 - (0.55 * m) / tiers)),
                    z = v * w * sin(PI * (0.16 + 0.84 * t) ** 0.85) ** 0.8;
                  return add(c, polar(a + z, r * (1 - 0.03 * v * v), H * y));
                },
                h = a * 2 + m;
              const fx = (p, t, u) => {
                const k = clamp((p[1] - c[1]) / H - y0) / 0.42,
                  q = 0.018 * Rr * k * k * (1 + sin(0.9 * t - 1.2 * m));
                return shifted(p, polar(a, q));
              };
              sheet(F, at, m < tiers - 1 ? [0] : [], fx);
              F.line(at(1, 0), add(at(1, 0), polar(a, 0.03 * Rr, 0.06 * Rr)), fx);
              if (!m) F.strand(quad(add(c, polar(a, base, -0.04 * Rr)), add(c, polar(a, 0.2 * Rr, -0.05 * Rr)), at(0, 0)));
              if (m === tiers - 1) {
                const rim = at(0.62, 0),
                  reach = hypot(rim[0] - c[0], rim[2] - c[2]),
                  bed = (r) => c[1] + top - dip * (r / r0) ** 2;
                F.strand((s) => {
                  const p = lerp([c[0], 0, c[2]], [rim[0], 0, rim[2]], s);
                  return [p[0], bed(reach * s) + (rim[1] - bed(reach)) * s ** 4, p[2]];
                });
              }
            }
          }
        });
      const c = add(T.f(1), [0, -0.03, 0]);
      globe(T.b, c, 0.62, 1.05, 6, 13, 0.076, [0.96, 0.33, 0.07]);
      const crown = add(c, [0, 0.92, 0]),
        wave = (a, t, k) => add(polar(a, 0.09 * k * sin(1.5 * t - 3 * a)), polar(a + PI / 2, 0.07 * k * sin(1.15 * t - 2 * a + 1)));
      F.on(T.b, () => {
        for (let i = 0; i < 130; i++) {
          const a = i * GOLD,
            r0 = 0.33 * sqrt((i + 0.5) / 130),
            q = r0 / 0.33,
            l = 0.62 - 0.14 * q + 0.05 * sin(5 * i),
            p = add(crown, polar(a, r0, 0.04 - 0.07 * q * q)),
            out = 0.12 + 0.95 * q ** 1.3,
            d = norm(polar(a, out, 1)),
            tip = add(add(p, mul(d, l)), polar(a, 0.08 * q, -0.05 * q)),
            f = quad(p, add(p, add(mul(d, l * 0.55), [0, 0.05, 0])), tip),
            fx = (v, t, u) => {
              const k = clamp(len(sub(v, p)) / l) ** 1.7;
              return shifted(v, add(wave(a, t, k), [0, -0.03 * k * sin(1.5 * t - 3 * a), 0]));
            };
          F.strand(f, fx);
          if (i % 2 === 0)
            F.dot(tip, 1.05, (v, t, _, o) => {
              const w = 0.5 + 0.5 * sin(1.5 * t - 3 * a);
              o[3] = 0.7 + 0.4 * w;
              o[4] = 0.45 * w ** 4;
              return shifted(v, wave(a, t, 1));
            });
          if (i % 11 === 3)
            F.dot(tip, 0.95, (v, t, _, o) => {
              const s = cycle(t, 14, i / 130, 10),
                g = s.q;
              o[3] = s.on ? sin(PI * g) ** 0.5 : 0;
              o[4] = 0.4 * o[3];
              return shifted(v, [cos(a) * 0.3 * g + 0.9 * g * g, 0.55 * g + 0.06 * sin(2 * s.s), sin(a) * 0.3 * g + 0.3 * g * g + 0.06 * cos(1.7 * s.s)]);
            });
        }
      });
      for (const [u, roll, l] of [
        [0.5, 0.6, 0.72],
        [0.68, 3.6, 0.6],
      ]) {
        const b = F.limb(T, u, { roll, angle: 0.85, length: l, lift: 0.75, w: 0.5, ribs: 4, flex: 0.08 }),
          q = b.f(1);
        globe(b.b, add(q, [0, -0.01, 0]), 0.2, 0.36, 4, 9, b.r(1), [0.32, 0.05, 0]);
        F.on(b.b, () => {
          for (let i = 0; i < 14; i++) {
            const a = i * GOLD,
              p = add(q, polar(a, 0.05 * sqrt(i / 14), 0.31));
            F.line(p, add(p, polar(a, 0.06 * sqrt(i / 14), 0.13)));
          }
        });
      }
      return F.build();
    },
  };

  /* Foxglove: bells down one side of the spire, lit from inside in turn. */
  NEW.foxglove = {
    landmark() {
      const F = new Fig(18),
        T = F.trunk(
          spline([
            [0, 0, 0],
            [-0.04, 0.8, 0.02],
            [0.0, 1.6, 0.02],
            [0.08, 2.4, 0],
            [0.16, 3.0, 0],
          ]),
          (t) => 0.055 * (1.12 - t),
          5,
          { flex: 0.1 },
        );
      for (let i = 0; i < 9; i++) {
        const a = i * GOLD,
          l = 0.95 - 0.06 * i,
          p = T.f(0.01 + 0.035 * i),
          at = (t, v) => {
            const w = 0.2 * (1 - 0.05 * i) * sin(PI * t ** 0.8) ** 0.85,
              y = 0.62 * l * t - 0.72 * l * t * t;
            return add(add(p, polar(a, l * t, y + 0.25 * abs(v) * w)), polar(a + PI / 2, v * w + 0.008 * sin(40 * t) * abs(v)));
          };
        F.on(F.joint(p, polar(a, 1, 0.3), l, 0.13, { parent: T.b }), () => {
          sheet(F, at);
          for (const t of [0.12, 0.28, 0.44, 0.6]) for (const v of [-1, 1]) F.strand((q) => at(t + 0.17 * q, 0.9 * v * q));
        });
      }
      const N = 21;
      for (let i = 0; i < N; i++) {
        const q = i / (N - 1),
          u = 0.33 + 0.64 * q ** 0.92,
          a = 0.5 + ((i % 3) - 1) * 1.45 + 0.2 * sin(i * 2.7),
          k = mix(1, 0.2, q ** 1.1),
          p = T.f(u),
          n = add(p, polar(a, 0.1 * k + 0.01, 0.03 * k)),
          el = mix(-0.62, 0.35, q ** 2),
          d = polar(a, cos(el), sin(el)),
          o = polar(a + PI / 2),
          up = cross(o, d),
          l = 0.43 * k,
          bud = q > 0.74;
        F.on(T.b, () => F.strand(quad(p, add(p, polar(a, 0.06 * k, 0.06 * k)), n)));
        const b = F.joint(n, d, l, 0.2, { parent: T.b, hinge: 0.6, hang: 0.25, beat: 0.9 });
        F.on(b, () => {
          const at = (t, g) => {
            const r = bud ? 0.07 * k * sin(PI * (0.08 + 0.86 * t)) ** 0.7 * 1.6 : k * (0.045 + 0.085 * smooth(0, 0.45, t) + 0.045 * smooth(0.75, 1, t)),
              lip = bud ? 0 : k * 0.11 * smooth(0.7, 1, t) * max(0, -sin(g)) ** 1.5;
            return combo(n, o, r * cos(g), up, r * sin(g) - lip * 0.35 - 0.05 * l * sin(PI * t), d, l * t * (bud ? 0.7 : 1) + lip);
          };
          const ribs = bud ? 5 : 8;
          for (let j = 0; j < ribs; j++) F.strand((t) => at(t, (j * TAU) / ribs));
          if (!bud) {
            for (const t of [0.55, 1]) F.strand((s) => at(t, s * TAU + PI / 2));
            for (let j = 0; j < 7; j++) F.dot(at(0.6 + 0.09 * (j % 4), -PI / 2 + (j - 3) * 0.2), 0.8 * sqrt(k) + 0.15);
          }
          for (let j = 0; j < 4; j++) {
            const g = (j * TAU) / 4 + 0.5;
            F.strand((t) => combo(n, o, 0.055 * k * sin(PI * (0.15 + 0.7 * t)) * cos(g), up, 0.055 * k * sin(PI * (0.15 + 0.7 * t)) * sin(g), d, 0.13 * k * t));
          }
          if (!bud)
            F.dot(combo(n, d, l * 0.55), 1.7 * sqrt(k), (v, t, _, o2) => {
              const w = exp(-((((frac(t / 9 - 0.72 * q) + 0.5) % 1) - 0.5) ** 2) * 160);
              o2[3] = 0.15 + 0.85 * w;
              o2[4] = 1.0 * w;
            });
        });
      }
      F.on(T.b, () => {
        const e = T.f(1);
        for (let j = 0; j < 5; j++) F.strand((t) => add(e, polar((j * TAU) / 5 + t, 0.026 * sin(PI * t), -0.03 + 0.12 * t)));
      });
      return F.build();
    },
  };

  /* Hogweed: umbels of umbels, each ray bending on its own. */
  NEW.hogweed = {
    landmark() {
      const F = new Fig(22),
        T = F.trunk(
          spline([
            [0, 0, 0],
            [0.04, 0.8, 0.02],
            [-0.02, 1.6, 0.02],
            [0.05, 2.35, 0],
          ]),
          (t) => 0.075 * (1.12 - 0.5 * t),
          8,
          { flex: 0.055 },
        );
      F.on(T.b, () => {
        for (const t of [0.24, 0.45, 0.66]) for (const z of [-0.006, 0.006]) F.ring(T.f, t + z, T.r(t) * 1.18, T.F);
      });
      const umbel = (P, size, n, seed) => {
        const c = P.f(1),
          up = norm(add(tangent(P.f, 0.98), [0, 0.9, 0])),
          [u, v] = [side(up), cross(side(up), up)];
        F.on(P.b, () => {
          for (let i = 0; i < 7; i++) {
            const a = (i * TAU) / 7;
            F.strand(
              quad(c, combo(c, u, 0.12 * size * cos(a), v, 0.12 * size * sin(a)), combo(c, u, 0.2 * size * cos(a), v, 0.2 * size * sin(a), up, -0.1 * size)),
            );
          }
        });
        for (let i = 0; i < n; i++) {
          const a = i * GOLD + seed,
            q = sqrt((i + 0.4) / n),
            th = 1.12 * q,
            d = combo([0, 0, 0], u, sin(th) * cos(a), v, sin(th) * sin(a), up, cos(th)),
            l = size * (0.92 - 0.08 * q),
            h = add(add(c, mul(d, l)), mul(up, 0.06 * size * q)),
            b = F.joint(c, d, l, 0.1, { parent: P.b, hinge: 0.2 }),
            f = quad(c, add(c, add(mul(d, l * 0.5), mul(up, -0.06 * size * q))), h),
            m = 10,
            fl = size * 0.19;
          F.on(b, () => {
            F.strand(f);
            const pts = [];
            for (let j = 0; j < 13; j++) {
              const g = j * GOLD,
                r = sqrt((j + 0.3) / 13),
                tip = combo(h, u, fl * r * cos(g), v, fl * r * sin(g), up, fl * (0.62 - 0.3 * r * r));
              pts.push(h, tip, h);
              if (j < m)
                F.dot(tip, 0.95, (p, t, _, o) => {
                  const w = 0.5 + 0.5 * sin(1.1 * t - 5 * q - a * 0.5 + seed);
                  o[3] = 0.75 + 0.45 * w ** 3;
                  o[4] = j % 3 ? 0 : 0.5 * w ** 6;
                });
            }
            F.sharp(pts);
          });
        }
      };
      umbel(T, 0.78, 26, 0);
      for (const [u, roll, l, s, n] of [
        [0.45, 0.5, 0.95, 0.42, 14],
        [0.62, 2.9, 0.85, 0.4, 14],
        [0.7, 5.0, 0.72, 0.34, 12],
        [0.8, 1.6, 0.55, 0.26, 9],
      ])
        umbel(F.limb(T, u, { roll, angle: 0.72, length: l, lift: 0.5, w: 0.5, ribs: 3, flex: 0.08 }), s, n, roll);
      for (let i = 0; i < 6; i++) {
        const u = 0.05 + 0.1 * i,
          a = i * GOLD + 0.8,
          p = T.f(u);
        cutLeaf(F, p, a, 1.0 - 0.1 * i, 0.42, 0.34 - 0.03 * i, { lobes: 5, parent: T.b, droop: 0.75, back: 0.08, flex: 0.12 });
      }
      for (let i = 0; i < 18; i++) {
        const a = i * GOLD,
          p = add(T.f(1), polar(a, 0.6 * sqrt(i / 18), 0.55));
        F.on(-1, () =>
          F.dot(p, 0.9, (v, t, _, o) => {
            const s = cycle(t, 13, i / 18, 9),
              g = s.q;
            o[3] = s.on ? sin(PI * g) ** 0.5 : 0;
            o[4] = 0.3 * o[3];
            return free(add(v, [0.8 * g + 0.5 * g * g + 0.06 * sin(2.4 * s.s + i), -1.5 * g * g + 0.05 * sin(3 * s.s), 0.4 * g + 0.07 * cos(2 * s.s + i)]));
          }),
        );
      }
      return F.build();
    },
  };

  /* Lily: recurved trumpets that open and ease, with anthers rocking on their filaments. */
  NEW.lily = {
    landmark() {
      const F = new Fig(27),
        T = F.trunk(
          spline([
            [0, 0, 0],
            [-0.06, 0.6, 0.03],
            [0.0, 1.25, 0.02],
            [0.03, 1.8, 0],
          ]),
          (t) => 0.045 * (1.12 - 0.5 * t),
          5,
          { flex: 0.07 },
        );
      for (let i = 0; i < 20; i++) {
        const u = 0.1 + 0.036 * i,
          a = i * GOLD,
          l = 0.62 - 0.017 * i,
          p = T.f(u),
          d = polar(a, cos(0.55), sin(0.55)),
          at = (t, v) => add(add(p, add(mul(d, l * t), [0, -0.62 * l * t * t, 0])), polar(a + PI / 2, v * 0.05 * sin(PI * t ** 0.7), 0.02 * abs(v)));
        F.on(F.joint(p, d, l, 0.2, { parent: T.b }), () => sheet(F, at));
      }
      const flower = (P, S, ph) => {
        const c = P.f(1),
          ax = tangent(P.f, 0.99),
          [u, v] = [side(ax), cross(side(ax), ax)],
          b = F.joint(c, ax, S, 0.1, { parent: P.b, hinge: 0.5 });
        F.on(b, () => {
          for (let j = 0; j < 6; j++) {
            const a = (j * TAU) / 6 + ph,
              w = j % 2 ? 0.23 : 0.17,
              o = combo([0, 0, 0], u, cos(a), v, sin(a)),
              s2 = combo([0, 0, 0], u, -sin(a), v, cos(a)),
              at = (t, k) => {
                const r = 0.05 + 0.26 * t ** 1.4 + 0.62 * smooth(0.35, 1.12, t) ** 1.25,
                  z = 0.98 * sin(1.72 * t ** 0.92) * (1 - 0.18 * t ** 3) - 0.52 * smooth(0.6, 1.1, t) ** 1.6,
                  hw = w * sin(PI * (0.1 + 0.9 * t) ** 0.95) ** 0.8 * (1 + 0.04 * sin(26 * t) * abs(k));
                return combo(c, o, S * (r + 0.06 * k * k * t), s2, S * hw * k, ax, S * z);
              };
            sheet(F, at, [-0.5, 0, 0.5], (p, t) => {
              const e = sub(p, c),
                z = clamp(len(e) / S);
              return add(c, spin(e, mul(s2, -(0.07 * sin(0.7 * t + ph) + 0.02 * sin(1.6 * t + j)) * z)));
            });
            for (let n = 0; n < 7; n++) F.dot(at(0.24 + 0.055 * n, 0.36 * sin(n * 2.4)), 0.85);
          }
          for (let j = 0; j < 6; j++) {
            const a = (j * TAU) / 6 + ph + 0.5,
              o = combo([0, 0, 0], u, cos(a), v, sin(a)),
              s2 = combo([0, 0, 0], u, -sin(a), v, cos(a)),
              tip = combo(c, o, S * 0.34, ax, S * 1.12),
              f = quad(c, combo(c, o, S * 0.05, ax, S * 0.7), tip);
            F.strand(f);
            const an = F.joint(tip, o, S * 0.14, 0, { parent: b, own: (t) => mul(s2, 0.5 * sin(1.7 * t + j * 1.3 + ph) + 0.25 * sin(2.9 * t + j)) });
            F.on(an, () => {
              for (const q of [0.5, 1]) F.strand((t) => combo(tip, o, S * 0.13 * cos(t * TAU), s2, S * 0.024 * q * sin(t * TAU)));
            });
          }
          F.strand(quad(c, combo(c, ax, S * 0.7, u, 0.02), combo(c, ax, S * 1.3, u, S * 0.08)));
          F.loop(combo(c, ax, S * 1.3, u, S * 0.08), u, v, S * 0.045);
        });
      };
      flower(F.limb(T, 0.97, { roll: 0.2, angle: 0.55, length: 0.42, lift: 0.35, w: 0.7, ribs: 3, flex: 0.08 }), 0.62, 0.2);
      flower(F.limb(T, 0.88, { roll: 2.4, angle: 0.95, length: 0.6, lift: 0.3, w: 0.6, ribs: 3, flex: 0.08 }), 0.54, 1.1);
      flower(F.limb(T, 0.8, { roll: 4.5, angle: 1.05, length: 0.62, lift: 0.25, w: 0.6, ribs: 3, flex: 0.08 }), 0.5, 2.3);
      const b = F.limb(T, 0.99, { roll: 3.6, angle: 0.25, length: 0.5, lift: 0.4, w: 0.6, ribs: 2, flex: 0.1 }),
        c = b.f(1),
        [U, V, A] = b.F(1);
      F.on(b.b, () => {
        for (let j = 0; j < 6; j++)
          F.strand((t) => {
            const a = (j * TAU) / 6 + 0.5 * t,
              r = 0.065 * sin(PI * (0.06 + 0.9 * t) ** 0.8) ** 0.8;
            return combo(c, U, r * cos(a), V, r * sin(a), A, 0.42 * t);
          });
      });
      return F.build();
    },
  };

  /* Passionflower: a ripple runs round the fringe; tendrils wind and relax. */
  NEW.passionflower = {
    landmark() {
      const F = new Fig(33),
        T = F.trunk(
          spline([
            [0, 0, 0],
            [0.22, 0.35, 0.12],
            [0.02, 0.8, -0.12],
            [-0.2, 1.2, 0.08],
            [0.0, 1.65, 0.1],
            [0.12, 2.0, 0],
          ]),
          (t) => 0.032 * (1.1 - 0.4 * t),
          4,
          { flex: 0.08, twist: 3 },
        );
      const lobed = (P, u, roll, l) => {
        const b = F.limb(P, u, { roll, angle: 0.95, length: l * 0.45, lift: 0.2, w: 0.6, ribs: 1, flex: 0.14 }),
          p = b.f(1),
          d0 = tangent(b.f, 1),
          a = atan2(d0[2], d0[0]);
        for (const [da, k] of [
          [-0.95, 0.72],
          [0, 1],
          [0.95, 0.72],
        ]) {
          const at = (t, v) => {
            const w = l * 0.19 * k * sin(PI * t ** 0.75) ** 0.85;
            return add(add(p, polar(a + da, l * k * t, 0.12 * l * t - 0.4 * l * t * t + 0.2 * abs(v) * w)), polar(a + da + PI / 2, v * w));
          };
          F.on(b.b, () => {
            sheet(F, at);
            for (const t of [0.25, 0.45, 0.62]) for (const v of [-1, 1]) F.line(at(t, 0), at(t + 0.13, 0.82 * v));
          });
        }
      };
      for (let i = 0; i < 6; i++) lobed(T, 0.16 + 0.13 * i, i * GOLD * 1.1, 0.52 - 0.02 * i);
      for (let i = 0; i < 4; i++) {
        const u = 0.3 + 0.17 * i,
          a = i * 2.2 + 1.6,
          p = T.f(u),
          l = 0.5 + 0.08 * sin(i),
          at = (s, t) => {
            const c = 1.9 + 0.4 * sin(0.35 * t + 1.7 * i),
              z = s ** 1.6 * c * TAU,
              r = 0.058 * smooth(0.25, 0.55, s);
            return add(p, [
              cos(a) * l * s * (1.12 - 0.06 * c) - r * sin(a) * sin(z),
              0.32 * l * s + 0.1 * sin(PI * s) + r * (1 - cos(z)) - 0.02,
              sin(a) * l * s * (1.12 - 0.06 * c) + r * cos(a) * sin(z),
            ]);
          };
        F.on(T.b, () =>
          F.strand(
            (s) => at(s, 0),
            (v, t, s) => at(s, t),
          ),
        );
      }
      const bloom = (P, S, tilt, turn) => {
        const c = P.f(1),
          ax = norm(add(polar(turn, cos(tilt)), [0, sin(tilt), 0])),
          [u, v] = [side(ax), cross(side(ax), ax)],
          O = (a, r, z) => combo(c, u, S * r * cos(a), v, S * r * sin(a), ax, S * z),
          b = F.joint(c, ax, S, 0.07, { parent: P.b, hinge: 0.8 });
        F.on(b, () => {
          for (let j = 0; j < 10; j++) {
            const a = (j * TAU) / 10,
              i = j % 2,
              at = (t, k) => {
                const w = (i ? 0.2 : 0.17) * sin(PI * (0.06 + 0.94 * t) ** 0.8) ** 0.75;
                return O(a + ((k * w) / max(0.25, t)) * 0.85 * min(1, t * 3), t * (i ? 1.0 : 0.96), -0.02 - 0.05 * i + 0.1 * t * t - 0.1 * k * k * t + 0.02);
              };
            const fx = (p, t) => {
              const e = sub(p, c),
                r = len(e) / S;
              return shifted(p, mul(ax, S * 0.05 * r * r * sin(0.7 * t + a)));
            };
            sheet(F, at, [0], fx);
            if (!i) F.strand((t) => O(a, 0.96 + 0.1 * t, 0.1 + 0.1 * t * t), fx);
          }
          const N = 84;
          for (let j = 0; j < N; j++) {
            const a = (j * TAU) / N,
              l = [0.8, 0.56, 0.68][j % 3],
              rip = (r, t) => 0.055 * (r / 0.8) ** 2 * sin(1.5 * t - 3 * a) + 0.03 * (r / 0.8) ** 2 * sin(2.6 * t + 5 * a),
              g = (s) => O(a + 0.05 * sin(8 * s + j) * s, 0.17 + (l - 0.17) * s, 0.07 + 0.1 * sin(PI * s * 0.8) + 0.02 * sin(9 * s + j)),
              fx = (p, t) => {
                const e = sub(p, c),
                  z = dot(e, ax),
                  r = len(sub(e, mul(ax, z))) / S;
                return shifted(p, mul(ax, S * rip(r, t)));
              };
            F.strand(g, fx);
            if (j % 3 === 0)
              F.dot(g(1), 1.0, (p, t, _, o) => {
                const w = 0.5 + 0.5 * sin(1.5 * t - 3 * a);
                o[3] = 0.6 + 0.6 * w;
                o[4] = 0.5 * w ** 5;
                return fx(p, t);
              });
          }
          for (const [r, z] of [
            [0.17, 0.07],
            [0.13, 0.12],
            [0.21, 0.06],
          ])
            F.strand((s) => O(s * TAU, r * (1 + 0.06 * cos(24 * s * PI)), z));
          for (let j = 0; j < 4; j++) F.strand((t) => O((j * PI) / 2, 0.035 * (1 - 0.3 * t) * min(1, 8 * t), 0.48 * t));
          for (let j = 0; j < 5; j++) {
            const a = (j * TAU) / 5,
              tip = O(a, 0.24, 0.34);
            F.strand(quad(O(a, 0.03, 0.4), O(a, 0.14, 0.44), tip));
            for (const q of [0.5, 1]) F.strand((s) => O(a + 0.33 * cos(s * TAU), 0.24 + 0.045 * q * sin(s * TAU), 0.34 - 0.03 * cos(s * TAU)));
          }
          for (let j = 0; j < 3; j++) {
            const a = (j * TAU) / 3 + 0.4,
              tip = O(a, 0.2, 0.56);
            F.strand(quad(O(0, 0, 0.48), O(a, 0.1, 0.62), tip));
            F.loop(tip, u, v, S * 0.03);
          }
        });
      };
      bloom(F.limb(T, 0.93, { roll: 0.4, angle: 0.22, length: 0.32, lift: 0.2, w: 0.95, ribs: 2, flex: 0.06 }), 0.72, 0.85, 0.75);
      bloom(F.limb(T, 0.62, { roll: 3.4, angle: 1.0, length: 0.5, lift: 0.4, w: 0.6, ribs: 2, flex: 0.08 }), 0.36, 0.5, 3.4);
      return F.build();
    },
  };
})();

(() => {
  const {
      L,
      TAU,
      GOLD,
      add,
      sub,
      mul,
      dot,
      cross,
      len,
      norm,
      lerp,
      clamp,
      mix,
      smooth,
      polar,
      UP,
      sum,
      frac,
      combo,
      spin,
      quad,
      spline,
      tangent,
      side,
      frames,
      gust,
      heading,
      Fig,
      free,
      shifted,
      cycle,
    } = R,
    { sin, cos, PI, exp, sqrt, hypot, abs, min, max, atan2, floor, acos, sign } = Math;
  const X = [1, 0, 0],
    Z = [0, 0, 1];
  // A strand whose every point is computed from time. f(u, t) gives the position.
  const alive = (F, f) =>
    F.strand(
      (u) => f(u, 0),
      (p, t, u) => free(f(u, t)),
    );
  const once = (f) => {
    let at = NaN,
      v;
    return (t) => (t === at ? v : ((at = t), (v = f(t))));
  };
  // Interpolated point on a polyline of positions with carried frames.
  const chain = (P) => {
    const n = P.length - 1,
      T = P.map((_, i) => norm(sub(P[min(n, i + 1)], P[max(0, i - 1)]))),
      U = [];
    let u = side(T[0]);
    for (let i = 0; i <= n; i++) {
      u = norm(sub(u, mul(T[i], dot(u, T[i]))));
      U.push(u);
    }
    return (s) => {
      const x = clamp(s) * n,
        i = min(n - 1, floor(x)),
        k = x - i,
        c = lerp(P[i], P[i + 1], k),
        a = norm(lerp(U[i], U[i + 1], k)),
        d = norm(lerp(T[i], T[i + 1], k));
      return [c, a, cross(d, a), d];
    };
  };

  /* Octopus: one continuous body from mantle to arms, raised eyes with slit pupils, eight arms that each move alone. */
  function octopus(level) {
    const F = new Fig(41),
      S = [0.62, 0.8, 1, 1.15][level],
      BW = 1.28,
      breathe = (t) => 0.5 + 0.5 * sin(1.15 * t),
      bob = (t) => 0.018 * sin(0.8 * t),
      sway = (t) => 0.05 * sin(0.5 * t);
    // Body profile, bottom to crown: arm crown, head, neck, mantle.
    const prof = [
      [0, 0.2, 0.27, 0],
      [0.12, 0.29, 0.235, 0.0],
      [0.24, 0.4, 0.235, -0.01],
      [0.36, 0.52, 0.2, -0.03],
      [0.48, 0.66, 0.245, -0.07],
      [0.62, 0.85, 0.335, -0.14],
      [0.76, 1.05, 0.345, -0.23],
      [0.88, 1.22, 0.24, -0.31],
      [0.955, 1.32, 0.12, -0.355],
      [1, 1.36, 0.004, -0.375],
    ];
    const pr = (s) => {
      let i = 0;
      while (i < prof.length - 2 && prof[i + 1][0] < s) i++;
      const a = prof[i],
        b = prof[i + 1],
        k = clamp((s - a[0]) / (b[0] - a[0])),
        p = prof[max(0, i - 1)],
        q = prof[min(prof.length - 1, i + 2)];
      return [1, 2, 3].map((c) => {
        const m0 = ((b[c] - p[c]) / (b[0] - p[0] || 1)) * (b[0] - a[0]),
          m1 = ((q[c] - a[c]) / (q[0] - a[0] || 1)) * (b[0] - a[0]);
        return (2 * k ** 3 - 3 * k * k + 1) * a[c] + (k ** 3 - 2 * k * k + k) * m0 + (3 * k * k - 2 * k ** 3) * b[c] + (k ** 3 - k * k) * m1;
      });
    };
    const body = (s, a, t, lift = 0) => {
      const [y, r0, x] = pr(s),
        m = smooth(0.42, 0.68, s),
        r = max(0, r0) * (1 + m * (0.055 * breathe(t) - 0.02)) + lift,
        k = m * (y - 0.6);
      return [
        S * (BW * (x + r * cos(a)) + sway(t) * k),
        S * (0.2 + BW * (y - 0.2) + bob(t) + 0.02 * m * breathe(t)),
        S * (BW * r * 0.94 * sin(a) + 0.6 * sway(t * 0.8 + 2) * k),
      ];
    };
    const ribs = [7, 9, 12, 14][level];
    for (let i = 0; i < ribs; i++) alive(F, (u, t) => body(u, ((i + 0.5) * TAU) / ribs, t));
    for (const s of [
      [0.3, 0.64, 0.85],
      [0.2, 0.45, 0.64, 0.82],
      [0.13, 0.3, 0.46, 0.58, 0.7, 0.82, 0.92],
      [0.1, 0.22, 0.34, 0.45, 0.54, 0.62, 0.7, 0.78, 0.86, 0.93],
    ][level])
      alive(F, (u, t) => body(s, u * TAU, t));
    // Eyes sit in raised sockets on the sides of the head and look forward and out.
    for (const z of [-1, 1]) {
      const at = (t) => {
          const c = body(0.27, z * 1.02, t, 0.015),
            out = norm([0.42, 0.2, z * 0.9]),
            up = norm(sub([0.0, 1, 0], mul(out, out[1])));
          return [c, out, up, cross(up, out)];
        },
        dome = (h, r) => (u, t) => {
          const [c, o, up, w] = at(t),
            a = u * TAU;
          return combo(c, w, S * r * cos(a), up, S * r * sin(a) * 0.92, o, S * h);
        };
      for (const [h, r] of [
        [-0.012, 0.125],
        [0.04, 0.112],
        [0.082, 0.078],
      ].slice(0, level ? 3 : 2))
        alive(F, dome(h, r));
      const spokes = level ? 6 : 4;
      for (let j = 0; j < spokes; j++) {
        const a = (j * TAU) / spokes;
        alive(F, (u, t) => {
          const [c, o, up, w] = at(t),
            r = 0.125 * cos(u * 1.12),
            h = -0.012 + 0.128 * sin(u * 1.12);
          return combo(c, w, S * r * cos(a), up, S * r * sin(a) * 0.92, o, S * h);
        });
      }
      const lid = (t) => {
        const c = frac(t / 7.3) * 7.3;
        return 1 - 0.9 * exp(-(((c - 3) / 0.11) ** 2));
      };
      for (const k of [1, 0.55])
        alive(F, (u, t) => {
          const [c, o, up, w] = at(t),
            a = u * TAU,
            look = 0.012 * sin(0.4 * t);
          return combo(c, w, S * (0.055 * k * cos(a) + look), up, S * 0.021 * k * sin(a) * lid(t), o, S * 0.103);
        });
      if (level > 1)
        alive(F, (u, t) => {
          const [c, o, up, w] = at(t),
            a = 0.25 + u * (PI - 0.5);
          return combo(c, w, S * 0.13 * cos(a), up, S * (0.075 + 0.062 * sin(a)), o, S * (0.03 + 0.025 * sin(a)));
        });
    }
    if (level)
      for (let j = 0; j < 5; j++)
        alive(F, (u, t) => {
          const c = body(0.2, 2.1, t, -0.02),
            a = (j * TAU) / 5,
            r = 0.05 * (1 - 0.35 * u) * (1 + 0.25 * breathe(t) * u),
            d = norm([-0.35, -0.12, 0.95]),
            s = side(d),
            v = cross(s, d);
          return combo(c, s, S * r * cos(a), v, S * r * sin(a), d, S * 0.17 * u);
        });
    // Arms. Base ring, then a spine that lifts off the body, meets the ground and winds on along it.
    const N = 26,
      ln = [1.05, 1.35, 1.75, 1.95][level],
      raise = [0, 0, 0, 1, 0, 0.8, 0, 0],
      arms = Array.from({ length: 8 }, (_, j) => {
        const a0 = ((j + 0.5) * TAU) / 8,
          ph = j * 2.4,
          up = level ? raise[j] : 0,
          turnS = j % 2 ? 1 : -1;
        return once((t) => {
          const P = [body(0.05, a0, t, -0.03)],
            d = (ln * S) / N;
          let y = P[0][1],
            x = P[0][0],
            z = P[0][2];
          for (let i = 1; i <= N; i++) {
            const s = i / N,
              w = 0.85 * s * sin(5.2 * s - 0.85 * t + ph) + 0.16 * sin(0.45 * t + ph) * s,
              coil = turnS * (2.1 + 0.8 * sin(0.37 * t + ph)) * smooth(0.5, 1, s) ** 1.6 * 1.7;
            let yaw = a0 + w * (1 - 0.5 * up) + coil * (1 - up),
              pitch = up
                ? mix(-0.35, 1.15, smooth(0.05, 0.42, s)) - (1.4 + 3.6 * smooth(0.62, 1, s)) * smooth(0.42, 1, s) + 0.22 * sin(0.7 * t - 3 * s) * s
                : mix(0.12, -1.12, smooth(0, 0.16, s)) * (1 - smooth(0.2, 0.42, s));
            if (!up) pitch += 0.28 * max(0, sin(4.4 * s - 0.85 * t + ph)) * smooth(0.45, 0.9, s);
            const g = S * 0.085 * (1 - s) + 0.012;
            x += d * cos(yaw) * cos(pitch);
            z += d * sin(yaw) * cos(pitch);
            y += d * sin(pitch);
            if (!up || s < 0.3) {
              if (y < g) y = mix(y, g, 0.85);
              else if (!up && s > 0.42) y -= (y - g) * 0.12;
            }
            P.push([x, max(y, 0.006), z]);
          }
          return chain(P);
        });
      });
    const rad = (s) => S * (0.108 * (1 - s) ** 0.85 + 0.006) * [0.9, 0.95, 1, 1][level],
      ar = [3, 4, 5, 6][level];
    arms.forEach((arm, j) => {
      for (let k = 0; k < ar; k++)
        alive(F, (u, t) => {
          const [c, a, b] = arm(t)(u),
            g = (k * TAU) / ar + 0.4,
            r = rad(u);
          return combo(c, a, r * cos(g), b, r * sin(g));
        });
      if (level > 1)
        for (let i = 0; i < [0, 0, 7, 9][level]; i++)
          for (const q of level > 2 ? [-1, 1] : [1]) {
            const s = 0.13 + 0.062 * i + (q > 0 ? 0.03 : 0);
            alive(F, (u, t) => {
              const [c, a, b, d] = arm(t)(s),
                r = rad(s),
                dn = norm(sub([0, -1, 0], mul(d, -d[1]))),
                w = cross(d, dn),
                o = combo(c, dn, r * 0.8, w, q * r * 0.62),
                e = r * 0.36;
              return combo(o, d, e * cos(u * TAU), w, e * sin(u * TAU));
            });
          }
      if (level > 1)
        for (let i = 0; i < 9; i++) {
          const s = 0.7 + 0.03 * i;
          F.dot([0, 0, 0], 0.95 - 0.06 * i, (p, t) => {
            const [c, a, b, d] = arm(t)(s),
              dn = norm(sub([0, -1, 0], mul(d, -d[1])));
            return free(combo(c, dn, rad(s) * 0.9));
          });
        }
      if (level)
        for (const [s, k] of level > 1
          ? [
              [0.1, 0.5],
              [0.17, 0.62],
            ]
          : [[0.12, 0.55]])
          alive(F, (u, t) => {
            const p = arm(t)(s)[0],
              q = arms[(j + 1) % 8](t)(s)[0],
              m = lerp(p, q, u),
              sag = sin(PI * u);
            return [m[0] * (1 - 0.3 * k * sag), m[1] + 0.02 * sag, m[2] * (1 - 0.3 * k * sag)];
          });
    });
    if (level === 3) {
      for (let i = 0; i < 26; i++) {
        const s = 0.5 + 0.4 * frac(i * 0.618),
          a = i * GOLD;
        F.dot([0, 0, 0], 1.0, (p, t, u, o) => {
          const w = 0.5 + 0.5 * sin(0.9 * t - 7 * s + 0.6 * cos(a));
          o[3] = 0.55 + 0.6 * w;
          o[4] = 0.5 * w ** 5;
          return free(body(s, a, t, 0.004));
        });
      }
      F.stones([
        [1.3, 0.75, 0.09],
        [-1.1, 1.0, 0.11],
        [-1.35, -0.6, 0.07],
        [0.6, -1.35, 0.08],
        [1.25, -0.7, 0.06],
      ]);
    }
    if (level > 1)
      for (let i = 0; i < 3; i++)
        F.on(-1, () =>
          F.strand((t) => {
            const a = t * TAU,
              m = 1.36 + 0.17 * i;
            return [S * m * cos(a) * (1 + 0.05 * sin(3 * a + i) + 0.03 * sin(7 * a)), 0.008, S * m * 0.92 * sin(a) * (1 + 0.05 * cos(4 * a + i))];
          }),
        );
    return F.build({ turn: 1.35 });
  }
  NEW["creature-reef-loom"] = { sprout: () => octopus(0), medium: () => octopus(1), specimen: () => octopus(2), landmark: () => octopus(3) };

  /* Kettle crab: a broad-shouldered shell that narrows to the back, stalked eyes, jointed claws, and eight legs whose feet stay planted between steps. */
  function crab(level) {
    const F = new Fig(52),
      S = [0.7, 0.85, 1, 1.1][level],
      y0 = 0.56,
      W = 0.66,
      D = 0.46,
      OM = 0.42,
      drift = (t) => 0.07 * sin(OM * t);
    const place = once((t) => ({
        p: [0.012 * sin(0.6 * t), y0 + 0.022 * sin(1.1 * t), drift(t)],
        r: [0.045 * cos(OM * t), 0.05 * sin(0.31 * t), 0.03 * sin(0.8 * t)],
      })),
      at = (v, t) => {
        const b = place(t);
        return mul(add(b.p, spin(v, b.r)), S);
      };
    // Shell: front is +x, the long axis is z. Broad shoulders, a straight front and a narrow back.
    // The shell is faceted: straight runs between a few ridges, along and across.
    const PL = [
        [-0.99, 0.3, 0.16, 0.2],
        [-0.8, 0.5, 0.62, 0.75],
        [-0.42, 0.74, 0.95, 1],
        [0.04, 0.92, 1, 1],
        [0.44, 1.04, 0.92, 0.95],
        [0.72, 0.78, 0.72, 0.8],
        [0.95, 0.52, 0.4, 0.5],
        [1.04, 0.34, 0.14, 0.2],
      ],
      row = (x, k) => {
        const q = x / D;
        for (let i = 1; i < PL.length; i++) if (q <= PL[i][0]) return mix(PL[i - 1][k], PL[i][k], clamp((q - PL[i - 1][0]) / (PL[i][0] - PL[i - 1][0])));
        return PL[7][k];
      },
      hw = (x) => W * row(x, 1);
    const VT = [
        [0, 1.04],
        [0.3, 1],
        [0.7, 0.74],
        [1, 0],
      ],
      VB = [
        [0, 1],
        [0.34, 1],
        [0.74, 0.7],
        [1, 0],
      ],
      facet = (T, v) => {
        v = min(1, abs(v));
        for (let i = 1; i < 4; i++) if (v <= T[i][0]) return mix(T[i - 1][1], T[i][1], (v - T[i - 1][0]) / (T[i][0] - T[i - 1][0]));
        return 0;
      };
    const hT = (x, z) => 0.25 * row(x, 2) * facet(VT, z / hw(x)),
      hB = (x, z) => -0.19 * row(x, 3) * facet(VB, z / hw(x)),
      snap = (u, n) => {
        const x = u * n,
          k = Math.round(x);
        return abs(x - k) < (0.51 * n) / (L - 1) ? k : x;
      },
      along = (P, u) => {
        const x = snap(u, P.length - 1),
          i = min(P.length - 2, floor(x));
        return mix(P[i], P[i + 1], x - i);
      };
    const RIM = [
      [-0.97, 0],
      [-0.97, 0.3],
      [-0.8, 0.5],
      [-0.42, 0.74],
      [0.04, 0.92],
      [0.42, 1.2],
      [0.5, 0.98],
      [0.66, 1.0],
      [0.71, 0.79],
      [0.87, 0.76],
      [0.95, 0.52],
      [1.1, 0.34],
      [0.99, 0.2],
      [1.07, 0],
    ];
    for (const z of [-1, 1])
      alive(F, (u, t) => {
        const x = u * 13,
          i = min(12, floor(x + 1e-6)),
          k = x - i,
          a = RIM[i],
          b = RIM[i + 1];
        return at([D * mix(a[0], b[0], k), 0, z * W * mix(a[1], b[1], k)], t);
      });
    const VS = [1, 0.7, 0.3, 0, -0.3, -0.7, -1],
      XS = PL.map((p) => p[0]);
    for (const q of [
      [-0.42, 0.44, 0.84],
      [-0.8, 0.04, 0.84],
      [-0.8, -0.42, 0.04, 0.44, 0.72, 0.95],
      [-0.99, -0.8, -0.6, -0.42, -0.2, 0.04, 0.24, 0.44, 0.72, 0.95],
    ][level]) {
      alive(F, (u, t) => {
        const x = q * D,
          z = along(VS, u) * hw(x);
        return at([x, hT(x, z), z], t);
      });
      alive(F, (u, t) => {
        const x = q * D,
          z = along([1, 0.74, 0.34, -0.34, -0.74, -1], u) * hw(x);
        return at([x, hB(x, z), z], t);
      });
    }
    for (const v of [[0], [0.3, 0.7], [0, 0.3, 0.7], [0, 0.15, 0.3, 0.5, 0.7, 0.86]][level])
      for (const z of v ? [-v, v] : [0])
        alive(F, (u, t) => {
          const x = D * along(XS, u),
            c = z * hw(x);
          return at([x, hT(x, c), c], t);
        });
    for (const v of [-0.34, 0.34])
      alive(F, (u, t) => {
        const x = D * along(XS, u),
          c = v * hw(x);
        return at([x, hB(x, c), c], t);
      });
    if (level > 1)
      for (const z of [-1, 1])
        for (const [a, b, c] of [
          [
            [0.22, 0.34],
            [0.02, 0.22],
            [-0.2, 0.4],
          ],
          [
            [0.12, 0.1],
            [-0.06, 0.14],
            [-0.26, 0.12],
          ],
        ])
          alive(F, (u, t) => {
            const q = quad([a[0], 0, z * a[1]], [b[0], 0, z * b[1]], [c[0], 0, z * c[1]])(u);
            return at([q[0], hT(q[0], q[2]) + 0.008, q[2]], t);
          });
    // Tapered, slightly bowed limb segment between two moving joints.
    // At a bent joint both segments are cut along the same plane, so their ends meet.
    const mitre = (a, b, c) => norm(add(norm(sub(b, a)), norm(sub(c, b)))),
      seg = (A, B, r0, r1, n, { belly = 0.15, up = () => UP, from, to } = {}) => {
        for (let k = 0; k < n; k++)
          alive(F, (u, t) => {
            const a = A(t),
              b = B(t),
              d = norm(sub(b, a)),
              w = norm(cross(d, up(t))),
              v = cross(w, d),
              g = (k * TAU) / n + 0.5,
              // With only two or three lines to a segment, the ends draw in instead.
              end = level > 1 ? 1 : (1 - 0.85 * exp(-14 * u)) * (1 - 0.85 * exp(-14 * (1 - u))),
              r = S * mix(r0, r1, u) * (1 + belly * sin(PI * u)) * (0.72 + 0.28 * sin(PI * u) ** 0.5) * end,
              p = combo(lerp(a, b, u), w, r * cos(g), v, r * 1.25 * sin(g));
            if (level < 2) return p;
            const off = sub(p, lerp(a, b, u)),
              cut = (m, k) => (k * dot(off, m)) / dot(d, m);
            return add(p, mul(d, -(from ? cut(mitre(from(t), a, b), exp(-9 * u)) : 0) - (to ? cut(mitre(a, b, to(t)), exp(-9 * (1 - u))) : 0)));
          });
      },
      knob = (A, r, axis) => {
        if (level > 1)
          alive(F, (u, t) => {
            const c = A(t),
              w = axis(t);
            const s = side(w),
              v = cross(s, w);
            return combo(c, s, S * r * cos(u * TAU), v, S * r * sin(u * TAU));
          });
      };
    const P = 1.7,
      ribs = [2, 3, 4, 5][level];
    for (const z of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const a = mix(0.92, 2.5, j / 3),
          q0 = 0.62 * cos(a),
          // The smallest crab has few shell lines, so its legs start on the rim.
          hip0 = level ? [D * q0, -0.05, z * W * (0.78 - 0.12 * abs(j - 1.3) * 0.5)] : [D * q0, 0, z * W * (q0 < 0.04 ? mix(0.74, 0.92, (q0 + 0.42) / 0.46) : mix(0.92, 1.2, (q0 - 0.04) / 0.38))],
          reach = [0.64, 0.78, 0.8, 0.7][j],
          foot0 = [cos(a) * (reach * 0.82) + 0.02, 0, z * (W * 0.74 + reach * (0.62 + 0.22 * sin(a)))],
          ph = frac(j * 0.5 + (z > 0 ? 0.25 : 0) + j * 0.06),
          l1 = [0.46, 0.52, 0.52, 0.46][j],
          l2 = [0.3, 0.33, 0.33, 0.3][j],
          l3 = 0.3;
        const rig = once((t) => {
          const H = at(hip0, t),
            x = t / P + ph,
            n = floor(x),
            f = x - n,
            g0 = drift((n - 0.3 - ph) * P + P * 0.5),
            g1 = drift((n + 0.7 - ph) * P + P * 0.5),
            q = smooth(0, 0.34, f),
            lift = sin(PI * clamp(f / 0.34)) * 0.1,
            foot = mul([foot0[0], 0.012 + lift, foot0[2] + mix(g0, g1, q)], S),
            d = sub(foot, H),
            flat = norm([d[0], 0, d[2]]),
            A = [H[0], H[1], H[2]],
            ankle = sub(foot, add(mul(flat, S * 0.07), [0, -S * l3, 0])),
            e = sub(ankle, A),
            m = min(len(e), S * (l1 + l2) * 0.995),
            L1 = S * l1,
            L2 = S * l2,
            c = clamp((L1 * L1 + m * m - L2 * L2) / (2 * L1 * m), -1, 1),
            dir = norm(e),
            up = norm(sub(UP, mul(dir, dir[1]))),
            knee = add(A, combo([0, 0, 0], dir, L1 * c, up, L1 * sqrt(1 - c * c)));
          return [A, knee, ankle, foot];
        });
        const J = (i) => (t) => rig(t)[i],
          up = (t) => {
            const [h, , , f] = rig(t);
            return norm([h[2] - f[2], 0, f[0] - h[0]]);
          };
        seg(J(0), J(1), 0.062, 0.05, ribs, { belly: 0.25, up, to: J(2) });
        seg(J(1), J(2), 0.05, 0.034, ribs, { up, from: J(0), to: J(3) });
        seg(J(2), J(3), 0.034, 0.004, max(2, ribs - 1), { belly: 0.3, up, from: J(1) });
        knob(J(1), 0.041, (t) => mitre(J(0)(t), J(1)(t), J(2)(t)));
        knob(J(2), 0.028, (t) => mitre(J(1)(t), J(2)(t), J(3)(t)));
        if (level === 3)
          alive(F, (u, t) => {
            const [h, k] = rig(t);
            const c = lerp(h, k, 0.12 + 0.8 * u);
            return add(c, [0, S * (0.062 + 0.012 * abs(sin(u * 5 * PI))), 0]);
          });
      }
    // Claws: arm, wrist, palm, fixed finger and a hinged thumb.
    for (const z of [-1, 1]) {
      const big = z > 0 ? 1.18 : 0.92,
        n = [3, 4, 6, 8][level],
        pose = once((t) => {
          const sh = at([D * 0.74, -0.03, z * W * 0.46], t),
            w = sin(0.7 * t + z),
            feed = smooth(0.55, 1, sin(0.33 * t + (z > 0 ? 0 : 2.4))) * (z > 0 ? 0.25 : 1),
            el = at([D * 0.74 + 0.26, 0.13 + 0.03 * w, z * (W * 0.46 + 0.42 - 0.1 * feed)], t),
            wr = at(lerp([D * 0.74 + 0.5, 0.27 + 0.06 * w, z * (W * 0.46 + 0.3)], [D * 0.74 + 0.36, 0.12, z * (W * 0.4 + 0.1)], feed), t),
            d = norm(spin(lerp([0.62, 0.5 + 0.12 * w, -z * 0.5], [0.12, 0.16, -z * 1], feed * 0.75), place(t).r)),
            s = norm(cross(d, UP)),
            v = cross(s, d);
          return { sh, el, wr, d, s, v, open: 0.12 + 0.42 * (0.5 + 0.5 * sin(1.3 * t + 2 * z)) * (0.5 + 0.5 * sin(0.37 * t + z)) };
        });
      seg(
        (t) => pose(t).sh,
        (t) => pose(t).el,
        0.06,
        0.07,
        max(3, ribs),
        { to: (t) => pose(t).wr },
      );
      seg(
        (t) => pose(t).el,
        (t) => pose(t).wr,
        0.068,
        0.056,
        max(3, ribs),
        { belly: 0.35, from: (t) => pose(t).sh, to: (t) => add(pose(t).wr, pose(t).d) },
      );
      knob(
        (t) => pose(t).el,
        0.056,
        (t) => mitre(pose(t).sh, pose(t).el, pose(t).wr),
      );
      knob(
        (t) => pose(t).wr,
        0.044,
        (t) => mitre(pose(t).el, pose(t).wr, add(pose(t).wr, pose(t).d)),
      );
      const pl = 0.29 * big,
        fl = 0.29 * big;
      const palm = (u, g, t) => {
        const q = pose(t),
          r = mix(level > 1 ? 0.042 : 0.014, 0.095, smooth(0, 0.45, u)) * (1 - 0.12 * smooth(0.75, 1, u)) * big;
        return combo(q.wr, q.d, S * pl * u, q.v, S * r * 1.2 * sin(g), q.s, S * r * 0.7 * cos(g));
      };
      for (let k = 0; k < n; k++) alive(F, (u, t) => palm(u, (k * TAU) / n, t));
      for (const u0 of [[1], [0.5, 1], [0.25, 0.6, 1], [0.2, 0.45, 0.72, 1]][level]) alive(F, (u, t) => palm(u0, u * TAU, t));
      const finger = (lower) => {
        const m = max(3, n - 3),
          sh = (u, g, t) => {
            const q = pose(t),
              o = lower ? 0 : q.open,
              y0 = lower ? -0.055 : 0.06,
              r = (lower ? 0.054 : 0.046) * big * (1 - u) ** 0.75 + 0.003,
              bow = (lower ? -1 : 1) * 0.06 * big * sin(PI * u * 0.9) + (lower ? 0.05 : -0.045) * big * u * u,
              tooth = level > 1 && abs(cos(g - (lower ? PI / 2 : -PI / 2))) > 0.93 ? 0.012 * abs(sin(u * 6 * PI)) * (1 - u) : 0,
              f = fl * u,
              c = [f * cos(o) - bow * sin(o), f * sin(o) + bow * cos(o)];
            return combo(
              q.wr,
              q.d,
              S * (pl + c[0] * 1.0 - 0.02),
              q.v,
              S * (y0 * big + c[1] + r * sin(g) + (lower ? tooth : -tooth)),
              q.s,
              S * r * 0.75 * cos(g),
            );
          };
        for (let k = 0; k < m; k++) alive(F, (u, t) => sh(u, (k * TAU) / m + PI / 2, t));
        if (level > 1) for (const u0 of [0.3, 0.6]) alive(F, (u, t) => sh(u0, u * TAU, t));
      };
      finger(true);
      finger(false);
    }
    // Eyes on stalks, feelers, mouth.
    for (const z of [-1, 1]) {
      const e = once((t) => {
        const tw = 0.12 * sin(0.9 * t + 2 * z) + 0.1 * sin(2.3 * t + z),
          dn = 1 - 0.75 * exp(-(((frac(t / 9 + (z > 0 ? 0.02 : 0)) * 9 - 4) / 0.28) ** 2));
        return [at([D * 0.84, hT(D * 0.84, 0.13), z * 0.13], t), at([D * 0.84 + 0.1 + 0.03 * tw, 0.08 + 0.25 * dn, z * (0.15 + 0.02 * tw)], t)];
      });
      for (let k = 0; k < 3; k++)
        alive(F, (u, t) => {
          const [a, b] = e(t);
          return add(lerp(a, b, u), polar((k * TAU) / 3, S * (0.02 - 0.004 * u)));
        });
      for (let k = 0; k < (level ? 3 : 2); k++)
        alive(F, (u, t) => {
          const c = add(e(t)[1], [0, S * 0.03, 0]),
            a = u * TAU,
            q = (k * PI) / 3;
          return add(c, mul([cos(a) * cos(q), 1.15 * sin(a), cos(a) * sin(q)], S * 0.05));
        });
      alive(F, (u, t) => add(add(e(t)[1], [0, S * 0.03, 0]), polar(u * TAU, S * 0.05)));
      F.dot([0, 0, 0], 1.9, (p, t) => free(add(e(t)[1], [S * 0.036, S * 0.036, 0])));
      if (level)
        for (const [l, y, o] of [
          [0.34, 0.16, 0.16],
          [0.17, 0.02, 0.05],
        ])
          alive(F, (u, t) =>
            at([D * 0.86 + l * u, 0.03 + y * u + 0.035 * u * sin(2.6 * t - 3 * u + z), z * (0.07 + o * u + 0.03 * u * sin(1.9 * t + z - 2 * u))], t),
          );
      if (level > 1)
        for (let k = 0; k < 3; k++)
          alive(F, (u, t) => {
            const c = 0.012 * sin(3.1 * t + z);
            return at([D * 0.87 + 0.02 * sin(PI * u), 0.02 - 0.13 * u, z * (0.018 + 0.03 * k * sin(PI * (0.15 + 0.8 * u)) + c)], t);
          });
    }
    if (level === 3) {
      // an anemone rides on the shell
      const c0 = [-0.14, hT(-0.14, -0.18) - 0.01, -0.18];
      for (let i = 0; i < 9; i++) {
        const a = (i * TAU) / 9;
        alive(F, (u, t) => at(add(c0, polar(a, 0.085 - 0.025 * sin(PI * u) + 0.015 * u, 0.17 * u)), t));
      }
      for (const h of [0.05, 0.17]) alive(F, (u, t) => at(add(c0, polar(u * TAU, h > 0.1 ? 0.1 : 0.064, h)), t));
      for (let i = 0; i < 26; i++) {
        const a = i * GOLD,
          r0 = 0.035 + 0.06 * sqrt(i / 26);
        alive(F, (u, t) =>
          at(
            add(
              c0,
              sum(
                polar(a, r0 + 0.13 * u * (r0 / 0.095) + 0.03 * u * u * sin(1.4 * t - 2 * a)),
                [0, 0.17 + 0.16 * u - 0.05 * u * u * (r0 / 0.095), 0],
                polar(a + PI / 2, 0.045 * u * u * sin(1.1 * t + 3 * a)),
              ),
            ),
            t,
          ),
        );
      }
      for (const [x, z, k] of [
        [-0.2, 0.3, 0.045],
        [0.05, 0.38, 0.032],
        [-0.05, 0.27, 0.028],
      ]) {
        const h = hT(x, z);
        for (let j = 0; j < 5; j++)
          alive(F, (u, t) => at([x + k * (1 - 0.5 * u) * cos((j * TAU) / 5), h + k * 1.1 * u, z + k * (1 - 0.5 * u) * sin((j * TAU) / 5)], t));
        alive(F, (u, t) => at([x + k * 0.5 * cos(u * TAU), h + k * 1.1, z + k * 0.5 * sin(u * TAU)], t));
      }
      for (let i = 0; i < 14; i++)
        F.dot([0, 0, 0], 1.1, (p, t, u, o) => {
          const c = cycle(t, 6.5, i / 14, 5.6),
            g = c.q,
            b = at([D * 0.9, 0, 0], t - c.s);
          o[3] = c.on ? smooth(0, 0.1, g) * (1 - smooth(0.85, 1, g)) * (0.6 + 0.5 * g) : 0;
          o[4] = 0.3 * o[3];
          return free(add(b, [0.05 * sin(3 * c.s + i) + 0.1 * g, 1.15 * g, 0.05 * cos(2.6 * c.s + i)]));
        });
      F.on(-1, () => {
        for (const [x, z, h, l] of [
          [-1.0, -0.6, 1.05, 0.1],
          [-1.12, -0.45, 0.8, -0.08],
          [-0.95, -0.78, 0.65, 0.12],
        ]) {
          const b = F.joint([x, 0, z], UP, h, 0.3, { parent: -1, beat: 0.8 }),
            f = (t) => [x + l * t * t, h * t, z + 0.05 * sin(4 * t)];
          F.on(b, () => {
            F.strand(f);
            for (const e of [-1, 1]) F.strand((t) => add(f(t), [0.035 * e * sin(PI * t ** 0.7) * (1 + 0.3 * sin(22 * t)), 0, 0.05 * e * sin(PI * t ** 0.7)]));
          });
        }
      });
    }
    if (level > 1) {
      F.stones(
        [
          [1.15, 0.75, 0.075],
          [1.05, -0.9, 0.1],
          [-0.95, 0.95, 0.09],
          [1.35, 0.1, 0.05],
        ].slice(0, level === 3 ? 4 : 3),
      );
      F.on(-1, () => {
        for (let i = 0; i < 4; i++) F.strand((t) => [-1.25 + 2.5 * t, 0.008, -0.95 + 0.62 * i + 0.07 * sin(6 * t + i * 1.3) + 0.03 * sin(13 * t + i)]);
      });
    }
    return F.build({ turn: 1.65 });
  }
  NEW["creature-kettle-crab"] = { sprout: () => crab(0), medium: () => crab(1), specimen: () => crab(2), landmark: () => crab(3) };

  /* Bell jelly: a quick squeeze and a slow refill, with every thread following the bell. */
  NEW["creature-bell-jelly"] = {
    landmark() {
      const F = new Fig(71),
        P = 4.6,
        beat = (t) => {
          const f = frac(t / P);
          return f < 0.3 ? smooth(0, 0.3, f) : 1 - smooth(0.3, 1, f);
        },
        rise = (t) => 2.0 + 0.1 * sin(TAU * (t / P) - 2.2) + 0.05 * sin(0.23 * t),
        tilt = (t) => [0.07 * sin(0.31 * t), 0, 0.09 * sin(0.24 * t + 1)],
        N = 16;
      const bell = (s, a, t) => {
        const q = beat(t - 0.35 * s),
          r = 0.92 * sin(s * 1.78) ** 0.92 * (1 - 0.24 * q * s ** 1.3),
          y = 0.74 * cos(s * 1.62) + 0.1 * q * (1 - s) - 0.13 * q * s * s,
          lap = 0.035 * smooth(0.85, 1, s) * cos(N * a);
        return add([0, rise(t), 0], spin(polar(a, r * (1 + 0.4 * lap), y - lap), tilt(t)));
      };
      for (let i = 0; i < 24; i++) alive(F, (u, t) => bell(u, (i * TAU) / 24, t));
      for (const s of [0.12, 0.26, 0.42, 0.58, 0.74, 0.88, 1]) alive(F, (u, t) => bell(s, u * TAU, t));
      for (let i = 0; i < 4; i++)
        for (const k of [1, 0.6]) {
          const a = (i * PI) / 2 + 0.4;
          alive(F, (u, t) => {
            const g = u * TAU,
              s = 0.3 + 0.1 * k * sin(g),
              b = a + 0.42 * k * cos(g) * (1 - 0.3 * sin(g));
            return add(bell(s, b, t), [0, -0.02, 0]);
          });
        }
      for (let i = 0; i < 12; i++)
        alive(F, (u, t) => {
          const p = bell(1, ((i * 2 + 1) * TAU) / 24, t),
            q = bell(0.86, ((i * 2 + 1) * TAU) / 24, t),
            c = [0, rise(t), 0];
          return add(lerp(p, c, 0.2 * u), [0, -0.02 * sin(PI * u) + 0.06 * u, 0]);
        });
      for (let i = 0; i < 26; i++) {
        const a = ((i + 0.5) * TAU) / 26,
          l = 1.1 + 0.6 * frac(i * 0.618),
          h = i * 1.9;
        alive(F, (u, t) => {
          const lag = t - 1.5 * u * l * 0.8,
            p = bell(1, a, lag),
            y = u * l,
            k = u ** 1.3;
          return [
            p[0] * (1 - 0.18 * u) + 0.15 * k * sin(1.1 * t - 3.6 * y + h) + 0.06 * k * sin(1.9 * t - 6 * y + 2 * h),
            p[1] - y * (1 + 0.1 * beat(lag)),
            p[2] * (1 - 0.18 * u) + 0.13 * k * cos(0.95 * t - 3.3 * y + h),
          ];
        });
        F.dot([0, 0, 0], 1.3, (p, t, u, o) => {
          const g = beat(t - 0.4);
          o[3] = 0.55 + 0.6 * g;
          o[4] = 0.75 * g * g;
          return free(bell(1, a, t));
        });
        if (i % 2 === 0)
          for (let k = 0; k < 2; k++)
            F.dot([0, 0, 0], 1, (p, t, _, o) => {
              const u = frac(t * 0.09 + k / 2 + i * 0.13),
                lag = t - 1.5 * u * l * 0.8,
                b = bell(1, a, lag),
                y = u * l,
                e = u ** 1.3;
              o[3] = sin(PI * u) ** 0.5;
              o[4] = 0.55 * o[3];
              return free([
                b[0] * (1 - 0.18 * u) + 0.15 * e * sin(1.1 * t - 3.6 * y + h) + 0.06 * e * sin(1.9 * t - 6 * y + 2 * h),
                b[1] - y * (1 + 0.1 * beat(lag)),
                b[2] * (1 - 0.18 * u) + 0.13 * e * cos(0.95 * t - 3.3 * y + h),
              ]);
            });
      }
      for (let j = 0; j < 4; j++) {
        const a = (j * PI) / 2 + 0.4,
          spine = (u, t) => {
            const lag = t - 1.2 * u;
            return add(
              [0.14 * u * sin(0.9 * t - 2.6 * u + j), rise(lag) - 0.02 - 1.25 * u - 0.1 * u * beat(lag), 0.14 * u * cos(0.8 * t - 2.4 * u + j)],
              spin(polar(a, 0.1 + 0.13 * sin(PI * u * 0.9), 0), tilt(t)),
            );
          };
        alive(F, spine);
        // The arms hang from the four pouches under the bell.
        for (const z of [-1, 0, 1])
          alive(F, (u, t) => {
            const top = add(bell(0.4 - 0.05 * abs(z), a + 0.34 * z, t), [0, -0.02, 0]),
              end = spine(0, t);
            return quad(top, [mix(end[0], top[0], 0.3), mix(end[1], top[1], 0.45), mix(end[2], top[2], 0.3)], end)(u);
          });
        for (const z of [-1, 1])
          for (const m of [1, 0.5])
            alive(F, (u, t) => {
              const k = 0.13 * (1 - 0.75 * u) * sin(PI * min(1, 0.02 + 1.1 * u)) ** 0.5 * m;
              return add(
                spine(u, t),
                add(polar(a + PI / 2, z * k * (1 + 0.28 * sin(30 * u - 1.5 * t))), polar(a, 0.06 * m * sin(34 * u + z - 1.5 * t) * (1 - 0.6 * u))),
              );
            });
      }
      F.motes(14, [1.5, 0.1, 2.6], { rise: 1, r: 0.9, glow: 0.4 });
      return F.build();
    },
  };

  /* Mushroom: lamella by lamella, with spores that sink off the gills and turn in the draught. */
  NEW.mushroom = {
    landmark() {
      const F = new Fig(91),
        shroom = (base, H, Rr, leanA, lean, big) => {
          const f = spline([
              base,
              add(base, polar(leanA, lean * 0.1, H * 0.35)),
              add(base, polar(leanA, lean * 0.45, H * 0.7)),
              add(base, polar(leanA, lean, H)),
            ]),
            T = F.trunk(f, (t) => Rr * (0.13 + 0.1 * exp(-7 * t) + 0.035 * smooth(0.75, 1, t)), big ? 12 : 6, { flex: big ? 0.035 : 0.06, twist: 0.5 }),
            c = f(1),
            n = big ? 40 : 14,
            swell = (t) => 1 + 0.022 * sin(0.7 * t + H * 3);
          const cap = (s, a) =>
              add(
                c,
                polar(
                  a,
                  Rr * sin(s * 1.62) ** 0.9 * (1 + 0.035 * cos(5 * a + H) * s * s),
                  Rr * (0.62 * cos(s * 1.5) ** 1.1 - 0.08 + 0.035 * cos(7 * a) * s ** 4),
                ),
              ),
            gill = (s, a) => {
              const e = cap(1, a),
                i = add(c, polar(a, Rr * 0.17, -0.03 * Rr));
              return add(lerp(e, i, s), [0, Rr * (0.13 * sin(PI * s) - 0.13 * sin(PI * s) ** 0.6 * (1 - s)), 0]);
            },
            grow = (p, t) => {
              const v = sub(p, c),
                k = swell(t);
              return add(c, [v[0] * k, v[1] * (2 - k), v[2] * k]);
            };
          const fx = (p, t) => grow(p, t);
          F.on(T.b, () => {
            for (let i = 0; i < (big ? 20 : 9); i++) F.strand((u) => cap(u, (i * TAU) / (big ? 20 : 9)), fx);
            for (const s of big ? [0.3, 0.55, 0.78, 0.94, 1] : [0.5, 1]) F.strand((u) => cap(s, u * TAU), fx);
            for (let i = 0; i < n; i++) {
              const a = ((i + 0.5) * TAU) / n;
              F.strand((u) => gill(u * (i % 2 ? 0.55 : 1), a), fx);
            }
            if (big) {
              for (let i = 0; i < 26; i++) {
                const a = i * GOLD,
                  s0 = 0.16 + 0.72 * sqrt(i / 26),
                  r = 0.06 - 0.02 * s0;
                F.strand((u) => cap(s0 + r * sin(u * TAU), a + (r / max(0.2, sin(s0 * 1.5))) * cos(u * TAU)), fx);
              }
              const y0 = 0.7,
                sk = (u, a) => {
                  const [q, w] = T.F(y0),
                    r = T.r(y0);
                  return add(combo(f(y0), q, (r + 0.2 * Rr * u) * cos(a), w, (r + 0.2 * Rr * u) * sin(a)), [
                    0,
                    -0.2 * Rr * u ** 1.8 + 0.025 * u * cos(9 * a),
                    0,
                  ]);
                };
              for (let i = 0; i < 18; i++) F.strand((u) => sk(u, (i * TAU) / 18));
              for (const u0 of [0.55, 1]) F.strand((u) => sk(u0, u * TAU));
            }
          });
          F.on(-1, () => {
            for (let i = 0; i < (big ? 9 : 5); i++) {
              const a = (i * TAU) / (big ? 9 : 5);
              F.strand((t) => add(base, polar(a + 0.3 * t, Rr * (0.27 - 0.05 * t + 0.06 * sin(PI * t)), 0.2 * Rr * t * (1 + 0.3 * cos(3 * a)))));
            }
          });
          if (big)
            for (let i = 0; i < 90; i++) {
              const a = i * GOLD,
                r = Rr * (0.25 + 0.7 * sqrt(frac(i * 0.618))),
                p0 = add(c, polar(a, r, -0.05 * Rr));
              F.on(-1, () =>
                F.dot(p0, 1.0, (p, t, _, o) => {
                  const q = cycle(t, 12, frac(i * 0.7548), 11),
                    g = q.q,
                    h = c[1] * (1 - 0.0) * g ** 0.9,
                    A = a + 0.9 * sin(0.4 * t * 0 + 2.4 * g + i) * g,
                    rr = r * (1 + 0.5 * g * g);
                  o[3] = q.on ? sin(PI * min(1, g * 1.02)) ** 0.5 * (0.6 + 0.4 * sin(2.6 * t + i)) : 0;
                  o[4] = 0.55 * o[3] * (i % 3 === 0 ? 1 : 0.2);
                  return free([c[0] + rr * cos(A) + 0.3 * g * g, max(0.02, p0[1] - h * 0.94), c[2] + rr * sin(A) + 0.12 * g * g]);
                }),
              );
            }
        };
      shroom([0, 0, 0], 1.95, 1.18, 0.3, 0.16, true);
      shroom([0.78, 0, 0.55], 0.72, 0.36, 0.6, 0.14, false);
      shroom([-0.72, 0, 0.62], 0.52, 0.3, 2.4, 0.1, false);
      shroom([0.45, 0, -0.95], 0.4, 0.22, 5, 0.06, false);
      return F.build();
    },
  };

  /* Filter fungus: ruffled spoons in a tuft, with veined undersides. */
  NEW["filter-fungus"] = {
    landmark() {
      const F = new Fig(97),
        caps = [
          [0, 1.95, 0.78, 0.16, 0],
          [2.1, 1.45, 0.62, 0.34, 1],
          [4.1, 1.12, 0.55, 0.4, 2],
          [5.4, 0.72, 0.36, 0.42, 3],
          [1.0, 0.58, 0.3, 0.48, 4],
        ];
      for (const [a, H, Rr, lean, j] of caps) {
        const b = polar(a, 0.08 + 0.02 * j),
          T = F.trunk(
            spline([b, add(b, polar(a, lean * 0.12, H * 0.35)), add(b, polar(a, lean * 0.5, H * 0.72)), add(b, polar(a, lean, H * 0.94))]),
            (t) => Rr * (0.12 + 0.05 * exp(-6 * t) + 0.04 * t ** 4),
            j < 3 ? 7 : 5,
            { flex: 0.06, twist: 0.4 },
          ),
          c = T.f(1),
          n = [26, 20, 18, 12, 12][j],
          ruf = (q, s) => s ** 3 * (0.15 * sin(4 * q + j) + 0.06 * sin(7 * q + 2 * j));
        const at = (s, q, under = 0) => {
            const tongue = 1 + 0.5 * cos(q) ** 3 * 0.6 - 0.22 * (cos(q) < 0 ? -cos(q) : 0),
              r = Rr * (0.13 + 0.87 * s ** 0.85) * tongue;
            return add(c, [r * cos(q + a), Rr * (0.42 * s ** 1.5 * (0.55 + 0.45 * cos(q)) + ruf(q, s) - under * 0.09 * sin(PI * s)), r * sin(q + a)]);
          },
          fx = (p, t) => {
            const v = sub(p, c),
              r = hypot(v[0], v[2]) / Rr,
              q = atan2(v[2], v[0]);
            return shifted(p, [0, 0.035 * Rr * r * r * sin(1.1 * t - 3 * q + j), 0]);
          };
        F.on(T.b, () => {
          for (const s of [0.18, 0.4, 0.62, 0.82, 1]) F.strand((u) => at(s, u * TAU), fx);
          for (let i = 0; i < n; i++) {
            const q = (i * TAU) / n;
            F.strand((s) => at(s, q), fx);
            F.strand((s) => at(s * 0.96, q + 0.09, 1), fx);
            if (j < 3) for (const z of [-1, 1]) F.strand((s) => at(0.5 + 0.48 * s, q + 0.09 + ((z * 0.55 * TAU) / n) * 0.5 * s, 1), fx);
          }
        });
        for (let i = 0; i < [46, 30, 22, 10, 8][j]; i++) {
          const q = i * GOLD,
            r = Rr * sqrt(frac(i * 0.618)) * 0.9,
            p0 = add(c, polar(q + a, r, 0.05));
          F.on(-1, () =>
            F.dot(p0, 0.85, (p, t, _, o) => {
              const s = cycle(t, 10, frac(i * 0.7548 + j * 0.2), 9.4),
                g = s.q;
              o[3] = s.on ? sin(PI * g) ** 0.6 : 0;
              o[4] = i % 5 ? 0 : 0.35 * o[3];
              return free([
                p0[0] + 0.5 * g ** 1.6 + 0.05 * sin(2 * s.s + i),
                p0[1] - (p0[1] - 0.02) * 0.85 * g ** 1.2,
                p0[2] + 0.25 * g ** 1.6 + 0.05 * cos(1.7 * s.s + i),
              ]);
            }),
          );
        }
      }
      F.on(-1, () => {
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6 + 0.3;
          F.strand(spline([polar(a, 0.1, 0.03), polar(a + 0.2, 0.4, 0.05), polar(a - 0.1, 0.75, 0.015), polar(a + 0.15, 1.05 + 0.15 * sin(i), 0.01)]));
          F.strand(quad(polar(a + 0.02, 0.55, 0.03), polar(a + 0.35, 0.7, 0.04), polar(a + 0.5, 0.9, 0.01)));
        }
      });
      return F.build();
    },
  };

  /* Tufa spring: mineral towers with water that runs down them and rings that open on the pool. */
  NEW["mono-tufa-spring"] = {
    landmark() {
      const F = new Fig(99),
        towers = [
          [-0.38, -0.12, 2.2, 0.36, -0.1],
          [0.12, -0.28, 1.72, 0.32, 0.12],
          [-0.8, 0.1, 1.3, 0.27, -0.16],
          [0.62, -0.08, 1.12, 0.27, 0.16],
          [0.02, 0.36, 0.82, 0.23, 0.02],
          [0.95, 0.34, 0.5, 0.2, 0.08],
          [-0.62, 0.56, 0.46, 0.19, -0.06],
        ];
      let d0 = 0;
      towers.forEach(([x, z, H, w, lean], j) => {
        const at = (s, a) => {
            const k =
              w *
              (1.12 - 0.62 * s ** 0.9 + 0.5 * exp(-9 * s)) *
              (1 + 0.13 * cos(5 * a + 3 * s + j) + 0.07 * cos(9 * a - 5 * s) + 0.11 * sin(s * H * 13 + 2 * cos(a + j)) * (1 - 0.4 * s));
            return [x + lean * s * s + k * cos(a), H * s * (1 + 0.03 * sin(3 * a + j)), z + 0.3 * lean * s + k * sin(a)];
          },
          n = max(8, Math.round((11 * w) / 0.3)),
          m = Math.round(H * 8) + 2;
        F.on(-1, () => {
          for (let i = 0; i < n; i++) F.strand((s) => at(s, (i * TAU) / n));
          for (let i = 1; i <= m; i++) F.strand((u) => at(i / m, u * TAU));
          for (const k of [0.68, 0.4])
            F.strand((u) => {
              const p = at(1, u * TAU),
                c = [x + lean, H, z + 0.3 * lean];
              return [mix(c[0], p[0], k), p[1] - 0.05 * (1 - k) * 2, mix(c[2], p[2], k)];
            });
          for (let i = 0; i < 6; i++) {
            const a = (i * TAU) / 6 + j,
              p = at(1, a),
              c = [x + lean, H, z + 0.3 * lean];
            F.strand((s) => {
              const k = 1 - 0.6 * s;
              return [mix(c[0], p[0], k), p[1] - 0.05 * (1 - k) * 2, mix(c[2], p[2], k)];
            });
          }
          const nd = [26, 20, 14, 12, 9, 6, 5][j];
          for (let i = 0; i < nd; i++) {
            const a = (i % 5) * GOLD + j,
              T = 3.2 + 1.6 * H;
            d0++;
            F.dot(at(1, a), 1.15, (p, t, _, o) => {
              const g = frac(t / T + i / nd),
                s = 1 - g ** 1.35;
              o[3] = smooth(0, 0.06, g) * (1 - smooth(0.95, 1, g)) * (0.75 + 0.3 * sin(9 * g + i));
              o[4] = 0.45 * o[3];
              const q = at(s, a + 0.22 * sin(5 * s + (i % 5))),
                c = [x + lean * s * s, 0, z + 0.3 * lean * s];
              return free([mix(c[0], q[0], 1.03), q[1], mix(c[2], q[2], 1.03)]);
            });
          }
        });
      });
      F.on(-1, () => {
        for (const [cx, cz, h] of [
          [-0.2, 0.82, 0],
          [0.55, 0.72, 0.4],
          [-0.98, 0.62, 0.7],
          [1.2, -0.05, 0.2],
        ])
          for (let k = 0; k < 3; k++)
            F.strand(
              (u) => [cx, 0.012, cz],
              (p, t, u) => {
                const g = frac(t / 5.4 + k / 3 + h),
                  r = 0.3 * g ** 0.8 * (g > 0.93 ? (1 - g) / 0.07 : 1),
                  a = u * TAU;
                return free([cx + r * cos(a), 0.012, cz + r * 0.9 * sin(a)]);
              },
            );
        for (let i = 0; i < 4; i++)
          F.strand(
            (u) => {
              const a = u * TAU,
                k = 1 + 0.08 * sin(3 * a + 1) + 0.05 * sin(7 * a);
              return [0.05 + (1.32 + 0.13 * i) * k * cos(a), 0.02 - 0.004 * i, 0.12 + (0.95 + 0.11 * i) * k * sin(a)];
            },
            (p, t) => free([p[0], p[1] + 0.008 * sin(4 * p[0] + 3 * p[2] - 0.9 * t), p[2]]),
          );
      });
      for (let i = 0; i < 18; i++) {
        const [x, z, H, , lean] = towers[i % 3];
        F.on(-1, () =>
          F.dot([x, H, z], 1.0, (p, t, _, o) => {
            const c = cycle(t, 7, i / 18, 6.4),
              g = c.q;
            o[3] = c.on ? sin(PI * g) ** 0.6 : 0;
            o[4] = 0.3 * o[3];
            return free([x + lean + 0.1 * sin(1.6 * c.s + i) * g + 0.3 * g * g, H + 0.7 * g, z + 0.3 * lean + 0.1 * cos(1.3 * c.s + i) * g]);
          }),
        );
      }
      return F.build();
    },
  };
})();

(() => {
  const { TAU, GOLD, add, sub, mul, cross, norm, lerp, clamp, mix, smooth, polar, UP, frac, combo, spin, quad, side, frames, Fig, free, shifted, cycle, len } =
      R,
    { sin, cos, PI, exp, abs, min, max, floor, sign } = Math;
  const alive = (F, f) =>
    F.strand(
      (u) => f(u, 0),
      (p, t, u) => free(f(u, t)),
    );
  const once = (f) => {
    let at = NaN,
      v;
    return (t) => (t === at ? v : ((at = t), (v = f(t))));
  };
  // Smooth interpolation through rows of numbers.
  const table = (P) => {
    const n = P.length - 1;
    return (t) => {
      const x = clamp(t) * n,
        i = min(n - 1, floor(x)),
        s = x - i,
        a = P[max(0, i - 1)],
        b = P[i],
        c = P[i + 1],
        d = P[min(n, i + 2)];
      return b.map(
        (_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * s + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * s * s + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * s * s * s),
      );
    };
  };

  /* Tide ray: a deep body with cupped wings that rise at the shoulder and turn over towards the tips. */
  function ray(level) {
    const F = new Fig(61),
      S = [0.34, 0.66, 1][min(2, level)],
      full = level === 3,
      W = 1.62,
      w = 1.05,
      HY = [0.42, 0.84, 1.3, 1.34][level],
      TC = cos(-0.75),
      TS = sin(-0.75);
    const hov = (t) => [0.03 * sin(0.4 * t), HY + 0.035 * sin(w * t - 1.9), 0.03 * sin(0.31 * t)],
      bank = (t) => [0.2 + 0.05 * sin(0.37 * t), 0.04 * sin(0.29 * t), 0.06 + 0.03 * sin(w * t - 0.6)];
    const lead = (v) => 0.6 - 0.96 * v ** 1.65,
      trail = (v) => -0.62 + 0.26 * v + 0.07 * sin(PI * v) - 0.05 * sin(TAU * v);
    const lift = (v, u, x, t) =>
      smooth(-0.06, 0.34, v) * (0.24 * sin(PI * v * 0.86) - 0.06 * v * v + 0.17 * v ** 5 + 0.19 * v ** 0.8 * (1 - v ** 3) * sin(PI * u)) +
      0.23 * v ** 1.5 * sin(w * t - 1.5 * v + 0.8 * x);
    const thick = (u, v) => 0.25 * exp(-((v / 0.2) ** 2)) * sin(PI * clamp(0.05 + 0.92 * u) ** 0.82) ** 0.7 + 0.05 * (1 - v) ** 0.7 * sin(PI * clamp(u) ** 0.7);
    const turn = (q, t) => {
      const p = spin(mul(q, S), bank(t));
      return [p[0] * TC + p[2] * TS, p[1], -p[0] * TS + p[2] * TC];
    };
    const raw = (u, s, t, face = 0) => {
      const v = abs(s),
        x = mix(lead(v), trail(v), u);
      return [x, lift(v, u, x, t) + face * thick(u, v) * (face > 0 ? 1 : 0.78), W * s * (1 - 0.05 * v * v)];
    };
    const put = (q, t) => add(hov(t), turn(q, t)),
      at = (u, s, t, face) => put(raw(u, s, t, face), t);
    // Oval section of the body: g runs once round it, starting at the shoulder.
    const girth = (u) => 0.205 * sin(PI * clamp(0.17 + 0.76 * u)) ** 0.6,
      skin = (u, g, t, k = 1) => {
        const c = cos(g),
          n = sin(g),
          q = raw(u, girth(u) * c, t, 0);
        q[1] += k * n * (n > 0 ? 0.2 : 0.165) * sin(PI * clamp(0.07 + 0.9 * u) ** 0.85) ** 0.65;
        return q;
      };
    const ribs = [5, 8, 12, 15][level];
    for (const z of [-1, 1]) {
      for (const u of [
        [0, 1],
        [0, 0.5, 1],
        [0, 0.36, 0.7, 1],
        [0, 0.3, 0.6, 0.82, 1],
      ][level])
        alive(F, (q, t) => at(u, z * mix(u === 0 || u === 1 ? 0 : 0.2, 1, q), t, u > 0 && u < 1 ? 1 : 0));
      for (let i = 0; i < ribs; i++) {
        const v = 0.24 + 0.72 * (i / (ribs - 1)) ** 1.05;
        alive(F, (u, t) => at(u, z * v, t, 1));
        if (level > 1 && i < 4) alive(F, (u, t) => at(u, z * v, t, -1));
      }
      // Head fins: two paddles that roll forward, down and in.
      const m = [0, -0.72, -z * 0.6],
        n = [0, z * 0.62, -0.76],
        l = [0.25, 0.27, 0.3, 0.32][level],
        hook = (u, k, t) => {
          const c = raw(0, z * 0.115, t, 0),
            g = 14;
          let x = 0,
            y = 0;
          for (let i = 0; i < g; i++) {
            const f = -0.15 + 2.2 * (((i + 0.5) / g) * u) ** 1.25 + 0.1 * sin(0.8 * t + z) * u;
            x += (cos(f) * u) / g;
            y += (sin(f) * u) / g;
          }
          const b = k * 0.068 * (1 - 0.72 * u) * (0.75 + 0.5 * sin(PI * min(1, u * 1.3))) * (level > 1 ? 1 : smooth(-0.02, 0.25, u));
          return put([c[0] - 0.02 + l * x, c[1] + m[1] * l * y + n[1] * b, c[2] + m[2] * l * y + n[2] * b], t);
        };
      for (const k of level > 1 ? [-1, 0, 1] : [-1, 1]) alive(F, (u, t) => hook(u, k, t));
      if (level > 1) for (const u of [0.4, 0.72, 1]) alive(F, (k, t) => hook(u, 2 * k - 1, t));
      // Eyes sit on the side of the head, just behind the fins.
      const eye = (t) => skin(0.14, z > 0 ? 0.5 : PI - 0.5, t),
        E = [0.05, 0.045, 0.046, 0.05][level];
      for (const [r, o] of [
        [1, 0.012],
        [0.55, 0.03],
      ])
        alive(F, (u, t) => put(add(eye(t), [E * r * cos(u * TAU), E * r * sin(u * TAU), z * o]), t));
      if (level > 1) {
        for (const h of [0.2, 0.75])
          alive(F, (u, t) =>
            put(
              add(eye(t), [
                E * 1.25 * cos(PI * (h * 0.3 + u * (1 - h * 0.6))),
                E * (0.35 + h * 0.75) * sin(PI * (h * 0.3 + u * (1 - h * 0.6))) + E * 0.35,
                z * 0.008,
              ]),
              t,
            ),
          );
      }
      F.dot([0, 0, 0], 1.7 - 0.2 * (3 - level), (p, t) => free(put(add(eye(t), [0.004, 0.004, z * 0.034]), t)));
      if (level > 1)
        for (let i = 0; i < 5; i++) alive(F, (u, t) => put(skin(0.32 + 0.055 * i + 0.02 * sin(PI * u), -PI / 2 + z * (0.3 + 0.5 * u), t, 1.02), t));
      if (level > 1)
        for (let i = 0; i < 16; i++) {
          const v = 0.2 + (0.74 * i) / 15;
          F.dot([0, 0, 0], 1.45 - 0.35 * v, (p, t, u, o) => {
            const g = 0.5 + 0.5 * sin(w * t - 3.2 * v);
            o[3] = 0.75 + 0.35 * g;
            o[4] = 0.34 + 0.4 * g * g;
            return free(at(0.7, z * v, t, 1.1));
          });
        }
    }
    // The body: closed hoops from the mouth to the root of the tail.
    const hoop = (u, g, t) => put(skin(u, g, t), t);
    for (const u of [
      [0.1, 0.6],
      [0.04, 0.35, 0.7],
      [0.02, 0.16, 0.32, 0.48, 0.64, 0.8],
      [0.02, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 0.94],
    ][level])
      alive(F, (q, t) => hoop(u, q * TAU, t));
    const g = [5, 6, 9, 11][level];
    for (let i = 0; i < g; i++) alive(F, (u, t) => hoop(mix(0.02, 1, u), (i * TAU) / g + PI / 2, t));
    const tail = once((t) => {
      const P = [];
      let p = raw(1, 0, t, 0),
        yaw = PI;
      for (let i = 0; i <= 20; i++) {
        const s = i / 20;
        P.push(p);
        yaw = PI + 0.5 * s * sin(0.75 * t - 3 * s) + 0.25 * s;
        const h = -0.1 - 0.35 * s + 0.22 * s * sin(w * t - 1.2 - 3.5 * s);
        p = add(p, mul([cos(yaw) * cos(h), sin(h), sin(yaw) * cos(h)], 1.25 / 20));
      }
      return P;
    });
    const bone = (u, t) => {
      const P = tail(t),
        x = u * 20,
        i = min(19, floor(x));
      return lerp(P[i], P[i + 1], x - i);
    };
    for (let k = 0; k < (level ? 3 : 1); k++)
      alive(F, (u, t) => put(add(bone(u, t), [0, 0.032 * (1 - u) ** 1.4 * cos((k * TAU) / 3), 0.032 * (1 - u) ** 1.4 * sin((k * TAU) / 3)]), t));
    if (level > 1) alive(F, (u, t) => put(add(bone(0.06 + 0.1 * u, t), [-0.03 * u, 0.075 * sin(PI * u ** 1.5), 0]), t));
    if (level > 1) F.ground(0.95, 0.62, 3, 0.24);
    return F.build({ turn: 0.45 });
  }
  NEW["creature-tide-ray"] = { sprout: () => ray(0), medium: () => ray(1), specimen: () => ray(2), landmark: () => ray(3) };

  /* Button snail: the shell winds the same way as before, its whorls touch, and the body comes out of its mouth. */
  function snail(level) {
    const F = new Fig(81),
      S = [0.36, 0.62, 0.92, 1][level],
      w = 0.76,
      turns = [1.5, 2.2, 3, 3.1][level],
      lip = -PI / 2 - 0.16,
      R1 = w * 1.0,
      A = [0.06, 0.45, 0],
      C = [A[0] - R1 * cos(lip), A[1] - R1 * sin(lip), 0],
      OM = TAU / 7.5;
    const stretch = (t) => 0.5 - 0.5 * cos(OM * t),
      reach = (x, t) => 0.13 * stretch(t) * smooth(-1.1, 1.1, x),
      scale = (p) => mul(p, S);
    const pitch = (t) => 0.03 * sin(OM * t + 0.6);
    const shell = (q, g, t, k = 1) => {
      const a = lip + turns * TAU * (q - 1),
        r = w * (0.06 + 0.94 * q * q),
        tb = w * (0.035 + 0.3 * q ** 1.7) * (1 + 0.1 * smooth(0.955, 1, q)) * (1 + 0.018 * cos(turns * 22 * q * PI)) * k,
        o = [cos(a), sin(a), 0],
        c = [C[0] + r * o[0], C[1] + r * o[1], w * 0.34 * (q - 1)],
        p = [c[0] + o[0] * tb * cos(g), c[1] + o[1] * tb * cos(g), c[2] + tb * sin(g)],
        d = sub(p, A),
        h = pitch(t),
        x = d[0] * cos(h) - d[1] * sin(h),
        y = d[0] * sin(h) + d[1] * cos(h);
      return scale([A[0] + x + reach(A[0], t), A[1] + y, d[2]]);
    };
    const lines = [6, 8, 10, 12][level],
      cuts = [
        [0.12, 0.6, 1],
        [0.08, 0.45, 0.75, 1],
        [0.05, 0.34, 0.56, 0.75, 0.88, 1],
        [0.05, 0.34, 0.54, 0.7, 0.82, 0.92, 1],
      ][level];
    for (let i = 0; i < lines; i++) for (let c = 1; c < cuts.length; c++) alive(F, (u, t) => shell(mix(cuts[c - 1], cuts[c], u), (i * TAU) / lines, t));
    const hoops = [6, 12, 24, 34][level];
    for (let i = 0; i < hoops; i++) {
      const q = 1 - 0.8 * (i / hoops) ** 1.15;
      alive(F, (u, t) => shell(q, u * TAU, t));
    }
    if (level > 1) alive(F, (u, t) => shell(1, u * TAU, t, 1.07));
    // Rows are x, half width, top, underside. The foot runs under the shell; the neck starts inside its mouth.
    const foot = table([
        [-1.22, 0.004, 0.03, 0],
        [-1.0, 0.1, 0.085, 0],
        [-0.62, 0.2, 0.16, 0],
        [-0.2, 0.265, 0.19, 0],
        [0.2, 0.28, 0.17, 0],
      ]),
      neck = table([
        [-0.02, 0.17, 0.6, 0],
        [0.16, 0.235, 0.55, 0],
        [0.4, 0.23, 0.4, 0],
        [0.64, 0.18, 0.345, 0.004],
        [0.84, 0.14, 0.41, 0.06],
        [1.0, 0.115, 0.5, 0.18],
        [1.11, 0.08, 0.51, 0.28],
        [1.155, 0.01, 0.43, 0.37],
      ]);
    const skin = (row, a, t) => {
      const x = row[0],
        s = sin(a),
        c = cos(a),
        wv = 0.012 * sin(9 * x - 1.5 * t) * (1 - smooth(0.5, 0.8, x));
      return scale([
        x + reach(x, t),
        row[3] + (row[2] - row[3]) * abs(s) ** 0.85 + (1 - abs(s)) * (0.012 + max(0, wv)) + 0.018 * smooth(0.5, 1.1, x) * sin(OM * t - 0.5),
        row[1] * c * (1 + 0.1 * (1 - abs(s)) * (row[3] < 0.02 ? 1 : 0)) + 0.035 * smooth(0.4, 1.1, x) * sin(0.4 * t),
      ]);
    };
    const n = [4, 6, 8, 10][level];
    for (const [f, m] of [
      [foot, [3, 5, 7, 9][level]],
      [neck, [4, 6, 9, 11][level]],
    ]) {
      for (let i = 0; i <= n; i++) alive(F, (u, t) => skin(f(u), (i * PI) / n, t));
      for (let i = f === foot ? 1 : 1; i < m; i++) alive(F, (u, t) => skin(f(i / m), u * PI, t));
    }
    for (const u0 of level > 1 ? [0.6, 0.72, 0.84, 0.94] : [0.75])
      alive(F, (u, t) => {
        const r = neck(u0),
          a = skin(r, 0, t),
          b = skin(r, PI, t),
          p = lerp(a, b, u);
        return [p[0], p[1] - S * 0.035 * sin(PI * u), p[2]];
      });
    // Mantle: a soft frill just inside the lip.
    if (level > 0)
      for (const [k, o] of level > 1
        ? [
            [0.9, 0.035],
            [0.97, 0.015],
          ]
        : [[0.92, 0.02]])
        alive(F, (u, t) => {
          const p = shell(1, u * TAU, t, k * (1 + 0.035 * sin(9 * u * TAU + k * 20)));
          return [p[0] + S * (o + 0.012 * sin(9 * u * TAU)), p[1], p[2]];
        });
    for (const z of [-1, 1]) {
      const f = once((t) => {
        const dn = 1 - 0.55 * exp(-(((frac(t / 13 + (z > 0 ? 0.06 : 0)) * 13 - 6) / 0.5) ** 2)),
          l = [0.36, 0.44, 0.56, 0.62][level] * dn,
          b = skin([1.02, 0.115, 0.5, 0.18], PI / 2 - z * 0.6, t),
          g = 0.07 * sin(0.6 * t + z),
          e = add(b, scale([l * 0.72, l * (0.72 + 0.06 * z), z * (0.13 + g)]));
        return quad(b, add(b, scale([l * 0.5, l * 0.1, z * 0.03])), e);
      });
      for (let k = 0; k < 3; k++) alive(F, (u, t) => add(f(t)(u), polar((k * TAU) / 3, S * (0.026 * (1 - u) + 0.012), 0)));
      for (let k = 0; k < (level > 1 ? 3 : 1); k++)
        alive(F, (u, t) => {
          const c = f(t)(1),
            a = u * TAU,
            q = (k * PI) / 3;
          return add(c, scale(mul([cos(a) * cos(q), sin(a), cos(a) * sin(q)], 0.034)));
        });
      F.dot([0, 0, 0], 1.6, (p, t) => free(add(f(t)(1), scale([0.02, 0.01, 0]))));
      if (level)
        alive(F, (u, t) => {
          const b = skin([1.11, 0.08, 0.49, 0.28], PI / 2 - z * 0.9, t);
          return add(b, scale([0.17 * u, -0.02 - 0.1 * u * u + 0.015 * u * sin(1.1 * t + z), z * 0.07 * u]));
        });
    }
    if (level > 1) {
      for (let i = 0; i < 14; i++) F.dot([0, 0, 0], 0.95 + 0.3 * (i % 2), (p, t) => free(shell(1, (i * TAU) / 14, t, 1.07)));
      F.on(-1, () => {
        for (let j = 0; j < 3; j++) {
          const k = 1 + 0.2 * j;
          F.strand((t) => {
            const a = TAU * (0.03 + 0.94 * t) + 0.5 * j,
              r = k * (1 + 0.05 * sin(5 * a + j));
            return [S * (-0.06 + 1.12 * r * cos(a)), 0.008, S * 0.46 * r * sin(a)];
          });
        }
      });
    }
    return F.build();
  }
  NEW["creature-button-snail"] = { sprout: () => snail(0), medium: () => snail(1), specimen: () => snail(2), landmark: () => snail(3) };

  /* Lotus: pads on tall stalks, a bloom, a bud and a seed pod standing in still water. */
  function lotus(level) {
    const F = new Fig(57),
      full = level === 3,
      land = full ? 1 : 0;
    const stalk = (p, c, r = 0.017, bow = 0.1) => {
      const f = quad(p, add(lerp(p, c, 0.55), [bow, 0.05, -bow * 0.6]), c),
        T = F.trunk(f, () => r, 3, { flex: 0.05, twist: 2 });
      F.on(-1, () => {
        for (const k of level > 1 ? [0.05, 0.1] : [0.05]) F.loop(add(p, [0, 0.006, 0]), [1, 0, 0], [0, 0, 1], k);
      });
      return T;
    };
    const pad = (T, c, r, dir, tilt, { bowl = 0.2, veins = 16, k = 0 } = {}) => {
      const ax = norm(polar(dir, tilt, 1)),
        u = side(ax),
        v = cross(u, ax),
        at = (q, a) =>
          combo(
            c,
            u,
            r * q * cos(a) * (1 + 0.035 * sin(3 * a + k) + 0.02 * sin(7 * a + 2 * k)),
            v,
            r * q * sin(a) * (1 + 0.035 * sin(3 * a + k) + 0.02 * sin(7 * a + 2 * k)),
            ax,
            r * (bowl * q * q - 0.1 * q ** 7 + q ** 3 * (0.06 * sin(3 * a + 2 * k) + 0.035 * sin(5 * a + k))),
          ),
        b = T ? F.joint(c, ax, r, 0.05, { parent: T.b, hinge: 0.7 }) : -1;
      F.on(b, () => {
        for (const h of [0, 0.5]) F.strand((s) => at(1, (h + s / 2) * TAU));
        if (level > 1) F.strand((s) => at(0.985, s * TAU));
        F.strand((s) => at(0.07, s * TAU));
        for (let i = 0; i < veins; i++) {
          const a = (i * TAU) / veins + 0.1 * sin(5 * i + k);
          F.strand((s) => at(mix(0.07, 0.99, s), a));
          if (level > 1) for (const z of [-1, 1]) F.strand((s) => at(mix(0.56, 0.95, s), a + z * ((0.36 * TAU) / veins) * s ** 0.8));
        }
      });
      return { at, b, c };
    };
    const floater = (c, r, a0, k) => {
      const n = level > 1 ? 13 : 8,
        gap = 0.2,
        at = (q, s) => {
          const a = a0 + gap + s * (TAU - 2 * gap);
          return add(c, polar(a, r * q * (1 + 0.03 * sin(4 * a + k)), 0.012 + 0.03 * r * q ** 8 * (1 + sin(3 * a))));
        };
      F.on(-1, () => {
        F.strand((s) => at(1, s * 0.5));
        F.strand((s) => at(1, 0.5 + s * 0.5));
        for (let i = 0; i <= n; i++) F.strand((s) => at(s, i / n));
      });
    };
    // a is the angle from the axis at the base, b how much it changes on the way to the tip.
    const petal =
      (O, ang, l, w, a, b, r0, fold = 0.5) =>
      (t, k) => {
        const g = a + b * t,
          B = abs(b) < 0.02 ? 0.02 : b,
          r = r0 + (l * (cos(a) - cos(a + B * t))) / B,
          z = (l * (sin(a + B * t) - sin(a))) / B,
          h = w * 1.95 * clamp(t) ** 0.55 * clamp(1 - t) ** 0.78,
          n = fold * h * k * k;
        return O(ang, r - cos(g) * n, z + sin(g) * n, h * k * (1 - 0.08 * k * k));
      };
    const flower = (T, ax, r, whorls, open = 0) => {
      const c = T.f(1),
        u = side(ax),
        v = cross(u, ax),
        O = (a, q, z, tan) => combo(c, u, r * (q * cos(a) - tan * sin(a)), v, r * (q * sin(a) + tan * cos(a)), ax, r * z),
        b = F.joint(c, ax, r, 0.035, { parent: T.b, hinge: 0.8 });
      F.on(b, () =>
        whorls.forEach(([n, l, w, a, bend, ph], j) => {
          for (let i = 0; i < n; i++) {
            const ang = ph + (i * TAU) / n,
              d = 1 + 0.05 * sin(5 * i + j),
              make = (t) => petal(O, ang, l * d, w, a * (1 + open * (0.5 + 0.16 * j) * sin(0.22 * t - 0.5 * j + 0.15 * i)), bend, 0.05);
            const P = make(0),
              put = (g, h) => F.strand((s) => g(P, s), open ? (p, t, s) => g(h(t), s) : undefined),
              hold = once(make);
            put((q, s) => (s < 0.5 ? q(2 * s, 1) : q(2 - 2 * s, -1)), hold);
            put((q, s) => q(s, 0), hold);
            if (level) for (const k of level > 2 ? [-0.62, -0.32, 0.32, 0.62] : [-0.5, 0.5]) put((q, s) => q(mix(0.03, 0.93, s), k), hold);
          }
        }),
      );
      return { O, b };
    };
    const pod = (O, b, r, h, n, drop = 0) =>
      F.on(b, () => {
        const at = (a, q) => O(a, mix(0.03, r, q ** 0.62) * (1 + 0.04 * q * cos(9 * a)), drop + h * q, 0);
        for (let i = 0; i < 9; i++) F.strand((s) => at((i * TAU) / 9, s));
        for (const q of [0.35, 0.7, 1]) F.strand((s) => at(s * TAU, q));
        F.strand((s) => O(s * TAU, r * 0.82, drop + h * 1.05, 0));
        for (let i = 0; i < n; i++) {
          const a = i * GOLD,
            q = r * 0.68 * Math.sqrt((i + 0.4) / n),
            c = O(a, q, drop + h * 1.07, 0),
            e = O(a, q + 0.001, drop + h * 1.07, 0),
            f = O(a, q, drop + h * 1.07 + 0.001, 0),
            g = norm(sub(e, c)),
            ax = norm(sub(f, c)),
            t = cross(ax, g),
            m = len(sub(O(0, r, 0, 0), O(0, 0, 0, 0))) * 0.115;
          F.loop(c, g, t, m);
          F.dot(add(c, mul(ax, m * 0.4)), 1.1);
        }
      });

    if (level === 0) {
      const T = stalk([0.02, 0, 0], [0.0, 0.46, 0.02], 0.01, 0.04),
        P = petal((a, q, z, tan) => add(T.f(1), [q * cos(a) - tan * sin(a), z, q * sin(a) + tan * cos(a)]), 0, 0.3, 0.1, 0.1, 0.1, 0);
      F.on(T.b, () => {
        for (const z of [-1, 1])
          for (const m of [1, 0.55])
            F.strand((s) => {
              const y = s * 0.3,
                k = sin(PI * 0.96 * s) ** 0.8,
                a = 2.6 * m * (1 - 0.5 * s);
              return add(T.f(1), [z * 0.06 * k * sin(a), y - 0.04 * k * m, 0.05 * k * (1 - cos(a))]);
            });
        F.strand((s) => add(T.f(1), [0, 0.3 * s, 0]));
      });
      floater([0.12, 0, 0.16], 0.2, 2.4, 1);
      return F.build();
    }

    const whorls = [
      null,
      [
        [4, 0.62, 0.19, 0.62, -0.95, 0],
        [3, 0.58, 0.17, 0.45, -0.72, 0.5],
      ],
      [
        [7, 0.92, 0.2, 1.5, -0.95, 0],
        [7, 0.86, 0.2, 1.02, -0.82, 0.45],
      ],
      [
        [8, 1, 0.205, 1.72, -0.95, 0],
        [8, 0.96, 0.205, 1.28, -0.88, 0.39],
        [7, 0.86, 0.19, 0.88, -0.72, 0.2],
        [5, 0.7, 0.165, 0.52, -0.5, 0.6],
      ],
    ][level];
    const bud = (T, r, tilt) =>
      flower(
        T,
        tilt,
        r,
        [
          [4, 1, 0.3, 0.62, -1.18, 0.3],
          [3, 0.98, 0.24, 0.42, -0.84, 0],
        ].slice(0, level > 1 ? 2 : 1),
      );
    if (level === 1) {
      pad(stalk([-0.12, 0, 0.05], [-0.24, 0.52, 0.1], 0.012, -0.05), [-0.24, 0.52, 0.1], 0.3, 2.4, 0.25, { veins: 11, k: 1 });
      const T = stalk([0.06, 0, 0], [0.12, 0.84, -0.02], 0.012, 0.05);
      flower(T, norm([0.12, 1, 0.04]), 0.3, whorls);
      floater([0.25, 0, 0.22], 0.2, 0.6, 2);
      return F.build();
    }

    const M = stalk([0.04, 0, -0.02], full ? [0.1, 1.62, 0.02] : [0.08, 1.2, 0.02], 0.02, -0.1),
      B = flower(M, norm([0.2, 1, 0.16]), full ? 0.52 : 0.42, whorls, land * 0.1);
    pod(B.O, B.b, 0.17, 0.24, full ? 9 : 6, 0.02);
    F.on(B.b, () => {
      const n = full ? 30 : 14;
      for (let i = 0; i < n; i++) {
        const a = i * GOLD,
          l = 0.2 + 0.06 * sin(3 * i);
        F.strand((s) => B.O(a, 0.06 + 0.2 * s * s + 0.06 * s, 0.02 + l * s * (1.25 - 0.3 * s), 0.02 * sin(5 * s + i)));
        F.dot(
          B.O(a, 0.32, 0.02 + l * 0.95, 0.02 * sin(5 + i)),
          0.95,
          full
            ? (p, t, _, o) => {
                const g = max(0, sin(0.5 * t - a));
                o[3] = 0.8 + 0.3 * g;
                o[4] = 0.3 * g ** 6;
              }
            : undefined,
        );
      }
    });
    const PD = full
      ? [
          [-0.62, 1.16, 0.3, 0.6, 2.7, 0.34, 0],
          [0.66, 0.86, 0.34, 0.54, 0.4, 0.32, 1.7],
          [-0.16, 0.52, 0.74, 0.42, 1.4, 0.36, 3.1],
          [0.36, 1.22, -0.62, 0.46, -1.1, 0.3, 4.4],
        ]
      : [
          [-0.5, 0.82, 0.24, 0.48, 2.7, 0.32, 0],
          [0.5, 0.56, 0.3, 0.4, 0.5, 0.34, 1.7],
        ];
    const pads = PD.map(([x, y, z, r, dir, tilt, k]) =>
      pad(stalk([x * 0.42, 0, z * 0.42], [x, y, z], 0.017, 0.06 * sign(-x)), [x, y, z], r, dir, tilt, { k, veins: full ? 16 : 13 }),
    );
    bud(stalk([0.2, 0, 0.1], full ? [0.52, 1.5, 0.3] : [0.36, 1.04, -0.3], 0.014, 0.08), full ? 0.3 : 0.24, norm([0.28, 1, 0.1]));
    floater([0.62, 0, 0.72], full ? 0.3 : 0.24, 0.7, 1);
    if (full) {
      floater([-0.78, 0, 0.62], 0.26, 2.2, 3);
      floater([-0.6, 0, -0.62], 0.32, 4.1, 5);
      const Q = stalk([-0.12, 0, -0.12], [-0.5, 1.52, -0.42], 0.014, -0.06),
        ax = norm([-0.62, 0.72, -0.1]),
        u = side(ax),
        v = cross(u, ax),
        b = F.joint(Q.f(1), ax, 0.3, 0.05, { parent: Q.b, hinge: 0.8 });
      pod((a, q, z, tan) => combo(Q.f(1), u, 0.5 * (q * cos(a) - tan * sin(a)), v, 0.5 * (q * sin(a) + tan * cos(a)), ax, 0.5 * z), b, 0.34, 0.42, 11);
      // A bead of dew rolls in each bowl, then runs off the edge and rings the water.
      pads.slice(0, 3).forEach((p, j) => {
        const [x, y, z, r, dir] = PD[j],
          a0 = -dir,
          rim = p.at(1, a0),
          period = 17,
          seat = (t, s) => {
            const g = smooth(8.5, 11, s);
            return p.at(mix(0.2 + 0.08 * sin(0.7 * t + j), 1, g ** 1.6), mix(0.6 * sin(0.42 * t + 2 * j) * 2 + a0, a0, smooth(7, 9.5, s)));
          },
          ph = j / 3 + 0.1,
          drop = Math.sqrt(rim[1] / 1.6);
        F.on(p.b, () =>
          F.dot(p.at(0.2, a0), 2.1, (q, t, _, o) => {
            const c = cycle(t, period, ph, 11 + drop),
              f = c.s - 11;
            o[3] = c.on ? smooth(0, 0.12, c.q) : 0;
            o[4] = 0.45 * o[3];
            if (f <= 0) return seat(t, c.s);
            return shifted(rim, [0, -1.6 * f * f, 0]);
          }),
        );
        F.on(-1, () => {
          for (const h of [0, 0.5])
            for (const e of [1, 0.6])
              F.strand(
                (s) => [rim[0], 0.008, rim[2]],
                (q, t, s) => {
                  const c = cycle(t, period, ph, 11 + drop),
                    g = c.on ? 0 : clamp((c.s - (1 - e) * 0.9) / 3.2),
                    span = 0.5 * (1 - g ** 3),
                    m = 0.3 * e * g ** 0.7 * (g < 1 ? 1 : 0);
                  return free([rim[0] + m * cos((h + (s - 0.5) * span) * TAU), 0.008, rim[2] + m * sin((h + (s - 0.5) * span) * TAU)]);
                },
              );
        });
      });
    }
    F.ground(full ? 1.05 : 0.72, full ? 0.92 : 0.62, 2, 0.16, 0.04);
    return F.build();
  }
  NEW.sporeFountain = { sprout: () => lotus(0), medium: () => lotus(1), specimen: () => lotus(2), landmark: () => lotus(3) };
})();

(() => {
  const {
      TAU,
      GOLD,
      add,
      sub,
      mul,
      cross,
      norm,
      lerp,
      clamp,
      mix,
      smooth,
      polar,
      UP,
      frac,
      combo,
      spin,
      quad,
      spline,
      tangent,
      side,
      frames,
      Fig,
      free,
      shifted,
      cycle,
      len,
    } = R,
    { sin, cos, PI, exp, abs, min, max, floor, sqrt, sign, atan2, log } = Math;
  const once = (f) => {
    let at = NaN,
      v;
    return (t) => (t === at ? v : ((at = t), (v = f(t))));
  };
  const edge = (q, s) => (s < 0.5 ? q(2 * s, 1) : q(2 - 2 * s, -1));
  // Axis frame for a flower head: O(angle, radius, height, sideways).
  const head = (c, ax, r) => {
    const u = side(ax),
      v = cross(u, ax);
    return (a, q, z = 0, tan = 0) => combo(c, u, r * (q * cos(a) - tan * sin(a)), v, r * (q * sin(a) + tan * cos(a)), ax, r * z);
  };
  // a is the angle from the axis at the base, b how much it changes on the way to the tip.
  const petal =
    (O, ang, l, w, a, b, r0, { fold = 0.4, z0 = 0, tip = 0.8, base = 0.5 } = {}) =>
    (t, k) => {
      const g = a + b * t,
        B = abs(b) < 0.02 ? 0.02 : b,
        r = r0 + (l * (cos(a) - cos(a + B * t))) / B,
        z = z0 + (l * (sin(a + B * t) - sin(a))) / B,
        h = w * 1.9 * clamp(t) ** base * clamp(1 - t) ** tip,
        n = fold * h * k * k;
      return O(ang, r - cos(g) * n, z + sin(g) * n, h * k);
    };

  /* Sunflower. The seeds follow two sets of spirals, and the head slowly turns with the light. */
  function sunflower(level) {
    const F = new Fig(101),
      full = level === 3,
      H = [0.46, 1.0, 1.7, 2.15][level],
      R0 = [0.0, 0.2, 0.36, 0.44][level];
    const T = F.trunk(
      spline([
        [0, 0, 0],
        [0.05 * H, 0.32 * H, 0.02],
        [-0.015 * H, 0.68 * H, 0.03],
        [0.04 * H, 0.93 * H, 0.02],
        [0.13 * H, H, 0.05],
      ]),
      (t) => [0.014, 0.02, 0.03, 0.036][level] * (1.1 - 0.4 * t),
      [3, 4, 5, 6][level],
      { flex: 0.045 },
    );
    const leaf = (P, u, a, l) => {
      const p = P.f(u),
        e = add(p, polar(a, l * 0.42, l * 0.3)),
        f = quad(p, add(p, polar(a, l * 0.16, l * 0.24)), e),
        b = F.joint(p, sub(e, p), l * 0.5, 0.08, { parent: P.b });
      F.on(b, () => {
        F.strand(f);
        if (level > 1) F.strand((t) => add(f(t), [0, -0.012 * (1 - t), 0]));
        F.leaf(e, polar(a, 1, 0.12), l, l * 0.36, {
          curl: -0.42,
          fold: -0.12,
          veins: level > 1 ? 5 : 3,
          flex: 0.16,
          shape: (t) => sin(PI * t ** 0.6) ** 0.85 * (1 - 0.12 * t),
        });
      });
    };
    const n = [2, 4, 6, 7][level];
    for (let i = 0; i < n; i++) {
      const q = i / max(1, n - 1);
      leaf(
        T,
        mix(level ? 0.14 : 0.9, level ? 0.74 : 0.97, q),
        level ? i * GOLD + 0.4 : i * PI + 0.5,
        mix(level ? 0.5 : 0.24, level ? 0.3 : 0.24, q) * H ** 0.55,
      );
    }
    const flower = (P, ax, r, { k = 1, own } = {}) => {
      const c = P.f(1),
        O = head(add(c, mul(ax, r * 0.22)), ax, r),
        b = F.joint(c, ax, r, 0.02, { parent: P.b, hinge: 1, own }),
        m = level === 1 ? 13 : 21;
      F.on(b, () => {
        for (let i = 0; i < 13; i++) {
          const a = (i * TAU) / 13;
          F.strand((t) => O(a, mix(0.07, 0.62, t ** 0.7), mix(-0.24, -0.02, t ** 2)));
          if (level > 1) {
            const g = petal(O, a, 0.42, 0.07, 1.9, -0.5, 0.5, { z0: -0.131 });
            F.strand((s) => edge(g, s));
          }
        }
        for (const [j, l, a, z] of [
          [0, 0.78, 1.42, 0],
          [1, 0.7, 1.12, 0.03],
        ].slice(0, level > 1 ? 2 : 1))
          for (let i = 0; i < m; i++) {
            const g = petal(
                O,
                ((i + j * 0.5) * TAU) / m + 0.03 * sin(7 * i),
                l * (1 + 0.08 * sin(5 * i + j)),
                level === 1 ? 0.11 : 0.088,
                a + 0.1 * sin(3 * i),
                0.3 + 0.16 * sin(4 * i + 1),
                0.58,
                { z0: z, tip: 0.7 },
              ),
              fx = full ? (p, t) => shifted(p, mul(ax, r * 0.022 * sin(0.9 * t + i * 0.9 + j) * smooth(0.6 * r, 1.4 * r, len(sub(p, c))))) : undefined;
            F.strand((s) => edge(g, s), fx);
            if (level > 1) F.strand((t) => g(t, 0), fx);
          }
        const dome = (q) => 0.13 * (1 - (q / 0.6) ** 2) + 0.035 * sin(PI * clamp(q / 0.6));
        F.strand((s) => O(s * TAU, 0.6, dome(0.6)));
        F.strand((s) => O(s * TAU, 0.57, dome(0.57)));
        if (level > 1) {
          for (const [q, w] of k < 1
            ? [
                [13, 1.5],
                [8, -0.95],
              ]
            : [
                [21, 1.5],
                [13, -0.95],
              ])
            for (let i = 0; i < q; i++)
              F.strand((t) => {
                const e = mix(0.15, 0.585, t);
                return O((i * TAU) / q + w * log(e / 0.6), e, dome(e));
              });
          F.strand((s) => O(s * TAU, 0.15, dome(0.15)));
        }
        const d = [0, 20, 60, 110][level] * k;
        for (let i = 0; i < d; i++) {
          const q = 0.57 * sqrt((i + 0.5) / d);
          F.dot(
            O(i * GOLD, q, dome(q) + 0.012),
            0.95,
            full
              ? (p, t, _, o) => {
                  const g = max(0, sin(0.55 * t - 5 * q));
                  o[3] = 0.7 + 0.5 * g;
                  o[4] = i % 3 ? 0 : 0.4 * g ** 8;
                }
              : undefined,
          );
        }
      });
    };
    const bud = (P, ax, r) => {
      const O = head(P.f(1), ax, r),
        b = F.joint(P.f(1), ax, r, 0.04, { parent: P.b, hinge: 0.8 });
      F.on(b, () => {
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 9; i++) {
            const g = petal(O, ((i + j * 0.5) * TAU) / 9, 1.1 - 0.15 * j, 0.26, 1.5 - 0.3 * j, -2.1, 0.04);
            F.strand((s) => edge(g, s));
            F.strand((t) => g(t, 0));
          }
      });
    };
    const face = norm([0.72, 0.5, 0.34]);
    if (level > 0) flower(T, face, R0, { own: full ? (t) => [0.05 * sin(0.21 * t), 0.2 * sin(0.15 * t), 0.07 * sin(0.19 * t + 1)] : undefined });
    if (full) {
      const to = (u, d) => {
          const [U, V] = T.F(u);
          return atan2(V[0] * d[0] + V[2] * d[2], U[0] * d[0] + U[2] * d[2]);
        },
        A = F.limb(T, 0.42, { roll: to(0.42, [-0.8, 0, 0.6]), angle: 0.78, length: 0.82, lift: 0.35, w: 0.7, ribs: 4, flex: 0.05, taper: 0.35 }),
        B = F.limb(T, 0.6, { roll: to(0.6, [0.3, 0, -1]), angle: 0.6, length: 0.5, lift: 0.5, w: 0.6, ribs: 3, flex: 0.06, taper: 0.35 });
      leaf(A, 0.5, 3.4, 0.36);
      flower(A, norm([-0.62, 0.62, 0.4]), 0.27, { k: 0.6 });
      bud(B, norm([0.35, 1, -0.2]), 0.15);
      F.motes(14, [0.9, 1.0, 2.6], { r: 0.9, glow: 0.5 });
    }
    return F.build();
  }
  FRESH.sunflower = { make: sunflower };

  /* Monstera. Split leaves on long stalks, holes along the midrib, one new leaf unrolling. */
  function monstera(level) {
    const F = new Fig(113),
      full = level === 3,
      H = [0.22, 0.7, 1.45, 1.95][level];
    const T = F.trunk(
      spline([
        [0, 0, 0],
        [0.036 * H, H * 0.3, 0.02 * H],
        [-0.028 * H, H * 0.62, -0.015 * H],
        [0.03, H, 0.02],
      ]),
      (t) => [0.014, 0.022, 0.032, 0.036][level] * (1.05 - (level ? 0.45 : 0.9) * t),
      [3, 4, 5, 6][level],
      { flex: 0.025, twist: 1 },
    );
    const rim = spline([
      [0, 0.015, 0],
      [-0.1, 0.08, 0],
      [-0.17, 0.2, 0],
      [-0.13, 0.33, 0],
      [0, 0.43, 0],
      [0.16, 0.47, 0],
      [0.33, 0.45, 0],
      [0.5, 0.39, 0],
      [0.66, 0.3, 0],
      [0.81, 0.19, 0],
      [0.93, 0.08, 0],
      [1.03, 0, 0],
    ]);
    const leaf = (u, a, pet, l, { cuts = 5, holes = 3, e0 = 0.35, k = 1.5, open } = {}) => {
      const p0 = T.f(u),
        p1 = add(p0, polar(a, 0.62 * pet, 0.74 * pet)),
        f = quad(p0, add(p0, polar(a, 0.16 * pet, 0.52 * pet)), p1),
        b = F.joint(p0, sub(p1, p0), pet, 0.06, { parent: T.b }),
        S = polar(a + PI / 2),
        out = polar(a),
        b2 = F.joint(p1, polar(a, 1, 0.1), l, 0.1, { parent: b, hinge: 0.45 });
      const at = (t, v, r = 0.55) => {
        const h = e0 - k * t,
          x = (l * (sin(e0) - sin(h))) / k,
          y = (l * (cos(h) - cos(e0))) / k,
          q = v * r,
          s = abs(r) < 0.01 ? v : sin(q) / r,
          d = abs(r) < 0.01 ? 0 : (1 - cos(q)) / r;
        return [p1[0] + out[0] * (x + l * d * sin(h)) + S[0] * l * s, p1[1] + y - l * d * cos(h), p1[2] + out[2] * (x + l * d * sin(h)) + S[2] * l * s];
      };
      const put = (fn) =>
        open
          ? F.strand(
              (s) => fn(s, open(0)),
              (p, t, s) => fn(s, open(t)),
            )
          : F.strand((s) => fn(s, 0.55 + 0.5 * abs(sin(3 * a))));
      F.on(b, () => {
        F.strand(f);
        F.strand((t) => add(f(t), add(mul(S, 0.014 * (1 - 0.4 * t)), [0, -0.006, 0])));
        if (level > 1) F.strand((t) => add(f(t), mul(S, -0.014 * (1 - 0.4 * t))));
      });
      F.on(b2, () => {
        put((s, r) => at(s, 0, r));
        if (level > 1) put((s, r) => at(s * 0.7, 0.008 * (1 - s), r));
        for (const z of [-1, 1]) {
          const cut = (j) => 0.3 + (0.52 * (j + 0.5)) / cuts,
            pts = [0, 0.09, 0.17, 0.24].map((s) => rim(s));
          for (let j = 0; j < cuts; j++) {
            const s = cut(j),
              w = 0.012 + 0.004 * (j % 2),
              q = rim(s),
              d = 0.62 - (0.1 * abs(j - 1.5)) / 2;
            pts.push(rim(s - w), [q[0] - 0.1 * d - 0.02, q[1] * (1 - d), 0], rim(s + w));
            const e = j < cuts - 1 ? cut(j + 1) : 1;
            for (const m of [0.3, 0.52, 0.74]) pts.push(rim(mix(s, e, m)));
          }
          const drawn = pts.length;
          while (pts.length < 40) pts.push(rim(cuts ? 1 : mix(0.24, 1, (pts.length - drawn + 1) / (40 - drawn))));
          const P = pts.slice(0, 39).concat([rim(1)]),
            pick = (s) => P[Math.round(s * 39)];
          put((s, r) => {
            const q = pick(s);
            return at(q[0], z * q[1], r);
          });
          const veins = cuts ? cuts + 1 : 4;
          for (let j = 0; j < veins; j++) {
            const s = cuts ? (j === 0 ? 0.2 : j === veins - 1 ? 0.89 : (cut(j - 1) + cut(j)) / 2) : 0.2 + 0.18 * j,
              q = rim(s),
              t0 = max(0, q[0] - 0.2 + (0.06 * j) / veins);
            put((x, r) => at(mix(t0, q[0], x ** 1.15), z * q[1] * 0.95 * x, r));
          }
          if (level > 1)
            for (let j = 0; j < holes; j++) {
              const q = rim(cut(j)),
                t0 = q[0] - 0.13,
                v0 = 0.085 + 0.012 * (j % 2);
              put((x, r) => at(t0 + 0.034 * cos(x * TAU) + 0.014 * sin(x * TAU), z * (v0 + 0.034 * sin(x * TAU)), r));
            }
        }
      });
      if (full && !open && l > 0.55) {
        const i = floor(a * 10);
        const drop = once((t) => {
            const c = cycle(t, 15, frac(i * 0.37), 9.5),
              y = max(0, c.s - 7.8),
              p = at(mix(0.35, 1.02, smooth(0, 7.6, c.s) ** 1.6), 0);
            return {
              p,
              k: c.on ? smooth(0, 0.8, c.s) * (1 - smooth(9, 9.5, c.s)) * smooth(0.02, 0.12, p[1] - 0.8 * y * y) : 0,
              y: -0.8 * y * y,
              l: 1 + 0.35 * smooth(0, 0.5, y),
            };
          }),
          R0 = 0.019;
        F.on(b2, () => {
          for (const h of [0, PI / 2])
            F.strand(
              () => at(0.5, 0),
              (_, t, s) => {
                const d = drop(t),
                  g = s * TAU,
                  x = R0 * d.k * sin(g) * sin(g / 2) ** 1.4;
                return shifted(d.p, [x * cos(h), d.y + R0 * d.k * d.l * (0.9 + 1.35 * cos(g)), x * sin(h)]);
              },
            );
          F.dot(at(0.5, 0), 1.05, (p, t, _, o) => {
            const d = drop(t);
            o[3] = d.k;
            o[4] = 0.35 * d.k;
            return shifted(d.p, [0, d.y - 0.1 * R0, 0]);
          });
        });
      }
    };
    if (level === 0) {
      leaf(0.62, 0.5, 0.2, 0.27, { cuts: 0, holes: 0 });
      leaf(0.98, 3.5, 0.15, 0.2, { cuts: 0, holes: 0, e0: 0.7 });
      return F.build();
    }
    const N = [0, 4, 6, 9][level];
    for (let i = 0; i < N; i++) {
      const q = i / (N - 1);
      leaf(mix(level > 1 ? 0.12 : 0.3, 0.97, q), i * GOLD + 0.3, mix(0.5, 0.3, q) * [0, 0.62, 0.95, 1.1][level], mix(0.62, 0.4, q) * [0, 0.75, 1.05, 1.25][level], {
        cuts: level === 1 ? 2 + (i % 2) : i < N - 1 ? 5 : 4,
        holes: level === 2 ? 2 : 3,
        e0: mix(-0.25, 0.5, q),
        k: 1.05,
      });
    }
    F.on(T.b, () => {
      for (let i = 1; i < N; i++) {
        const t = 0.1 + (0.85 * i) / N;
        F.ring(T.f, t, T.r(t) * 1.18, T.F);
      }
    });
    if (level > 1)
      for (let i = 0; i < (full ? 6 : 3); i++) {
        const u = 0.1 + 0.07 * i,
          a = i * GOLD + 1.9,
          p = T.f(u),
          g = polar(a, 0.22 + 0.05 * i, 0),
          f = spline([p, add(p, polar(a, 0.13, -0.02)), add(lerp(p, g, 0.72), [0, 0.03 * i, 0]), g]);
        F.on(F.joint(p, [0, -1, 0], p[1], 0.02, { parent: T.b, hang: 0.6 }), () => {
          F.strand(f);
          F.strand((t) => add(f(t), polar(a + PI / 2, 0.008 * (1 - t))));
        });
      }
    if (full) {
      leaf(0.99, 1.1, 0.34, 0.5, { cuts: 4, holes: 2, e0: 1.25, k: 0.9, open: (t) => mix(0.9, 13, 0.5 + 0.5 * cos(0.13 * t)) });
      const p = T.f(0.74),
        d = norm([-0.45, 1, 0.75]),
        P = { f: quad(p, add(p, mul(d, 0.12)), add(p, mul(d, 0.3))), b: F.joint(p, d, 0.5, 0.05, { parent: T.b }) },
        O = head(P.f(1), norm([-0.3, 1, 0.5]), 0.36);
      F.on(P.b, () => {
        for (let k = 0; k < 3; k++) F.strand((t) => add(P.f(t), polar((k * TAU) / 3, 0.012)));
        const hood = petal(O, 2.2, 1.1, 0.5, 0.75, -0.95, 0.02, { fold: 0.75, tip: 0.7 });
        F.strand((s) => edge(hood, s));
        for (const k of [-0.7, -0.35, 0, 0.35, 0.7]) F.strand((t) => hood(mix(0.02, 0.96, t), k));
        for (let k = 0; k < 6; k++) F.strand((t) => O((k * TAU) / 6 + 5 * t, 0.085 * sin(PI * clamp(0.12 + 0.88 * t) ** 0.5) ** 0.6, 0.06 + 0.72 * t));
        for (let k = 0; k < 6; k++) F.strand((t) => O((k * TAU) / 6 - 5 * t, 0.085 * sin(PI * clamp(0.12 + 0.88 * t) ** 0.5) ** 0.6, 0.06 + 0.72 * t));
      });
    }
    if (level > 1)
      F.stones([
        [0.35, 0.2, 0.06],
        [-0.3, 0.28, 0.08],
        [0.08, -0.36, 0.06],
      ]);
    return F.build();
  }
  FRESH.monstera = { make: monstera };
})();

(() => {
  const {
      TAU,
      GOLD,
      add,
      sub,
      mul,
      cross,
      norm,
      lerp,
      clamp,
      mix,
      smooth,
      polar,
      UP,
      frac,
      combo,
      spin,
      quad,
      spline,
      tangent,
      side,
      frames,
      Fig,
      free,
      shifted,
      cycle,
      len,
    } = R,
    { sin, cos, PI, exp, abs, min, max, floor, sqrt, sign, atan2 } = Math;
  const alive = (F, f) =>
    F.strand(
      (u) => f(u, 0),
      (p, t, u) => free(f(u, t)),
    );
  const once = (f) => {
    let at = NaN,
      v;
    return (t) => (t === at ? v : ((at = t), (v = f(t))));
  };
  const table = (P) => {
    const n = P.length - 1;
    return (t) => {
      const x = clamp(t) * n,
        i = min(n - 1, floor(x)),
        s = x - i,
        a = P[max(0, i - 1)],
        b = P[i],
        c = P[i + 1],
        d = P[min(n, i + 2)];
      return b.map(
        (_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * s + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * s * s + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * s * s * s),
      );
    };
  };
  const grass = (F, x, z, h, k, w = 0.03) => {
    const f = (t) => [x + 0.1 * h * sin(2.4 * t + k) * t, h * t, z + 0.08 * h * cos(2 * t + k) * t];
    F.on(F.joint([x, 0, z], UP, h, 0.3, { parent: -1, beat: 0.8 }), () => {
      F.strand(f);
      for (const e of [-1, 1]) F.strand((t) => add(f(t), polar(k, e * w * sin(PI * clamp(0.06 + 0.94 * t)) ** 0.6)));
    });
  };
  const bubbles = (F, from, n, h, r = 1.1) => {
    for (let i = 0; i < n; i++)
      F.dot([0, 0, 0], r, (p, t, u, o) => {
        const c = cycle(t, 13, (i / n) * 0.45, 5.5),
          g = c.q,
          b = from(t - c.s);
        o[3] = c.on ? smooth(0, 0.1, g) * (1 - smooth(0.8, 1, g)) * (0.6 + 0.5 * g) : 0;
        o[4] = 0.25 * o[3];
        return free(add(b, [0.04 * sin(3 * c.s + i) + 0.05 * g, h * g, 0.04 * cos(2.6 * c.s + i)]));
      });
  };

  /* Axolotl. Broad flat head, three feathered gills a side, a low fin from the shoulders to the tail. */
  function axolotl(level) {
    const F = new Fig(151),
      full = level === 3,
      S = [0.42, 0.68, 0.95, 1.05][level],
      w = 0.9,
      breathe = (t) => sin(0.8 * t);
    // Along the body: half width, height above and below the spine, height of the spine.
    const body = table([
        [0.142, 0.078, 0.068, 0.165],
        [0.19, 0.098, 0.082, 0.17],
        [0.212, 0.11, 0.086, 0.175],
        [0.18, 0.11, 0.086, 0.18],
        [0.146, 0.105, 0.09, 0.178],
        [0.158, 0.118, 0.105, 0.172],
        [0.176, 0.128, 0.115, 0.168],
        [0.162, 0.12, 0.108, 0.165],
        [0.118, 0.105, 0.088, 0.165],
        [0.072, 0.085, 0.066, 0.17],
        [0.044, 0.062, 0.05, 0.185],
        [0.022, 0.036, 0.03, 0.21],
        [0.003, 0.006, 0.006, 0.235],
      ]),
      LEN = 1.6;
    // The snout is rounded off like the end of an egg, so the face stays broad and blunt.
    const row = (s) => {
      const b = body(s),
        k = s < 0.075 ? sqrt(max(0, 1 - (1 - s / 0.075) ** 2)) : 1;
      return [b[0] * (0.02 + 0.98 * k), b[1] * (0.05 + 0.95 * k), b[2] * (0.05 + 0.95 * k), b[3]];
    };
    const spine = once((t) => {
      const P = [],
        n = 30;
      let p = [0.8, 0, 0.03 * sin(0.33 * t)],
        yaw = PI + 0.16 * sin(0.27 * t);
      for (let i = 0; i <= n; i++) {
        const s = i / n;
        P.push(p);
        const k = smooth(0.35, 1, s);
        const h = yaw - 0.16 * sin(0.27 * t) * smooth(0, 0.3, s) + 0.28 * sin(PI * s * 1.05) - 0.12 + k * (0.42 * sin(w * t - 4.2 * s) + 0.25);
        p = add(p, [(cos(h) * LEN) / n, 0, (sin(h) * LEN) / n]);
      }
      return P;
    });
    const at = (s, t) => {
      const P = spine(t),
        x = clamp(s) * 30,
        i = min(29, floor(x)),
        p = lerp(P[i], P[i + 1], x - i),
        d = norm(sub(P[min(30, i + 2)], P[max(0, i - 1)]));
      return { p, d, o: [-d[2], 0, d[0]] };
    };
    const skin = (s, a, t, k = 1) => {
      const { p, o } = at(s, t),
        r = row(s),
        c = cos(a),
        n = sin(a),
        W = r[0] * (1 + 0.025 * breathe(t) * exp(-(((s - 0.48) / 0.16) ** 2)));
      return mul([p[0] + o[0] * W * c * k, r[3] + (n > 0 ? r[1] : r[2]) * n * k + 0.012 * sin(0.6 * t), p[2] + o[2] * W * c * k], S);
    };
    const lines = [6, 8, 12, 14][level],
      hoops = [7, 11, 19, 25][level];
    for (let i = 0; i < lines; i++)
      for (const [a, b] of level > 1
        ? [
            [0, 0.22],
            [0.22, 1],
          ]
        : [[0, 1]])
        alive(F, (u, t) => skin(a ? mix(a, b, u) : b * u ** (b < 1 ? 1.5 : 1.8), (i * TAU) / lines + PI / lines, t));
    for (let i = 1; i <= hoops; i++) alive(F, (u, t) => skin(0.012 + 0.92 * ((i - 1) / (hoops - 1)) ** 1.05, u * TAU, t));
    // Fin
    const crest = (s) => 0.015 + 0.13 * smooth(0.3, 0.72, s) * (1 - smooth(0.86, 1.0, s) * 0.85),
      keel = (s) => 0.1 * smooth(0.62, 0.8, s) * (1 - smooth(0.88, 1, s) * 0.8),
      rise = (s, v, t) => {
        const q = skin(s, PI / 2, t),
          { o } = at(s, t);
        return add(q, mul([o[0] * 0.02 * sin(1.6 * t - 14 * s) * v, crest(s) * v, o[2] * 0.02 * sin(1.6 * t - 14 * s) * v], S));
      };
    alive(F, (u, t) => rise(mix(0.3, 1, u), 1, t));
    if (level > 1) alive(F, (u, t) => rise(mix(0.42, 0.97, u), 0.5, t));
    alive(F, (u, t) => add(skin(mix(0.62, 1, u), -PI / 2, t), [0, -S * keel(mix(0.62, 1, u)), 0]));
    const rays = [5, 9, 18, 26][level];
    for (let i = 0; i < rays; i++) {
      const s = mix(0.36, 0.97, i / (rays - 1));
      alive(F, (u, t) => rise(s + 0.02 * u, u, t));
      if (s > 0.66 && i % 2 === 0) alive(F, (u, t) => add(skin(s, -PI / 2, t), [0, -S * keel(s) * u, 0]));
    }
    // Gills
    for (const z of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const stalk = (u, t) => {
          const b = skin(0.235 + 0.02 * j, PI / 2 - z * (0.72 + 0.3 * j), t),
            { d, o } = at(0.23, t),
            fl = 0.16 * exp(-(((frac(t / 7 + 0.03 * j) * 7 - 3) / 0.45) ** 2)),
            l = S * [0.4, 0.46, 0.42][j] * (level ? 1 : 0.85),
            a = [1.02, 0.56, 0.12][j] + 0.07 * sin(0.7 * t + j) + fl,
            out = add(mul(o, z * cos(a) * 0.85), [d[0] * 0.3, sin(a) * 0.95, d[2] * 0.3]),
            q = u * (1 - 0.1 * u);
          return add(b, [out[0] * l * q + d[0] * l * 0.28 * u * u, out[1] * l * q + l * 0.1 * u * u * (1 - j), out[2] * l * q + d[2] * l * 0.28 * u * u]);
        };
        alive(F, stalk);
        if (level > 1) alive(F, (u, t) => add(stalk(u, t), [0, S * 0.016 * (1 - u), 0]));
        const n = [5, 8, 13, 13][level];
        for (const [e, lift] of level > 1
          ? [
              [-1, 0.35],
              [1, 0.35],
              [0, 1],
            ]
          : [
              [-1, 0.5],
              [1, 0.5],
            ])
          F.strand(
            () => [0, 0, 0],
            (_, t, x) => {
              const m = Math.round(x * 39),
                k = min(n - 1, floor(m / 3)),
                g = m - 3 * k,
                u = 0.1 + (0.88 * k) / (n - 1),
                c = stalk(u, t);
              if (g !== 1) return free(c);
              const { d, o } = at(0.23, t),
                l = S * 0.15 * sin(PI * clamp(0.16 + 0.74 * u)) ** 0.7 * (1 + 0.12 * sin(1.3 * t + k));
              return free(
                add(c, [
                  d[0] * l * 0.7 - d[0] * e * l * 0.5 + z * o[0] * l * 0.45,
                  l * lift - e * l * 0.55,
                  d[2] * l * 0.7 - d[2] * e * l * 0.5 + z * o[2] * l * 0.45,
                ]),
              );
            },
          );
      }
    // Legs: hips move with the body, feet stay put.
    const L0 = [
      [0.36, 1, 0.34],
      [0.36, -1, 0.5],
      [0.635, 1, 0.56],
      [0.635, -1, 0.4],
    ];
    L0.forEach(([s, z, r], i) => {
      const rest = at(s, 0),
        front = i < 2,
        foot = mul(
          [
            rest.p[0] - rest.d[0] * (front ? 0.11 : -0.05) * (i % 2 ? 1 : 0.4) + rest.o[0] * z * (0.3 + 0.05 * (i % 2)),
            0.012,
            rest.p[2] - rest.d[2] * 0.1 + rest.o[2] * z * (0.3 + 0.05 * (i % 2)),
          ],
          S,
        ),
        leg = once((t) => {
          const h = skin(s, z > 0 ? -0.25 : PI + 0.25, t, 0.9),
            k = add(lerp(h, foot, 0.55), mul([rest.d[0] * (front ? 0.06 : -0.07), 0.07, rest.d[2] * (front ? 0.06 : -0.07)], S));
          return quad(h, k, foot);
        }),
        n = [2, 3, 4, 5][level];
      for (let k = 0; k < n; k++)
        alive(F, (u, t) => {
          const c = leg(t)(u),
            a = (k * TAU) / n,
            q = S * mix(0.052, 0.022, u);
          return add(c, [q * cos(a), q * 0.6 * sin(a), q * sin(a)]);
        });
      const toes = front ? 4 : 5,
        dir = atan2(-rest.d[2] + rest.o[2] * z * 0.9, -rest.d[0] + rest.o[0] * z * 0.9);
      for (let k = 0; k < toes; k++) {
        const a = dir + (k - (toes - 1) / 2) * 0.42;
        F.on(-1, () => F.strand((u) => add(foot, [S * 0.095 * u * cos(a), S * 0.02 * sin(PI * u), S * 0.095 * u * sin(a)])));
      }
    });
    // Face
    alive(F, (u, t) => {
      const a = mix(-0.12, PI + 0.12, u),
        k = sin(clamp(u) * PI);
      const s = 0.135 - 0.127 * k ** 0.7;
      return skin(s, a > PI / 2 ? PI + 0.3 - 0.12 * abs(cos(a)) : -0.3 + 0.12 * abs(cos(a)), t, 1.01).map(
        (v, i) => v + (i === 1 ? S * 0.02 * abs(cos(a)) ** 4 : 0),
      );
    });
    for (const z of [-1, 1]) {
      const e = (t) => skin(0.075, PI / 2 - z * 1.02, t, 1.03);
      for (const r of level > 1 ? [0.026, 0.013] : [0.024])
        alive(F, (u, t) => {
          const c = e(t),
            { d, o } = at(0.085, t),
            a = u * TAU,
            bl = 1 - 0.85 * exp(-(((frac(t / 9) * 9 - 5) / 0.12) ** 2));
          return add(c, mul([d[0] * r * cos(a) + o[0] * z * r * 0.3 * sin(a), r * sin(a) * bl, d[2] * r * cos(a) + o[2] * z * r * 0.3 * sin(a)], S));
        });
      F.dot([0, 0, 0], 1.7, (p, t) => free(e(t)));
      if (level > 1) for (let i = 0; i < 5; i++) F.dot([0, 0, 0], 0.7, (p, t) => free(skin(0.13 + 0.035 * i, PI / 2 - z * (0.3 + 0.2 * (i % 2)), t, 1.01)));
    }
    if (level > 1) {
      const st = [
        [1.02, 0.42, 0.08],
        [0.55, -0.5, 0.1],
        [-0.75, 0.5, 0.09],
        [-0.35, -0.55, 0.06],
        [1.12, -0.28, 0.06],
      ];
      F.stones(full ? st : st.slice(0, 3));
      F.ground(1.12, 0.62, 2, 0.1, 0.04);
      grass(F, -0.72, -0.42, 0.62, 1);
      grass(F, -0.86, -0.3, 0.46, 2.4);
      if (full) {
        grass(F, -0.6, -0.52, 0.82, 4);
        grass(F, 1.0, -0.48, 0.5, 3);
        bubbles(F, (t) => skin(0.01, PI / 2, t), 7, 1.0);
      }
    }
    return F.build({ turn: -3.2 });
  }
  FRESH.axolotl = { make: axolotl };

  /* Sea anemone. A ring of soft arms carrying one slow swell, with two clownfish living inside. */
  function anemone(level) {
    const F = new Fig(163),
      full = level === 3,
      K = [0.42, 0.68, 0.95, 1.05][level],
      N = [14, 26, 52, 74][level],
      swell = (t) => 0.5 + 0.5 * sin(0.5 * t);
    const wall = (a, h, t) => {
      const r = mix(0.36, 0.3, sin(PI * h)) + 0.15 * h ** 3 + 0.12 * exp(-h * 9),
        g = 1 + 0.035 * cos(12 * a);
      return [K * r * g * cos(a) * (1 + 0.02 * swell(t)), K * 0.46 * h * (1 + 0.03 * swell(t)), K * r * g * sin(a) * (1 + 0.02 * swell(t))];
    };
    const ribs = [8, 12, 20, 24][level];
    for (let i = 0; i < ribs; i++) alive(F, (u, t) => wall((i * TAU) / ribs, u, t));
    for (const h of level > 1 ? [0, 0.2, 0.4, 0.6, 0.8, 1] : [0, 0.5, 1]) alive(F, (u, t) => wall(u * TAU, h, t));
    const disc = (a, q, t) => {
      const p = wall(a, 1, t);
      return [p[0] * q, p[1] + K * (0.03 * (1 - q ** 8) - 0.07 * (1 - q) ** 2), p[2] * q];
    };
    for (let i = 0; i < ribs; i++) alive(F, (u, t) => disc((i * TAU) / ribs, mix(0.16, 1, u), t));
    alive(F, (u, t) => disc(u * TAU, 0.16 * (1 + 0.2 * cos(5 * u * TAU)), t));
    const arm = (i) => {
      const q = sqrt((i + 0.6) / N),
        a = i * GOLD,
        tilt = mix(0.12, 1.35, q ** 1.3),
        l = K * mix(0.62, 0.9, 0.5 + 0.5 * sin(3.1 * i)) * (1 - 0.12 * q),
        k = i * 1.3;
      // Each arm stands on the nearest line of the disc.
      const seat = (Math.round((a * ribs) / TAU) * TAU) / ribs;
      return (u, t) => {
        const b = disc(seat, 0.28 + 0.72 * q, t),
          lag = 0.62 * t - 2.6 * u - (0.9 * b[0]) / K - (0.5 * b[2]) / K,
          m = 14;
        let x = 0,
          y = 0,
          z = 0;
        const th = (u * l) / m;
        for (let j = 0; j < m; j++) {
          const s = ((j + 0.5) / m) * u,
            g = tilt + 0.55 * s * sin(2.2 * s + k) - 0.5 * s * s * q + 0.06 * (1 - swell(t)),
            sw = s ** 1.3 * (0.3 * sin(lag + 2.6 * (u - s)) + 0.1 * sin(1.1 * t + k - 3 * s)),
            h = a + 0.5 * s * sin(k * 2);
          x += (sin(g) * cos(h) + sw * 0.9) * th;
          y += cos(g) * th;
          z += (sin(g) * sin(h) + sw * 0.45) * th;
        }
        return [b[0] + x, b[1] + y, b[2] + z];
      };
    };
    for (let i = 0; i < N; i++) {
      const f = arm(i),
        a = i * GOLD,
        w = K * 0.026;
      if (level > 1)
        for (const e of [-1, 1]) alive(F, (u, t) => add(f(u, t), polar(a + PI / 2, e * w * (1 - 0.55 * u) * min(1, 0.15 + 9 * u) * (u > 0.96 ? 1 - (u - 0.96) / 0.04 : 1))));
      else alive(F, f);
      if (level)
        F.dot([0, 0, 0], full ? 1.55 : 1.3, (p, t, u, o) => {
          if (full) {
            const g = max(0, sin(0.5 * t - (0.8 * f(0, 0)[0]) / K - a * 0.1));
            o[3] = 0.8 + 0.35 * g;
            o[4] = i % 3 ? 0 : 0.4 * g ** 5;
          }
          return free(f(1, t));
        });
    }
    const fish = (home, s, k, yaw) => {
      const spot = once((t) => {
          const p = [home[0] + 0.07 * sin(0.31 * t + k), home[1] + 0.045 * sin(0.53 * t + 2 * k), home[2] + 0.07 * cos(0.27 * t + k)],
            h = yaw + 0.35 * sin(0.23 * t + k);
          return { p, c: cos(h), s: sin(h) };
        }),
        row = table([
          [0.004, 0.004],
          [0.075, 0.1],
          [0.115, 0.175],
          [0.12, 0.2],
          [0.1, 0.18],
          [0.065, 0.12],
          [0.03, 0.065],
          [0.02, 0.055],
        ]);
      const at = (x, a, t, g = 1) => {
          const r = row(x),
            z = r[0] * cos(a) * g + 0.05 * x * x * sin(4.2 * t + k - 3 * x),
            X = 0.5 - x * 0.86,
            y = r[1] * sin(a) * g;
          return place([X, y, z], t);
        },
        place = (v, t) => {
          const q = spot(t);
          return [q.p[0] + s * (v[0] * q.c + v[2] * q.s), q.p[1] + s * v[1], q.p[2] + s * (-v[0] * q.s + v[2] * q.c)];
        },
        wag = (x, t) => 0.05 * x * x * sin(4.2 * t + k - 3 * x);
      for (let i = 0; i < 8; i++) alive(F, (u, t) => at(u, (i * TAU) / 8 + PI / 8, t));
      for (const x of [0.24, 0.3, 0.5, 0.58, 0.84, 0.89]) alive(F, (u, t) => at(x + 0.025 * abs(cos(u * TAU)) * (x < 0.4 ? 1 : 0), u * TAU, t, 1.02));
      for (const z of [-1, 1]) {
        alive(F, (u, t) => place([0.5 - 0.13 * 0.86 + 0.024 * cos(u * TAU), 0.035 + 0.024 * sin(u * TAU), z * 0.083 + wag(0.13, t)], t));
        F.dot([0, 0, 0], 1.3, (p, t) => free(place([0.5 - 0.13 * 0.86, 0.035, z * 0.09], t)));
        for (let j = 0; j < 4; j++)
          alive(F, (u, t) => place([0.12 - 0.13 * u, -0.04 - (0.02 + 0.035 * j) * u, z * (0.11 + (0.1 + 0.05 * sin(5 * t + k + z)) * u)], t));
      }
      const fin = (n, f) => {
        for (let i = 0; i < n; i++) alive(F, (u, t) => place(f(i / (n - 1), u, t), t));
        alive(F, (u, t) => place(f(u, 1, t), t));
      };
      fin(8, (q, u, t) => {
        const x = mix(0.28, 0.8, q),
          y = row(x)[1];
        return [0.5 - x * 0.86 - 0.05 * u, y + 0.085 * (1 - 0.35 * sin(PI * clamp((q - 0.4) * 3))) * sin(PI * clamp(0.15 + 0.75 * q)) ** 0.5 * u, wag(x, t)];
      });
      fin(5, (q, u, t) => {
        const x = mix(0.58, 0.82, q),
          y = row(x)[1];
        return [0.5 - x * 0.86 - 0.06 * u, -y - 0.08 * sin(PI * clamp(0.2 + 0.6 * q)) * u, wag(x, t)];
      });
      fin(7, (q, u, t) => {
        const a = (q - 0.5) * 1.5;
        return [-0.36 - 0.2 * u * cos(a), 0.19 * u * sin(a), wag(1 + 0.35 * u, t)];
      });
    };
    if (full) {
      fish(mul([0.5, 1.12, 0.46], K), 0.62 * K, 0, -0.75);
      fish(mul([-0.42, 1.2, 0.5], K), 0.46 * K, 2.2, -0.5);
    }
    if (level > 1) {
      F.on(-1, () => {
        const rock = (a, h) => {
          const r = 0.62 * (1 - 0.32 * h ** 1.6) * (1 + 0.1 * sin(3 * a + 1) + 0.06 * sin(5 * a + 2 * h));
          return [K * r * cos(a), 0.012 - K * 0.0 + K * 0.16 * (h - 1), K * r * sin(a) * 0.92];
        };
        for (const h of [0.35, 1])
          F.strand((t) => {
            const p = rock(t * TAU, h);
            return [p[0], max(0.006, p[1] + K * 0.0), p[2]];
          });
      });
      F.ground(0.86 * K, 0.78 * K, 2, 0.16, 0.07);
      F.stones([
        [0.8 * K, 0.35 * K, 0.08],
        [-0.75 * K, -0.42 * K, 0.1],
        [-0.62 * K, 0.62 * K, 0.06],
      ]);
    }
    if (full) F.motes(12, [1.0, 0.5, 1.9], { rise: 1, r: 0.8, glow: 0.35, speed: 0.6 });
    return F.build();
  }
  FRESH.anemone = { make: anemone };

  /* Connectors use the same calls as the app: at(t, offset) is a point on the route, u runs 0 to 1. */
  const span = (u, a, b) => clamp((u - a) / (b - a)),
    ease = (u, a, b) => smooth(a, b, u);
  const SKIPS = { x: [0, 0.31, 0.55, 0.74, 0.885, 1], t: [0.03, 0.2, 0.335, 0.445, 0.535, 0.6] };
  FRESH.skipping = {
    connector: true,
    seconds: 6.5,
    where: (u, d) => {
      const k = max(
        0,
        SKIPS.t.findLastIndex((t) => u >= t),
      );
      if (k > 4) return { progress: 1 };
      const f = span(u, SKIPS.t[k], SKIPS.t[k + 1]),
        w = (SKIPS.x[k + 1] - SKIPS.x[k]) / 0.31;
      return { progress: mix(SKIPS.x[k], SKIPS.x[k + 1], f), lift: 0.19 * min(d, 320) * w ** 1.5 * 4 * f * (1 - f) };
    },
    draw(g, at, u, d) {
      const hits = SKIPS.x,
        times = SKIPS.t,
        up = 0.19 * min(d, 320),
        flat = 0.36,
        ring = (x, y, r, a) => {
          if (a > 0.015 && r > 0.2) g.oval(x, y, r, r * flat, 0, a);
        };
      const arc = (k, f) => {
        const t = mix(hits[k], hits[k + 1], f),
          p = at(t),
          w = (hits[k + 1] - hits[k]) / 0.31;
        return [p[0], p[1] - up * w ** 1.5 * 4 * f * (1 - f)];
      };
      hits.forEach((h, k) => {
        const age = (u - times[k]) * 6.5,
          [x, y] = at(h);
        if (age < 0) return;
        const big = k === 5 ? 1.35 : 1 - 0.11 * k;
        for (let j = 0; j < 3; j++) {
          const q = (age - 0.28 * j) / 2.3;
          if (q > 0 && q < 1) ring(x, y, big * (2 + 27 * q ** 0.75), 0.8 * (1 - q) ** 1.3 * (1 - 0.18 * j));
        }
        if (k)
          for (let j = 0; j < 6; j++) {
            const q = age / 0.55,
              a = (j - 2.5) * 0.32;
            if (q < 1) g.dot(x + big * 15 * q * sin(a), y - big * (17 * cos(a) * q - 19 * q * q), 0.85 * (1 - 0.5 * q), 0.9 * (1 - q));
          }
      });
      for (let k = 0; k < 5; k++) {
        const f = span(u, times[k], times[k + 1]),
          fade = 1 - ease(u, times[k + 1] + 0.02, times[k + 1] + 0.2);
        if (f > 0 && fade > 0.02) {
          const n = 9;
          for (let j = 0; j < n; j++) {
            const a = j / n,
              b = min(f, a + 0.5 / n);
            if (b > a) g.curve((v) => arc(k, mix(a, b, v)), 0.38 * fade, 4);
          }
        }
      }
      const k = times.findIndex((_, i) => i < 5 && u >= times[i] && u < times[i + 1]);
      let c = null,
        sink = 0;
      if (k >= 0) c = arc(k, span(u, times[k], times[k + 1]));
      else if (u < times[0]) c = at(0);
      else {
        sink = span(u, 0.6, 0.68);
        c = [at(1)[0], at(1)[1] + 5 * sink];
      }
      if (sink < 1) {
        const a = u * 60,
          r = 7.4,
          show = (u < 0.03 ? u / 0.03 : 1) * (1 - sink),
          tip = -0.12 + 0.1 * sin(u * 40),
          rot = (x, y) => [c[0] + x * cos(tip) - y * sin(tip), c[1] + x * sin(tip) + y * cos(tip)],
          top = (i) => {
            const h = a + (i * TAU) / 7,
              m = r * (1 + 0.1 * sin(3 * i));
            return [m * cos(h), m * sin(h) * 0.34];
          };
        g.path(
          Array.from({ length: 8 }, (_, i) => {
            const [x, y] = top(i);
            return rot(x, y);
          }),
          0.95 * show,
        );
        g.path(
          Array.from({ length: 8 }, (_, i) => {
            const [x, y] = top(i);
            return rot(x * 0.62, y * 0.62 - 1.5);
          }),
          0.7 * show,
        );
        for (let i = 0; i < 7; i++) {
          const [x, y] = top(i);
          g.path([rot(x, y), rot(x * 0.62, y * 0.62 - 1.5)], 0.5 * show);
          if (y > 0) g.path([rot(x, y), rot(x * 0.8, y * 0.8 + 1.7)], 0.6 * show);
        }
        g.curve(
          (v) => {
            const h = PI * v;
            return rot(r * 0.84 * cos(h), 1.6 + r * 0.28 * sin(h));
          },
          0.7 * show,
          12,
        );
      }
    },
  };
})();

const levels = (make) => ({ sprout: () => make(0), medium: () => make(1), specimen: () => make(2), landmark: () => make(3) });
export const DESIGNS = {
  ...NEW,
  ...Object.fromEntries(
    Object.entries(FRESH)
      .filter(([, form]) => form.make)
      .map(([id, form]) => [id, levels(form.make)]),
  ),
};
export const DRAWN_CONNECTORS = Object.fromEntries(Object.entries(FRESH).filter(([, form]) => form.connector));

const REST = 2.4,
  posed = new Map();
// Every stage is stored in the pose it holds at REST. Only landmarks keep their motion.
function pose(id, stage) {
  const key = id + "/" + stage;
  if (posed.has(key)) return posed.get(key);
  const model = DESIGNS[id][stage](),
    o = [0, 0, 0, 1, 0],
    { S, D, motion } = model;
  const strands = S.map((s, k) =>
    s.map((p, i) => {
      motion(p[0], p[1], p[2], REST, o, undefined, undefined, k * R.L + i);
      return o.slice(0, 3);
    }),
  );
  const dots = D.map((d, i) => {
    o[3] = 1;
    o[4] = 0;
    motion(d[0], d[1], d[2], REST, o, d[4], undefined, i);
    return [o[0], o[1], o[2], Math.max(0.02, d[3] * o[3]), i, o[4]];
  });
  const out = { strands, dots: stage === "landmark" ? dots : dots.filter((d) => d[3] > 0.05), model: stage === "landmark" ? model : null };
  posed.set(key, out);
  return out;
}

// Plants face a different way for each concept; animals keep the side they were drawn from.
export function drawDesign(id, stage, seed) {
  const { strands, dots, model } = pose(id, stage),
    a = /^creature-|axolotl/.test(id) ? 0 : (seed % 628) / 100,
    c = Math.cos(a),
    s = Math.sin(a);
  const turn = (p) => [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c];
  const S = strands.map((strand) => strand.map(turn)),
    D = dots.map((d) => [...turn(d), d[3], d[4], d[5]]);
  if (!model) return { S, D };
  const motion = (x, y, z, t, o, phase, group, index) => {
    const dot = phase !== undefined,
      p = dot ? model.D[phase] : model.S[Math.floor(index / R.L)][index % R.L];
    model.motion(p[0], p[1], p[2], t, o, phase, group, index);
    if (dot) o[3] *= p[3] / dots[phase][3];
    [o[0], o[1], o[2]] = turn(o);
    return o;
  };
  return { S, D, motion };
}

const route = (A, B) => {
  const dx = B[0] - A[0],
    dy = B[1] - A[1],
    d = Math.hypot(dx, dy) || 1,
    h = Math.max(-38, Math.min(64, d * 0.09));
  return {
    d,
    at: (q, s = 0) => {
      const e = Math.max(0, Math.min(1, q));
      return [A[0] + dx * e - (dy / d) * s, A[1] + dy * e - h * Math.sin(Math.PI * e) + (dx / d) * s];
    },
  };
};
const penOn = (ctx) => {
  const line = (points, alpha) => {
      ctx.globalAlpha = base * Math.max(0, Math.min(1, alpha));
      ctx.beginPath();
      points.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.stroke();
    },
    base = ctx.globalAlpha;
  const curve = (f, alpha = 1, n = 26) =>
    line(
      Array.from({ length: n + 1 }, (_, i) => f(i / n)),
      alpha,
    );
  return {
    path: (points, alpha = 1) => line(points, alpha),
    curve,
    oval: (x, y, a, b, r = 0, alpha = 1) =>
      curve(
        (t) => {
          const u = a * Math.cos(t * R.TAU),
            v = b * Math.sin(t * R.TAU);
          return [x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)];
        },
        alpha,
        32,
      ),
    dot: (x, y, r = 0.73, alpha = 1) => {
      ctx.globalAlpha = base * Math.max(0, Math.min(1, alpha));
      ctx.beginPath();
      ctx.arc(x, y, r, 0, R.TAU);
      ctx.fill();
    },
  };
};
const share = (time, seconds) => (((time / seconds) % 1) + 1) % 1;
export function drawnTiming(id, A, B, time) {
  const form = DRAWN_CONNECTORS[id],
    seconds = form.seconds,
    elapsed = share(time, seconds),
    { at, d } = route(A, B);
  const { progress, lift = 0 } = form.where(elapsed, d),
    p = at(progress);
  return { seconds, elapsed, progress, at: [p[0], p[1] - lift] };
}
export function drawDrawnConnector(ctx, id, A, B, time, colors) {
  // Links between close neighbours are drawn smaller, so the marks never outgrow the route.
  const k = Math.max(0.3, Math.min(1, route(A, B).d / 150)),
    form = DRAWN_CONNECTORS[id],
    { at, d } = route(
      A.map((v) => v / k),
      B.map((v) => v / k),
    );
  ctx.save();
  ctx.scale(k, k);
  ctx.strokeStyle = ctx.fillStyle = `rgb(${colors.fauna})`;
  ctx.lineWidth = 1 / Math.sqrt(k);
  ctx.lineCap = ctx.lineJoin = "round";
  const g = penOn(ctx);
  for (let i = 0; i <= 40; i++) g.dot(...at(i / 40), 0.58, 0.33);
  form.draw(g, at, share(time, form.seconds), d);
  ctx.restore();
}
