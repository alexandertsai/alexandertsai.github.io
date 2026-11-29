export function botanicalModels({ strand, petal, loop, quad, flat, add, mul, norm, sideOf, TAU, L }) {
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));
  const UP = [0, 1, 0], X = [1, 0, 0], Z = [0, 0, 1];
  const middle = Math.floor(L / 2);
  const tip = L - 1;
  const stalk = (base, angle, reach, height) => (t) => add(base, [Math.cos(angle) * reach * t * t, height * t, Math.sin(angle) * reach * t * t]);
  const anchors = (children, set, id, point, index) => { if (children[index]) set.set(children[index].id, [id, point]); };
  const groves = (children, size, grow) => {
    for (let start = 0; start < children.length; start += size) {
      const i = start / size;
      grow(children.slice(start, start + size), mul(flat(i * GOLDEN), 0.52 * Math.sqrt(i)), i * GOLDEN);
    }
  };

  return {
    // The Mac garden's three original silhouettes.
    wireFern(S, kids, rng, A) {
      groves(kids, 7, (group, base, turn) => {
        for (const side of [-1, 0, 1]) strand(S, (t) => add(base, [0.035 * Math.sin(t * 4) + side * 0.012, t, side * 0.016]));
        for (let i = 0; i < Math.max(3, group.length); i++) {
          const layer = i / Math.max(2, group.length - 1), a = turn + i * GOLDEN + 0.7, length = 0.54 - layer * 0.19;
          const branch = (t, side = 0, lift = 0) => add(base, [
            Math.cos(a) * length * t - Math.sin(a) * side,
            0.18 + layer * 0.67 + length * (0.94 * t - 0.60 * t * t) + lift,
            Math.sin(a) * length * t + Math.cos(a) * side
          ]);
          anchors(group, A, strand(S, (t) => branch(t)), Math.floor(L * 0.72), i);
          for (let k = 1; k < 8; k++) for (const side of [-1, 1]) {
            const at = k / 8;
            strand(S, (t) => branch(at + (1 - Math.cos(t * TAU)) * 0.09,
              side * (Math.sin(t * Math.PI) * (0.08 - at * 0.046) + Math.sin(t * TAU) * 0.027), Math.sin(t * Math.PI) * 0.065));
          }
        }
      });
    },
    meadow(S, kids, rng, A) {
      groves(kids, 6, (group, base, turn) => {
        for (let i = 0; i < Math.max(3, group.length); i++) {
          const a = turn + i * GOLDEN + 0.45, f = stalk(base, a, i ? 0.20 + 0.031 * (i % 5) : 0.04, 0.46 + (i % 3) * 0.13);
          const at = f(1);
          anchors(group, A, strand(S, f), tip, i);
          for (let j = 0; j < 7; j++) {
            const angle = a + j * TAU / 7;
            petal(S, at, norm(add(flat(angle), [0, 0.42, 0])), norm(add(flat(angle + Math.PI / 2), [0, 0.45, 0])), 0.19, 0.045);
          }
          for (const side of [-1, 1]) petal(S, f(0.39 + side * 0.15), norm(add(flat(a + side), [0, 0.55, 0])), UP, 0.15, 0.043);
        }
      });
    },
    seedOrbits(S, kids, rng, A) {
      groves(kids, 6, (group, base, turn) => {
        for (let i = 0; i < Math.max(4, group.length); i++) {
          const a = turn + i * GOLDEN, h = i === 0 ? 0.86 : 0.46 + (i % 3) * 0.11;
          const f = stalk(base, a, i === 0 ? 0.05 : 0.18 + (i % 3) * 0.09, h), at = f(1);
          anchors(group, A, strand(S, f), tip, i);
          for (const sign of [-1, 1]) strand(S, (t) => add(f(t), mul(flat(a + Math.PI / 2), sign * Math.sin(t * Math.PI) * 0.042)));
          for (let j = 0; j < 3; j++) {
            const angle = a + j * Math.PI / 3, r = 0.10 + h * 0.045;
            loop(S, at, flat(angle), norm(add(UP, flat(angle + Math.PI / 2))), r, r * 0.91);
          }
        }
      });
    },
    redwood(S, kids, rng, A) {
      groves(kids, 7, (group, base, turn) => {
        const h = 1.24;
        for (const a of [0, 2.1, 4.2]) strand(S, (t) => add(base, add(mul(flat(a), 0.055 * (1 - t)), [0, h * t, 0])));
        group.forEach((_, i) => {
          const y = 0.4 + 0.67 * (i + 1) / group.length, at = add(base, [0, y, 0]), a = turn + i * GOLDEN, r = 0.40 * (1 - y / (h * 1.28));
          anchors(group, A, strand(S, quad(at, add(at, mul(flat(a), r * 0.52)), add(at, add(mul(flat(a), r), [0, 0.11, 0])))), tip, i);
          for (let j = 0; j < 6; j++) {
            const b = a + j * TAU / 6, point = add(at, mul(flat(b), r * 0.48));
            petal(S, point, norm(add(flat(b), [0, 0.42, 0])), sideOf(flat(b)), r * 0.78, r * 0.17);
          }
        });
      });
    },
    oak(S, kids, rng, A) {
      groves(kids, 6, (group, base, turn) => {
        const trunk = stalk(base, turn, 0.12, 0.92);
        for (const offset of [-0.034, 0, 0.034]) strand(S, (t) => add(trunk(t), [offset * (1 - t), 0, 0]));
        group.forEach((_, i) => {
          const a = turn + i * GOLDEN, p = trunk(0.48 + 0.16 * (i % 3)), crown = add(p, add(mul(flat(a), 0.29 + rng() * 0.06), [0, 0.28, 0]));
          strand(S, quad(p, add(p, mul(flat(a), 0.21)), crown));
          anchors(group, A, loop(S, crown, X, Z, 0.23, 0.21, 0.13), middle, i);
          for (const plane of [X, Z, flat(a)]) loop(S, crown, plane, UP, 0.20, 0.14, 0.17);
        });
      });
    },
    magnolia(S, kids, rng, A) {
      groves(kids, 5, (group, base, turn) => {
        const trunk = stalk(base, turn, 0.09, 0.83);
        strand(S, trunk);
        group.forEach((_, i) => {
          const a = i * GOLDEN + turn, p = trunk(0.45 + 0.13 * (i % 4)), at = add(p, add(mul(flat(a), 0.26), [0, 0.16, 0]));
          strand(S, quad(p, add(p, mul(flat(a), 0.2)), at));
          for (let j = 0; j < 8; j++) {
            const theta = a + j * TAU / 8, d = norm(add(flat(theta), [0, j % 2 ? 1.25 : 0.5, 0]));
            const k = petal(S, at, d, sideOf(d), j % 2 ? 0.21 : 0.26, 0.065, mul(flat(theta), -1), 0.045);
            if (!j) anchors(group, A, k, middle, i);
          }
        });
      });
    },
    horsetail(S, kids, rng, A) {
      groves(kids, 7, (group, base, turn) => {
        const trunk = stalk(base, turn, 0.05, 1.08);
        strand(S, trunk);
        group.forEach((_, i) => {
          const t = 0.28 + 0.61 * (i + 1) / group.length, at = trunk(t), r = 0.34 * (1 - 0.63 * t);
          loop(S, at, X, Z, 0.034, 0.034);
          for (let j = 0; j < 9; j++) {
            const d = flat(turn + j * TAU / 9 + i * 0.31);
            const id = strand(S, quad(at, add(at, mul(d, 0.66 * r)), add(at, add(mul(d, r), [0, r * 0.56, 0]))));
            if (!j) anchors(group, A, id, tip, i);
          }
        });
      });
    },
    pitcher(S, kids, rng, A) {
      groves(kids, 5, (group, base, turn) => group.forEach((_, i) => {
        const a = turn + i * GOLDEN, stem = stalk(base, a, 0.22 + 0.035 * i, 0.43 + 0.1 * (i % 3)), top = stem(1);
        strand(S, stem);
        const c = add(top, add(mul(flat(a), 0.10), [0, 0.12, 0]));
        const body = (t, angle) => add(c, add(mul(flat(angle), 0.08 + Math.sin(t * Math.PI) * 0.065), [0, (t - 0.6) * 0.34, 0]));
        for (let j = 0; j < 8; j++) strand(S, (t) => body(t, j * TAU / 8));
        for (const t of [0, 0.52, 1]) {
          const k = strand(S, (u) => body(t, u * TAU));
          if (t === 1) anchors(group, A, k, middle, i);
        }
        petal(S, body(1, a), norm(add(flat(a), [0, 0.65, 0])), sideOf(flat(a)), 0.19, 0.075);
      }));
    },
    lichen(S, kids, rng, A) {
      groves(kids, 6, (group, base, turn) => group.forEach((_, i) => {
        const a = turn + i * GOLDEN, p = add(base, mul(flat(a), i ? 0.16 : 0));
        const fork = (p, a, size, depth) => {
          const end = add(p, add(mul(flat(a), size * 0.56), [0, size * 0.88, 0]));
          const k = strand(S, quad(p, add(p, [0, size * 0.60, 0]), end));
          if (depth > 0) for (const d of [-0.8, 0.72]) fork(end, a + d + rng() * 0.32, size * 0.67, depth - 1);
          return k;
        };
        anchors(group, A, fork(p, a, 0.22 + rng() * 0.10, 3), tip, i);
      }));
    },
    coralFungus(S, kids, rng, A) {
      groves(kids, 6, (group, base, turn) => group.forEach((_, i) => {
        const a = turn + i * GOLDEN, h = 0.41 + rng() * 0.24, f = stalk(base, a, 0.12 + 0.032 * i, h);
        const k = strand(S, f);
        anchors(group, A, k, tip, i);
        for (const side of [-1, 0, 1]) {
          const dir = flat(a + side * 1.05), at = f(0.60 + Math.abs(side) * 0.06);
          const end = add(at, add(mul(dir, 0.14), [0, 0.22, 0]));
          strand(S, quad(at, add(at, mul(dir, 0.15)), end));
          for (const bend of [-0.5, 0.5]) strand(S, quad(end, add(end, [0, 0.07, 0]),
            add(end, add(mul(flat(a + side * 1.05 + bend), 0.055), [0, 0.13, 0]))));
        }
      }));
    },
    foxglove(S, kids, rng, A) {
      groves(kids, 6, (group, base, turn) => {
        const a = turn + rng() * TAU, spire = stalk(base, a, 0.085, 1.18);
        strand(S, spire);
        for (let i = 0; i < 4; i++) {
          const b = a + i * GOLDEN + 0.4, d = norm(add(flat(b), [0, 0.28, 0]));
          const at = spire(0.05 + i * 0.035), length = 0.34 - i * 0.025;
          petal(S, at, d, sideOf(d), length, 0.082, UP, -0.055);
        }
        const count = Math.max(4, group.length);
        for (let i = 0; i < count; i++) {
          const frac = i / Math.max(1, count - 1);
          const at = spire(0.38 + frac * 0.54), angle = a + i * GOLDEN * 0.85, out = flat(angle);
          const calyx = add(at, add(mul(out, 0.075), [0, -0.015, 0]));
          strand(S, quad(at, add(at, add(mul(out, 0.045), [0, 0.018, 0])), calyx));
          const bellLen = 0.145 - frac * 0.035, bellR = 0.056 - frac * 0.012;
          const axis = norm(add(mul(out, 0.52), [0, -0.86, 0]));
          const u = sideOf(axis), v = norm(add(mul(out, 0.86), [0, 0.52, 0]));
          for (let j = 0; j < 4; j++) {
            const th = j * TAU / 4, rad = add(mul(u, Math.cos(th)), mul(v, Math.sin(th)));
            strand(S, (t) => add(add(calyx, mul(axis, bellLen * t)), mul(rad, bellR * (0.24 + 0.76 * Math.pow(t, 0.72) + 0.16 * t * t))));
          }
          const mouth = add(calyx, mul(axis, bellLen));
          anchors(group, A, loop(S, mouth, u, v, bellR * 1.12, bellR * 1.04), middle, i);
        }
      });
    },
    bleedingHeart(S, kids, rng, A) {
      groves(kids, 5, (group, base, turn) => {
        const a = turn + rng() * TAU;
        for (let i = 0; i < 3; i++) {
          const b = a + i * TAU / 3 + 0.3, d = norm(add(flat(b), [0, 0.45, 0]));
          petal(S, add(base, [0, 0.04, 0]), d, sideOf(d), 0.27, 0.072, UP, -0.04);
        }
        const arches = [0, 1].map((k) => {
          const dir = flat(a + k * 2.55), reach = k ? 0.39 : 0.46, peak = k ? 0.78 : 0.94;
          const fn = (t) => add(base, add(mul(dir, reach * Math.pow(t, 0.85)), [0, peak * Math.sin(t * Math.PI * 0.76), 0]));
          strand(S, fn);
          return { fn, dir };
        });
        const count = Math.max(4, group.length);
        for (let i = 0; i < count; i++) {
          const arch = arches[i % 2], idx = Math.floor(i / 2), slots = Math.ceil((count - (i % 2)) / 2);
          const frac = slots <= 1 ? 0.65 : 0.42 + 0.50 * idx / (slots - 1);
          const at = arch.fn(frac), top = add(at, [0, -0.055, 0]), sz = 0.072 - frac * 0.015;
          strand(S, quad(at, add(at, [0, -0.025, 0]), top));
          const u = arch.dir, v = sideOf(u);
          const heart = strand(S, (t) => {
            const th = t * TAU;
            const hx = 16 * Math.pow(Math.sin(th), 3) / 16;
            const hy = (13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th)) / 16;
            return add(add(top, mul(u, hx * sz)), [0, (hy - 0.82) * sz, 0]);
          });
          strand(S, (t) => add(add(top, mul(v, Math.sin(t * Math.PI) * sz * 0.42)), [0, -t * sz * 2.05, 0]));
          anchors(group, A, heart, middle, i);
        }
      });
    },
    hollyhock(S, kids, rng, A) {
      groves(kids, 5, (group, base, turn) => {
        const a = turn + rng() * TAU, main = stalk(base, a, 0.055, 1.19), shoot = stalk(base, a + GOLDEN, 0.23, 0.78);
        strand(S, main);
        strand(S, shoot);
        for (let i = 0; i < 4; i++) {
          const angle = a + i * GOLDEN, at = main(0.09 + i * 0.056);
          const d = norm(add(flat(angle), [0, 0.34, 0])), length = 0.39 - i * 0.027;
          petal(S, at, d, sideOf(d), length, 0.11 - i * 0.011, UP, -0.045);
          strand(S, (t) => add(add(at, mul(d, length * t)), [0, -0.045 * t * t, 0]));
        }
        for (let i = 0; i < 5; i++) {
          const angle = a + i * GOLDEN, d = flat(angle), u = sideOf(d);
          const v = norm(add(UP, mul(d, -0.32))), face = norm(add(d, [0, 0.32, 0]));
          const at = i === 4 ? shoot(0.84) : main(0.51 + i * 0.138);
          const c = add(at, add(mul(d, 0.083), [0, 0.027, 0])), r = i === 4 ? 0.118 : 0.139 - i * 0.013;
          strand(S, quad(at, add(at, mul(d, 0.045)), c));
          anchors(group, A, loop(S, c, u, v, r * 0.23, r * 0.23), middle, i);
          for (let j = 0; j < 5; j++) {
            const b = j * TAU / 5;
            const dir = add(mul(u, Math.cos(b)), mul(v, Math.sin(b)));
            const side = add(mul(u, -Math.sin(b)), mul(v, Math.cos(b)));
            petal(S, c, dir, side, r, r * 0.43, face, r * 0.36);
          }
        }
      });
    },
    artichoke(S, kids, rng, A) {
      groves(kids, 6, (group, base, turn) => {
        const a = turn + rng() * TAU;
        for (let i = 0; i < 5; i++) {
          const angle = a + i * GOLDEN, d = flat(angle), side = sideOf(d), at = add(base, [0, 0.035 + i * 0.012, 0]);
          const length = 0.39 + (i % 3) * 0.043;
          const rib = (t) => add(add(at, mul(d, length * t)), [0, 0.68 * t - 0.60 * t * t, 0]);
          strand(S, rib);
          strand(S, (t) => {
            const b = t * TAU, s = (1 - Math.cos(b)) / 2;
            const w = 0.093 * Math.sin(b) * (1 - s * 0.46) * (0.57 + 0.43 * Math.cos(s * TAU * 5));
            return add(rib(s), mul(side, w));
          });
        }
        for (let i = 0; i < 2; i++) {
          const angle = a + i * GOLDEN, stem = stalk(base, angle, i ? 0.28 : 0.07, i ? 0.70 : 0.93);
          const side = sideOf(flat(angle)), at = stem(1), r = i ? 0.126 : 0.162, h = i ? 0.22 : 0.28;
          for (const offset of [-1, 0, 1]) strand(S, (t) => add(stem(t), mul(side, offset * (0.028 - 0.015 * t))));
          for (let j = 0; j < 3; j++) {
            const n = j === 2 ? 4 : 5, low = j * 0.26, high = 0.53 + j * 0.235;
            for (let k = 0; k < n; k++) {
              const b = angle + j * GOLDEN + k * TAU / n;
              const id = strand(S, (t) => {
                const c = t * TAU, s = (1 - Math.cos(c)) / 2, y = low + (high - low) * s;
                const width = (j === 2 ? 0.88 : 0.77) * Math.sin(c) * (1 - s * 0.48);
                const radius = r * (0.14 + 0.86 * Math.sin(y * Math.PI)) + 0.023 * s * s * (1 - y);
                return add(add(at, mul(flat(b + width), radius)), [0, h * y, 0]);
              });
              if (!k) anchors(group, A, id, middle, j * 2 + i);
            }
          }
        }
      });
    },
    allium(S, kids, rng, A) {
      groves(kids, 4, (group, base, turn) => {
        for (let j = 0; j < 4; j++) {
          const b = turn + j * TAU / 4 + 0.4 + rng() * 0.3, d = norm(add(flat(b), [0, 2.2, 0]));
          petal(S, base, d, sideOf(d), 0.40 + 0.05 * (j % 2), 0.028, norm(add(flat(b), [0, -0.7, 0])), 0.2);
        }
        const n = Math.max(2, group.length), rays = Math.min(12, Math.max(7, Math.round(28 / n)));
        for (let i = 0; i < n; i++) {
          const a = turn + i * GOLDEN + 0.3, f = stalk(base, a, i ? 0.10 + 0.03 * (i % 3) : 0.03, 0.82 + 0.13 * (i % 3));
          const c = f(1), r = 0.11 + 0.02 * (i % 2);
          anchors(group, A, strand(S, f), tip, i);
          for (let k = 0; k < rays; k++) {
            const y = 1 - 2 * (k + 0.5) / rays, rr = Math.sqrt(Math.max(0, 1 - y * y)), phi = a + k * GOLDEN;
            const d = [rr * Math.cos(phi), y, rr * Math.sin(phi)], side = sideOf(d);
            strand(S, (t) => add(c, add(mul(d, r * Math.min(1, t / 0.85)), mul(side, 0.02 * Math.max(0, t - 0.85) / 0.15))));
          }
        }
      });
    },
    columbine(S, kids, rng, A) {
      groves(kids, 3, (group, base, turn) => {
        for (let j = 0; j < 2; j++) {
          const b = turn + Math.PI + j * 2.4, end = add(base, add(mul(flat(b), 0.18), [0, 0.22, 0]));
          strand(S, quad(base, add(base, add(mul(flat(b), 0.06), [0, 0.2, 0])), end));
          for (const off of [-1.1, 0, 1.1]) {
            const d = norm(add(flat(b + off), [0, 0.35, 0]));
            petal(S, end, d, sideOf(d), 0.09, 0.045, UP, 0.015);
          }
        }
        const n = Math.max(2, group.length), stem = stalk(base, turn, 0.06, 0.62);
        strand(S, stem);
        for (let i = 0; i < n; i++) {
          const a = turn + i * GOLDEN + 0.6, p = stem(0.45 + 0.4 * i / Math.max(1, n - 1));
          const reach = 0.17 + 0.03 * (i % 2), rise = 0.16 + 0.04 * (i % 3);
          const c = add(p, add(mul(flat(a), reach), [0, rise, 0]));
          anchors(group, A, strand(S, quad(p, add(p, add(mul(flat(a), reach * 0.6), [0, rise * 1.6, 0])), c)), tip, i);
          const d = norm(add(mul(flat(a), 0.45), [0, -1, 0])), back = mul(d, -1);
          const u = flat(a + Math.PI / 2), v = norm(add(flat(a), [0, 0.45, 0]));
          const ring = (th) => add(mul(u, Math.cos(th)), mul(v, Math.sin(th)));
          for (let k = 0; k < 5; k++) {
            const th = k * TAU / 5 + rng() * 0.2, e = ring(th), w = ring(th + Math.PI / 2);
            petal(S, c, norm(add(e, mul(d, 0.35))), w, 0.11, 0.03);
            const s = ring(th + TAU / 10);
            const P = [add(c, add(mul(d, 0.05), mul(s, 0.025))), add(c, mul(s, 0.04)),
              add(c, add(mul(back, 0.15), mul(s, 0.04))), add(c, add(mul(back, 0.12), mul(s, 0.08)))];
            strand(S, (t) => {
              const q = 1 - t;
              return add(add(mul(P[0], q * q * q), mul(P[1], 3 * q * q * t)), add(mul(P[2], 3 * q * t * t), mul(P[3], t * t * t)));
            });
          }
          loop(S, add(c, mul(d, 0.04)), u, v, 0.03, 0.03);
        }
      });
    },
  };
}

export function specimenModels({ strand, petal, loop, quad, flat, add, mul, norm, sideOf, TAU, L }) {
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));
  const UP = [0, 1, 0], X = [1, 0, 0], Z = [0, 0, 1];
  const middle = Math.floor(L / 2);
  const tip = L - 1;
  const anchors = (children, set, id, point, index) => { if (children[index]) set.set(children[index].id, [id, point]); };
  const dot = (D, p, size = 1.2) => { if (D) D.push([p[0], p[1], p[2], size, 0]); };

  // Helper: veined botanical blade along a spine curve `rib(t)` with side vector `s`, half-width `hw`, and fine chevron hatching.
  const veinedBlade = (S, rib, s, hw, veins = true) => {
    strand(S, rib);
    for (const side of [-1, 1]) {
      // Outer margin
      strand(S, (t) => add(rib(t), mul(s, side * hw * Math.sin(t * Math.PI) * (1 - 0.30 * t))));
      // Inner parallel vein
      strand(S, (t) => add(rib(t), mul(s, side * hw * 0.48 * Math.sin(t * Math.PI) * (1 - 0.30 * t))));
    }
    if (veins) {
      // Zigzag cross-venation running along the blade
      strand(S, (t) => {
        const steps = 10, seg = t * steps, side = (Math.floor(seg) % 2 === 0 ? 1 : -1);
        const frac = seg - Math.floor(seg);
        const u = Math.min(0.95, 0.08 + 0.84 * t);
        const w = hw * 0.82 * Math.sin(u * Math.PI) * (1 - 0.30 * u);
        return add(rib(u), mul(s, side * w * (frac < 0.5 ? frac * 2 : 2 - frac * 2)));
      });
    }
  };

  // Helper: lobed maple/heracleum-style leaflet at `base` pointing along `dir` with side `s` and `size`.
  const lobedLeaf = (S, base, dir, s, size) => {
    const up = [0, 0.22, 0];
    const pt = (u, v) => add(base, add(mul(dir, u * size), add(mul(s, v * size), mul(up, u * (1 - u) * size))));
    // Serrated 5-lobe outline
    strand(S, (t) => {
      const th = (t - 0.5) * Math.PI * 1.45;
      const lobe = 0.58 + 0.42 * Math.pow(Math.abs(Math.cos(th * 2.5)), 0.7) + 0.08 * Math.sin(th * 15);
      const r = lobe * Math.sin(t * Math.PI);
      return pt(Math.cos(th) * r * 0.95 + 0.08, Math.sin(th) * r * 0.85);
    });
    // Midrib + 4 radiating lobe veins
    for (const ang of [-1.05, -0.52, 0, 0.52, 1.05]) {
      const len = ang === 0 ? 0.92 : Math.abs(ang) < 0.7 ? 0.74 : 0.50;
      strand(S, (t) => pt(Math.cos(ang) * len * t + 0.06 * (1 - t), Math.sin(ang) * len * t * 0.82));
    }
  };

  return {
    // Specimen 1: Crown Imperial (Fritillaria imperialis) — fluted stem, veined sweeping sword leaves,
    // double-outlined apical crown tuft, richly ribbed pendant bell flowers with inner filaments and drifting pollen.
    crownImperial(S, kids, rng, A, D) {
      const turn = rng() * TAU;
      const spine = (t) => [Math.sin(t * 2.2 + turn) * 0.026 * t, 0.96 * t, Math.cos(t * 2.2 + turn) * 0.020 * t];
      // Multi-flute central stem (6 flutes + subtle base ring)
      for (let f = 0; f < 6; f++) {
        const a = turn + f * TAU / 6, fl = flat(a);
        strand(S, (t) => add(spine(t), mul(fl, 0.027 * (1 - 0.35 * t))));
      }
      // Double dotted soil ring at base
      for (let i = 0; i < 24; i++) {
        const a = i * TAU / 24 + rng() * 0.12;
        dot(D, [Math.cos(a) * (0.11 + (i % 2) * 0.032), 0.012, Math.sin(a) * (0.11 + (i % 2) * 0.032)], 0.85);
      }
      // Sweeping veined sword leaves radiating from lower half
      for (let i = 0; i < 8; i++) {
        const a = turn + i * GOLDEN + 0.25, d = flat(a), s = sideOf(d);
        const startY = 0.05 + (i % 4) * 0.068, at = spine(startY / 0.96);
        const reach = 0.45 + (i % 3) * 0.05, peak = 0.27 + (i % 3) * 0.055;
        const rib = (t) => add(at, add(mul(d, reach * t), [0, peak * Math.sin(t * Math.PI * 0.88) - 0.15 * t * t, 0]));
        veinedBlade(S, rib, s, 0.048, true);
      }
      // Apical crown tuft of double-outlined arching bracts at summit
      const summit = spine(1);
      for (let i = 0; i < 9; i++) {
        const a = turn + i * TAU / 9 + 0.18, d = flat(a), s = sideOf(d);
        const len = 0.19 + (i % 2) * 0.055;
        const bract = (t) => add(summit, add(mul(d, len * t), [0, 0.145 * Math.sin(t * Math.PI * 0.72) + 0.04 * t, 0]));
        strand(S, bract);
        for (const side of [-1, 1]) strand(S, (t) => add(bract(t), mul(s, side * 0.019 * Math.sin(t * Math.PI))));
      }
      // Whorl of richly ribbed pendant bell flowers beneath the crown
      const hub = spine(0.95);
      const count = Math.max(5, Math.min(8, kids.length));
      for (let i = 0; i < count; i++) {
        const a = turn + i * TAU / count + 0.3, out = flat(a), side = sideOf(out);
        const reach = 0.165 + (i % 2) * 0.045;
        const calyx = add(hub, add(mul(out, reach), [0, -0.055 - (i % 2) * 0.03, 0]));
        strand(S, quad(hub, add(hub, add(mul(out, reach * 0.65), [0, 0.075, 0])), calyx));
        const bellLen = 0.24, bellR = 0.092;
        const axis = norm(add(mul(out, 0.15), [0, -0.99, 0]));
        const u = side, v = norm(add(mul(out, 0.99), [0, 0.15, 0]));
        // 9 curved fluted bell ribs with recurved flared lip
        for (let r = 0; r < 9; r++) {
          const th = r * TAU / 9, rad = add(mul(u, Math.cos(th)), mul(v, Math.sin(th)));
          strand(S, (t) => {
            const flare = 0.20 + 0.80 * Math.pow(t, 0.62) + 0.28 * Math.pow(t, 3.2);
            return add(add(calyx, mul(axis, bellLen * t)), mul(rad, bellR * flare));
          });
        }
        // Transverse mid-bell mesh ring + scalloped mouth rim
        loop(S, add(calyx, mul(axis, bellLen * 0.56)), u, v, bellR * 0.78, bellR * 0.76, 0.012);
        const mouth = add(calyx, mul(axis, bellLen));
        const rim = loop(S, mouth, u, v, bellR * 1.24, bellR * 1.18, 0.018);
        anchors(kids, A, rim, middle, i);
        // Delicate inner stamen filaments hanging inside bell
        for (let st = 0; st < 3; st++) {
          const sa = st * TAU / 3 + a, sdir = add(mul(u, Math.cos(sa)), mul(v, Math.sin(sa)));
          strand(S, (t) => add(add(calyx, mul(axis, bellLen * 0.95 * t)), mul(sdir, bellR * 0.28 * t)));
        }
        // Soft cloud of drifting pollen dots below each bell
        for (let p = 0; p < 16; p++) {
          const pa = rng() * TAU, pr = rng() * 0.12, drop = 0.015 + rng() * 0.16;
          dot(D, add(mouth, add(mul(flat(pa), pr), [0, -drop, 0])), 0.8 + rng() * 0.75);
        }
      }
      for (let i = count; i < kids.length; i++) {
        const a = turn + i * GOLDEN, out = flat(a);
        const k = strand(S, quad(hub, add(hub, mul(out, 0.12)), add(hub, add(mul(out, 0.22), [0, -0.18, 0]))));
        anchors(kids, A, k, tip, i);
      }
    },

    // Specimen 2: Spore Fountain (Papaver / Seed Capsule) — sinuous fluted stalk, bristled calyx collar,
    // intricately ribbed capsule with veined scalloped crown petals, and a cascading fountain of luminous spores.
    sporeFountain(S, kids, rng, A, D) {
      const turn = rng() * TAU, dir = flat(turn), side = sideOf(dir);
      const stem = (t) => add(mul(dir, 0.075 * Math.sin(t * Math.PI * 1.35)), add(mul(side, 0.03 * Math.sin(t * Math.PI)), [0, 0.72 * t, 0]));
      // Sinuous 5-flute curving stem
      for (let f = 0; f < 5; f++) {
        const a = turn + f * TAU / 5;
        strand(S, (t) => add(stem(t), mul(flat(a + t * 2.4), 0.020 * (1 - 0.25 * t))));
      }
      const neck = stem(1);
      loop(S, neck, X, Z, 0.048, 0.048);
      // Bristled calyx cilia collar right beneath the capsule
      for (let c = 0; c < 10; c++) {
        const a = turn + c * TAU / 10, fl = flat(a);
        strand(S, (t) => add(neck, add(mul(fl, 0.045 + 0.035 * t), [0, -0.018 * t, 0])));
      }
      // Sculpted ribbed seed capsule (14 meridians + 3 latitude mesh rings)
      const capH = 0.30, capR = 0.18;
      for (let m = 0; m < 14; m++) {
        const a = turn + m * TAU / 14, fl = flat(a);
        strand(S, (t) => {
          const r = capR * (0.20 + 0.80 * Math.sin(t * Math.PI * 0.88));
          return add(neck, add(mul(fl, r), [0, capH * t, 0]));
        });
      }
      loop(S, add(neck, [0, capH * 0.30, 0]), X, Z, capR * 0.84, capR * 0.84);
      loop(S, add(neck, [0, capH * 0.58, 0]), X, Z, capR * 1.00, capR * 1.00);
      loop(S, add(neck, [0, capH * 0.85, 0]), X, Z, capR * 0.74, capR * 0.74);
      // Scalloped radial crown disc with veined petals
      const crown = add(neck, [0, capH, 0]);
      const lobes = Math.max(12, Math.min(16, kids.length + 4));
      for (let i = 0; i < lobes; i++) {
        const a = turn + i * TAU / lobes, d = norm(add(flat(a), [0, 0.44, 0])), sd = sideOf(flat(a));
        const k = petal(S, crown, d, sd, 0.145, 0.038, UP, 0.035);
        // Fine central midrib & feather vein inside each crown lobe
        strand(S, (t) => add(crown, add(mul(d, 0.135 * t), [0, 0.035 * Math.sin(t * Math.PI), 0])));
        anchors(kids, A, k, middle, i);
      }
      for (let i = lobes; i < kids.length; i++) anchors(kids, A, 0, tip, i);
      // Dense cascading spore fountain curtain pouring down around the capsule
      for (let stream = 0; stream < 22; stream++) {
        const a = turn + stream * TAU / 22 + (rng() - 0.5) * 0.22;
        const maxR = 0.27 + rng() * 0.15;
        for (let step = 0; step < 11; step++) {
          const u = (step + rng() * 0.85) / 11;
          const r = 0.09 + (maxR - 0.09) * Math.pow(u, 0.50);
          const y = (neck[1] + capH) * (1 - u * u * 0.96) + 0.03 * Math.sin(u * Math.PI);
          const jitter = (rng() - 0.5) * 0.048;
          dot(D, [Math.cos(a + jitter) * r, Math.max(0.015, y), Math.sin(a + jitter) * r], 0.9 + rng() * 1.0);
        }
      }
      // Shimmering wide spore ring pool at the base
      for (let p = 0; p < 150; p++) {
        const a = rng() * TAU;
        const r = 0.15 + Math.pow(rng(), 0.72) * 0.30;
        const y = 0.01 + rng() * 0.055 * (1 - Math.abs(r - 0.30) / 0.22);
        dot(D, [Math.cos(a) * r, Math.max(0.008, y), Math.sin(a) * r], 0.95 + rng() * 1.15);
      }
    },

    // Specimen 3: Giant Compound Umbel (Heracleum / Queen Anne's Lace) — fluted hollow stem with sheath collar,
    // detailed deeply-lobed compound basal leaves, massive tiered umbels of lacy umbellets and drifting seeds.
    giantUmbel(S, kids, rng, A, D) {
      const turn = rng() * TAU;
      // Fluted hollow main trunk (6 flutes + node rings + cupped basal sheath)
      const mainH = 0.90;
      for (let f = 0; f < 6; f++) {
        const a = turn + f * TAU / 6, fl = flat(a);
        strand(S, (t) => add(mul(fl, 0.038 * (1 - 0.44 * t)), [0, mainH * t, 0]));
      }
      loop(S, [0, 0.18, 0], X, Z, 0.048, 0.048);
      loop(S, [0, 0.32, 0], X, Z, 0.036, 0.036);
      // Secondary leaning stalk (3 flutes)
      const secDir = flat(turn + 2.35), secSide = sideOf(secDir), secTop = add(mul(secDir, 0.25), [0, 0.58, 0]);
      for (const off of [-0.012, 0, 0.012]) {
        strand(S, quad(mul(secSide, off), add(mul(secDir, 0.11), add(mul(secSide, off * 0.7), [0, 0.31, 0])), add(secTop, mul(secSide, off * 0.4))));
      }
      // Detailed deeply-lobed compound basal leaves fanning out near base
      for (let i = 0; i < 4; i++) {
        const a = turn + i * TAU / 4 + 0.45, d = flat(a), s = sideOf(d);
        const leafLen = 0.36 + (i % 2) * 0.06;
        const petiole = (t) => add(mul(d, leafLen * t), [0, 0.14 + 0.14 * Math.sin(t * Math.PI * 0.85) - 0.12 * t, 0]);
        strand(S, petiole);
        // Terminal lobed leaflet + 2 lateral lobed leaflets along the petiole
        lobedLeaf(S, petiole(0.95), d, s, 0.14);
        lobedLeaf(S, petiole(0.55), norm(add(d, mul(s, 0.85))), norm(add(s, mul(d, -0.85))), 0.11);
        lobedLeaf(S, petiole(0.55), norm(add(d, mul(s, -0.85))), norm(add(s, mul(d, 0.85))), 0.11);
      }
      // Helper to build a lacy compound umbel dome
      const buildUmbel = (hub, rays, radius, dome, assignStart) => {
        for (let i = 0; i < rays; i++) {
          const ring = i < Math.ceil(rays * 0.35) ? 0.50 : 1.0;
          const a = turn + i * GOLDEN * 1.4, out = flat(a);
          const end = add(hub, add(mul(out, radius * ring), [0, dome * (1 - 0.44 * ring * ring), 0]));
          const rayId = strand(S, quad(hub, add(hub, add(mul(out, radius * ring * 0.45), [0, dome * 0.86, 0])), end));
          if (assignStart !== null) anchors(kids, A, rayId, tip, assignStart + i);
          // Secondary starry umbellet (7 fine pedicels + lacy rim loop + floret dots)
          const subR = radius * 0.21;
          for (let j = 0; j < 7; j++) {
            const b = a + j * TAU / 7, sd = flat(b);
            const tipPt = add(end, add(mul(sd, subR), [0, subR * 0.42, 0]));
            strand(S, (t) => add(end, add(mul(sd, subR * t), [0, subR * 0.42 * Math.sin(t * Math.PI * 0.6), 0])));
            dot(D, tipPt, 0.85 + rng() * 0.45);
          }
          loop(S, add(end, [0, subR * 0.38, 0]), X, Z, subR * 0.92, subR * 0.92);
        }
      };
      // Primary dome umbel + secondary side umbel
      const mainRays = Math.max(12, Math.min(16, kids.length + 3));
      buildUmbel([0, mainH, 0], mainRays, 0.43, 0.19, 0);
      buildUmbel(secTop, 7, 0.23, 0.11, mainRays);
      // Drifting seeds beneath the canopy
      for (let p = 0; p < 32; p++) {
        const a = rng() * TAU, r = 0.12 + rng() * 0.35, y = 0.06 + rng() * 0.48;
        dot(D, [Math.cos(a) * r, y, Math.sin(a) * r], 0.85 + rng() * 0.6);
      }
    },

    // Specimen 4 (Original): Passionflower (Passiflora) — helically braided vine pillar with tendrils,
    // intricately veined palmate foliage, radial mandala bloom with two-tier filamentous corona halo and stamen spire.
    passionflower(S, kids, rng, A, D) {
      const turn = rng() * TAU;
      // Braided 3-strand helical vine pillar
      const h = 0.78;
      for (let f = 0; f < 3; f++) {
        const off = turn + f * TAU / 3;
        strand(S, (t) => [Math.cos(t * TAU * 1.5 + off) * (0.032 * (1 - 0.3 * t)), h * t, Math.sin(t * TAU * 1.5 + off) * (0.032 * (1 - 0.3 * t))]);
      }
      // Delicate curling tendrils
      for (let i = 0; i < 4; i++) {
        const a = turn + i * TAU / 4 + 0.7, out = flat(a), s = sideOf(out);
        const start = [0, 0.22 + i * 0.14, 0];
        strand(S, (t) => {
          const coil = t * TAU * 2.8;
          return add(start, add(mul(out, 0.25 * t + 0.026 * Math.cos(coil)), add(mul(s, 0.026 * Math.sin(coil)), [0, 0.06 * Math.sin(t * Math.PI), 0])));
        });
      }
      // Veined palmate 3-lobed leaves on lower stem
      for (let i = 0; i < 4; i++) {
        const a = turn + i * GOLDEN + 0.4, d = flat(a);
        const at = [0, 0.15 + i * 0.10, 0];
        const stemEnd = add(at, add(mul(d, 0.14), [0, 0.05, 0]));
        strand(S, quad(at, add(at, mul(d, 0.08)), stemEnd));
        for (const off of [-0.85, 0, 0.85]) {
          const ld = flat(a + off), ls = sideOf(ld);
          const len = off === 0 ? 0.18 : 0.135;
          const rib = (t) => add(stemEnd, add(mul(ld, len * t), [0, 0.035 * Math.sin(t * Math.PI) - 0.02 * t * t, 0]));
          veinedBlade(S, rib, ls, off === 0 ? 0.044 : 0.034, true);
        }
      }
      // Tilted radial mandala bloom facing upward-forward
      const center = [0, h + 0.04, 0];
      const tilt = flat(turn + 0.3);
      const normal = norm(add(mul(tilt, 0.42), [0, 0.91, 0]));
      const u = sideOf(tilt), v = norm(add(mul(tilt, -0.91), [0, 0.42, 0]));
      const inPlane = (th, r) => add(mul(u, Math.cos(th) * r), mul(v, Math.sin(th) * r));
      // 5 outer veined sepals + 5 inner veined petals
      const totalPetals = Math.max(10, kids.length);
      for (let i = 0; i < 10; i++) {
        const th = i * TAU / 10, dir = inPlane(th, 1), side = inPlane(th + Math.PI / 2, 1);
        const len = i % 2 === 0 ? 0.35 : 0.31, w = i % 2 === 0 ? 0.072 : 0.058;
        const pdir = norm(add(dir, mul(normal, -0.14)));
        const k = petal(S, center, pdir, side, len, w, normal, 0.05);
        // Internal midrib + twin veins inside each petal/sepal
        strand(S, (t) => add(center, add(mul(pdir, len * t), mul(normal, 0.05 * Math.sin(t * Math.PI)))));
        for (const sv of [-0.38, 0.38]) {
          strand(S, (t) => add(center, add(mul(pdir, len * t), add(mul(side, sv * w * Math.sin(t * Math.PI)), mul(normal, 0.045 * Math.sin(t * Math.PI))))));
        }
        anchors(kids, A, k, middle, i);
      }
      // Two-tier dense filamentous corona halo (32 outer wavy filaments + concentric rings)
      for (let i = 0; i < 32; i++) {
        const th = i * TAU / 32, dir = inPlane(th, 1), side = inPlane(th + Math.PI / 2, 1);
        const len = i % 2 === 0 ? 0.22 : 0.16;
        strand(S, (t) => add(center, add(mul(dir, 0.045 + len * t), add(mul(side, 0.008 * Math.sin(t * TAU * 1.5)), mul(normal, 0.048 * Math.sin(t * Math.PI * 0.85) + 0.02 * t)))));
      }
      loop(S, add(center, mul(normal, 0.036)), u, v, 0.25, 0.25);
      loop(S, add(center, mul(normal, 0.046)), u, v, 0.14, 0.14);
      // Elevated central reproductive spire with 5 looped stamen arms
      const spireTop = add(center, mul(normal, 0.23));
      strand(S, (t) => add(center, mul(normal, 0.23 * t)));
      for (let i = 0; i < 5; i++) {
        const th = i * TAU / 5 + 0.2, dir = inPlane(th, 1), side = inPlane(th + Math.PI / 2, 1);
        const anther = add(spireTop, add(mul(dir, 0.115), mul(normal, -0.02)));
        const k = strand(S, quad(spireTop, add(spireTop, add(mul(dir, 0.06), mul(normal, 0.03))), anther));
        loop(S, anther, dir, side, 0.022, 0.011);
        if (10 + i < totalPetals) anchors(kids, A, k, tip, 10 + i);
      }
      // 3 arching stigma styles above the spire
      for (let i = 0; i < 3; i++) {
        const th = i * TAU / 3 + 0.5, dir = inPlane(th, 1), side = inPlane(th + Math.PI / 2, 1);
        const stigma = add(spireTop, add(mul(dir, 0.07), mul(normal, 0.09)));
        strand(S, quad(spireTop, add(spireTop, mul(normal, 0.08)), stigma));
        loop(S, stigma, dir, side, 0.016, 0.016);
      }
      // Orbiting luminous pollen motes around the corona halo
      for (let p = 0; p < 80; p++) {
        const th = rng() * TAU, r = 0.13 + rng() * 0.23, lift = (rng() - 0.35) * 0.16;
        dot(D, add(center, add(inPlane(th, r), mul(normal, lift))), 0.8 + rng() * 0.8);
      }
    },
  };
}
