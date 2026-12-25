// The garden's plants are only PLANT_PICKS, and connections are drawn by CONNECTORS. The full catalog lives in redesign_experiment/assets/garden/catalog.
import { DESIGNS, DRAWN_CONNECTORS, drawDesign, drawnTiming, drawDrawnConnector } from "./garden-designs.js";

export const PLANT_PICKS = {
  native: [ "artichoke", "bamboo", "chrysanthemum", "crownImperial", "dandelion", "fern", "foxglove", "hogweed", "horsetail", "lily", "mushroom", "palm", "passionflower", "redwood", "sporeFountain" ],
  forms: [ "alder-catkins", "bristlecone-snag", "creature-bell-jelly", "creature-button-snail", "creature-kettle-crab", "creature-reef-loom", "creature-tide-ray", "filter-fungus", "forest-birch", "grove-ginkgo-fall", "grove-lebanon-terraces", "grove-moss-curtain", "mono-tufa-spring" ],
  drawn: [ "anemone", "axolotl", "monstera", "sunflower" ]
};

export const CONNECTORS = [ "ebb-channel", "process-braided-meltwater", "skipping" ];

var ApprovedGallery = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
      get: () => from[key],
      enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
    });
    return to;
  };
  var kg_approved_registry_exports = {};
  ((target, all) => {
    for (var name in all) __defProp(target, name, {
      get: all[name],
      enumerable: true
    });
  })(kg_approved_registry_exports, {
    approvedForms: () => approvedForms,
    drawOriginalConnector: () => drawOriginalConnector,
    connectorTiming: () => connectorTiming
  });
  Math.PI;
  var {sin: sin, cos: cos, PI: PI} = Math;
  Math.cos(.7);
  Math.sin(.7);
  var turn = 2 * Math.PI;
  var golden = 2.399963229728653;
  var level = stage => ({
    new: 0,
    regular: 1,
    specimen: 2
  }[stage]);
  var polar = (p2, a, r, h = 0) => [ p2[0] + r * Math.cos(a), p2[1] + h, p2[2] + r * Math.sin(a) ];
  function pen({api: api, S: S, tint: tint, move: move, kids: kids, A: A}) {
    let used = 0;
    function draw(fn, color) {
      const id = api.strand(S, fn);
      if (color) tint?.(id, color);
      return id;
    }
    function ring2(p2, rx, rz, color, shape = () => 1) {
      return draw(t => {
        const a = t * turn, r = shape(a);
        return [ p2[0] + rx * r * Math.cos(a), p2[1], p2[2] + rz * r * Math.sin(a) ];
      }, color);
    }
    return {
      draw: draw,
      ring: ring2,
      orb: function orb(p2, rx, ry, rz, color) {
        const id = ring2(p2, rx, rz, color);
        for (const a of [ 0, Math.PI / 2 ]) draw(t => polar(p2, a, (a ? rz : rx) * Math.cos(turn * t), ry * Math.sin(turn * t)), color);
        return id;
      },
      site: function site(id, sample3 = 0) {
        if (kids[used]) A.set(kids[used].id, [ id, sample3 ]);
        used++;
      },
      sway: function sway(id, amp = .018, phase = 0) {
        move?.(id, (p2, t, s) => [ amp * p2[1] * Math.sin(s + phase - .8 * p2[1]), 0, .48 * amp * p2[1] * Math.cos(s + phase - .8 * p2[1]) ]);
      },
      arc: (a, b, c, color) => draw(api.quad(a, b, c), color),
      count: n => Math.max(n, kids.length)
    };
  }
  var golden2 = Math.PI * (3 - Math.sqrt(5));
  var treeTypes = [ "cedar", "camphor", "birch", "willow", "poplar" ];
  var crowns = {
    cedar: {
      width: level2 => .4 * (1 - level2 * .91),
      rise: -.15,
      base: .23,
      depth: .72,
      thickness: .024,
      branches: 5
    },
    camphor: {
      width: level2 => .34 * (.64 + .48 * Math.sin(Math.PI * level2)),
      rise: .48,
      base: .29,
      depth: .55,
      thickness: .041,
      branches: 4
    },
    birch: {
      width: level2 => .26 * (1 - level2 * .58),
      rise: .67,
      base: .38,
      depth: .55,
      thickness: .018,
      branches: 2
    },
    willow: {
      width: level2 => .42 * (1 - level2 * .45),
      rise: .67,
      base: .38,
      depth: .55,
      thickness: .033,
      branches: 2
    },
    poplar: {
      width: level2 => .16 * (1 - level2 * .72),
      rise: 2.8,
      base: .3,
      depth: .59,
      thickness: .022,
      branches: 4
    }
  };
  var established = {
    umwixasws: "birch",
    umwixb2wh: "cedar",
    umwj20i3k: "willow",
    "ufbda9578-0bcb-4f51-9a7a-a9682a95a7f6": "camphor",
    "ufdf07e0b-ff08-49b9-8045-d7d66db48dc4": "poplar",
    "u76f44fb7-7a6a-4878-9a03-73e1a7d62b04": "birch",
    "u3c1d1a00-79f9-4bf6-b21a-06772d118c1a": "cedar"
  };
  function model({node: node, stage: stage, api: api, S: S, r: r, A: A}) {
    const {strand: strand2, quad: quad, TAU: TAU9, L: L} = api;
    const tree = established[node.id] || treeTypes[Math.floor(r() * treeTypes.length)];
    const crown3 = crowns[tree];
    const juvenile = stage === "new", mature = stage === "specimen";
    const h = (juvenile ? .38 : mature ? 1.1 : .83) * (.92 + .16 * r());
    const phase = r() * TAU9, inks = [], twigs = [];
    function draw(fn, ink2) {
      const id = strand2(S, fn);
      inks[id] = ink2;
      return id;
    }
    const at = (p2, a, out, up2) => [ p2[0] + Math.cos(a) * out, p2[1] + up2, p2[2] + Math.sin(a) * out ];
    function curve2(start, middle2, end, ink2) {
      return draw(quad(start, middle2, end), ink2);
    }
    function leaf2(p2, a, size, ink2, drop) {
      return draw(t => {
        const angle2 = t * TAU9, span5 = (1 - Math.cos(angle2)) * .5;
        const side2 = Math.sin(angle2) * size * (tree === "birch" ? .26 : .31) * (1 - .4 * span5);
        const mid = at(p2, a, span5 * size, Math.sin(Math.PI * span5) * size * .17 + span5 * size * drop);
        return at(mid, a + Math.PI / 2, side2, side2 * .62);
      }, ink2);
    }
    const trunkInk = tree === "birch" ? 6 : 3;
    const stems = !juvenile && tree === "birch" ? mature ? 3 : 2 : 1;
    const whorls = juvenile ? 3 : mature ? 7 : 5;
    for (let stem3 = 0; stem3 < stems; stem3++) {
      const angle2 = phase + stem3 * golden2, scale3 = 1 - stem3 * .12;
      const base2 = at([ 0, 0, 0 ], angle2, stem3 * .035, 0);
      const trunk = t => at(base2, angle2 + Math.sin(t * 3) * .48, h * (tree === "camphor" ? .12 * Math.sin(t * 4) : (.044 + .14 * stem3) * t * t), h * scale3 * t);
      const rad = h * crown3.thickness;
      for (let i = 0; i < (juvenile ? 2 : 4); i++) {
        draw(t => at(trunk(t), angle2 + i * TAU9 / 4, rad * (1 - t * .94), 0), trunkInk);
        if (!juvenile) curve2(at(base2, angle2 + i * 1.57, h * .16, 0), at(base2, angle2 + i * 1.57, h * .045, .008), at(trunk(.12), angle2 + i * 1.57, rad * .7, 0), trunkInk);
      }
      if (tree === "birch" && !juvenile) for (let i = 0; i < 9; i++) {
        const ht = .1 + i * .073, k = angle2 + i * golden2;
        draw(t => at(trunk(ht + .012 * t), k + t * 1.7, rad * (1 - ht * .92) * 1.15, 0), 3);
      }
      for (let row = 0; row < whorls; row++) {
        const level2 = (row + .3) / whorls, ht = crown3.base + level2 * crown3.depth;
        const count = juvenile ? Math.min(3, crown3.branches) : crown3.branches;
        for (let branch = 0; branch < count; branch++) {
          const a = angle2 + row * golden2 + branch * TAU9 / count + r() * .45;
          const start = trunk(ht), reach = h * scale3 * (.92 + .15 * r()) * crown3.width(level2);
          const rise2 = reach * crown3.rise;
          const middle2 = at(start, a + .09, reach * .46, tree === "cedar" ? -reach * .18 : rise2 * .08);
          const end = at(start, a, reach, rise2);
          const spine = quad(start, middle2, end);
          const bough3 = draw(spine, tree === "cedar" ? 1 : trunkInk);
          twigs.push([ bough3, L - 1 ]);
          if (tree === "willow") for (let j = 0; j < (juvenile ? 3 : 7); j++) {
            const base3 = spine(.26 + j * (juvenile ? .22 : .1)), dir = a + (j % 2 ? 1 : -1) * .73;
            const drape = (.16 + .33 * r()) * h * Math.min(1, base3[1] / (.52 * h));
            const tip = at(base3, dir, reach * .29, -drape);
            const switchCurve = quad(base3, at(base3, dir, reach * .39, -drape * .32), tip);
            const id = draw(switchCurve, j % 3 === 0 ? 2 : 4);
            twigs.push([ id, L - 1 ]);
            for (let k = 0; k < (juvenile ? 2 : 4); k++) {
              const p2 = switchCurve(.17 + k * .19);
              const sign = k % 2 ? 1 : -1;
              curve2(p2, at(p2, dir + sign, reach * .14, -drape * .06), at(p2, dir + sign, reach * .1, -drape * .18), j % 2 ? 4 : 2);
            }
          } else if (tree === "cedar") {
            const pairs = juvenile ? 3 : 5;
            for (let j = 0; j < pairs; j++) {
              const u = .21 + j * .73 / pairs, p2 = spine(u);
              for (const sign of [ -1, 1 ]) {
                const width = reach * (.13 + .17 * (1 - u));
                const tip = at(p2, a + sign * .85, width, width * .34);
                const id = curve2(p2, at(p2, a + sign * .6, width * .45, -width * .09), tip, (j + row) % 4 === 0 ? 4 : 1);
                if (j === 2) twigs.push([ id, L - 1 ]);
                if (!juvenile && j < 3) {
                  const inner = at(p2, a + sign * .68, width * .49, width * .06);
                  curve2(inner, at(inner, a + sign * 1.47, width * .27, 0), at(inner, a + sign * 1.45, width * .43, width * .24), 4);
                }
              }
            }
          } else for (let side2 = -1; side2 <= 1; side2++) {
            const p2 = spine(side2 === 0 ? .89 : .51), ang = a + side2 * (.75 + r() * .32);
            const extent = reach * (side2 === 0 ? .27 : .46);
            const tip = at(p2, ang, extent, extent * (tree === "birch" ? -.43 : .39));
            const sub4 = quad(p2, at(p2, ang, extent * .56, extent * .16), tip);
            draw(sub4, trunkInk);
            for (let j = 0; j < (juvenile ? 3 : 5); j++) {
              const baseLeaf = sub4(.18 + .8 * j / (juvenile ? 3 : 5));
              const dir = ang + (j % 2 ? 1 : -1) * .9;
              const ink2 = tree === "birch" ? j % 3 === 0 ? 5 : 2 : tree === "poplar" ? j % 4 === 0 ? 6 : 2 : j % 3 === 0 ? 2 : 4;
              const id = leaf2(baseLeaf, dir, h * (juvenile ? .083 : .059) * (.9 + .4 * r()), ink2, tree === "birch" ? -.45 : .18);
              if (j === 2) twigs.push([ id, Math.floor(L / 2) ]);
            }
          }
        }
      }
    }
    for (let i = 0; i < node.children.length; i++) if (i < twigs.length) A.set(node.children[i].id, twigs[Math.floor(i * twigs.length / node.children.length)]); else {
      const [strandIndex, sample3] = twigs[i % twigs.length], p2 = S[strandIndex][sample3];
      const end = at(p2, phase + i * golden2, h * .085, h * .045);
      A.set(node.children[i].id, [ curve2(p2, at(p2, phase + i * golden2, h * .05, 0), end, trunkInk), L - 1 ]);
    }
    const inverseHeight = 1 / h;
    const response = tree === "willow" ? 1.6 : tree === "birch" ? 1.2 : tree === "cedar" ? .65 : 1;
    let weights;
    return {
      inks: inks,
      motion(time, rest, out) {
        if (!weights) {
          weights = new Float32Array(rest.length / 3 * 4);
          for (let i = 0, j2 = 0; i < rest.length; i += 3, j2 += 4) {
            const height = rest[i + 1] * inverseHeight;
            const x = rest[i] * inverseHeight, z = rest[i + 2] * inverseHeight;
            const flex = height * height * h;
            const radius = Math.min(1, Math.hypot(x, z) * 3);
            const weight = response * height * radius * radius * h;
            const delay = height * 1.2 + x * 2.5 + z * 3.1 + phase * .32;
            weights[j2] = flex;
            weights[j2 + 1] = weight * Math.cos(delay);
            weights[j2 + 2] = weight * Math.sin(delay);
            weights[j2 + 3] = rest[i] * height;
          }
        }
        const gust2 = .68 + .32 * Math.sin(time * .52 + .4 * Math.sin(time * .31));
        const wind = gust2 * (.065 * Math.sin(time * .98 + phase * .18) + .017 * Math.sin(time * 1.84 + phase * .48));
        const cross3 = .022 * Math.sin(time * .81 + .5 + phase * .17);
        const fine = time * 2.23 + .35 * Math.sin(time * .74 + phase * .23);
        const sin21 = Math.sin(fine) * gust2, cos21 = Math.cos(fine) * gust2;
        let j = 0;
        for (let i = 0; i < rest.length; i += 3) {
          const flex = weights[j], tip = sin21 * weights[j + 1] - cos21 * weights[j + 2];
          const twist = cos21 * weights[j + 1] + sin21 * weights[j + 2];
          out[i] = rest[i] + wind * flex + .041 * tip;
          out[i + 1] = rest[i + 1] - wind * weights[j + 3] * .42 - .021 * twist;
          out[i + 2] = rest[i + 2] + cross3 * flex + .029 * twist;
          j += 4;
        }
      }
    };
  }
  var material = [ "", "water", "stone", "wood", "foliage", "petal", "gold" ];
  var forestForms = {
    cedar: "umwixb2wh",
    birch: "umwixasws",
    willow: "umwj20i3k",
    camphor: "ufbda9578-0bcb-4f51-9a7a-a9682a95a7f6",
    poplar: "ufdf07e0b-ff08-49b9-8045-d7d66db48dc4"
  };
  function forest(species) {
    return ctx => {
      let seed2 = 157;
      const {api: api, S: S, kids: kids, A: A, stage: stage, tint: tint} = ctx, {arc: arc2, sway: sway} = pen(ctx);
      const {inks: inks} = model({
        node: {
          id: forestForms[species],
          children: kids
        },
        stage: stage,
        api: api,
        S: S,
        r: () => (seed2 = Math.imul(seed2, 1664525) + 1013904223 >>> 0) / 4294967296,
        A: A
      });
      const occupied = new Set;
      for (const [i, kid] of kids.entries()) {
        const [id, k] = A.get(kid.id), p2 = S[id][k], key = p2.map(v => v.toFixed(7)).join(",");
        if (occupied.has(key)) {
          const a = i * golden, tip = polar(p2, a, .064 + .018 * Math.sin(i), .052);
          A.set(kid.id, [ arc2(p2, polar(p2, a, .024, .042), tip, "wood"), api.L - 1 ]);
        }
        occupied.add(key);
      }
      inks.forEach((ink2, id) => tint?.(id, material[ink2]));
      S.forEach((_, id) => sway(id, species === "willow" ? .034 : .017));
    };
  }
  var beds = {
    octopus: [ [ "grass", -58, 0, 19 ], [ "kelp", -69, -2, 49 ], [ "fan", 60, 2, 27 ], [ "grass", 33, 12, 20 ] ],
    cuttlefish: [ [ "fan", 56, -2, 42 ], [ "grass", 31, -4, 14 ], [ "fan", -55, 3, 21 ] ],
    eel: [ [ "grass", -48, -3, 34 ], [ "grass", -61, 2, 19 ], [ "kelp", 49, 1, 24 ] ],
    seahorse: [ [ "kelp", 6, 6, 32 ], [ "kelp", 48, 0, 67 ], [ "kelp", 30, -3, 39 ], [ "grass", -48, 1, 22 ] ],
    nautilus: [ [ "fan", -55, -1, 37 ], [ "fan", -31, -3, 23 ], [ "grass", 48, 1, 21 ] ],
    fan: [ [ "fan", 0, 0, 69 ] ],
    seagrass: [ [ "grass", 0, 0, 57 ] ],
    kelp: [ [ "kelp", 0, 0, 67 ] ]
  };
  function blades(w, p2, h, phase, kind, d) {
    const n = kind === "grass" ? 6 + 3 * d : 4 + 2 * d;
    let tip;
    for (let i = 0; i < n; i++) {
      const a = i * golden + phase, height = h * (.52 + .46 * Math.abs(Math.sin(i * 3.74 + .9)));
      const curve2 = (t, edge2) => {
        const q = polar(p2, a, h * (.06 + .37 * t * t) + .063 * Math.sin(5 * t + i) * t, height * t);
        return polar(q, a + Math.PI / 2, .1 * h * Math.sin(Math.PI * t) * (edge2 + .45 * Math.sin(6 * t + i)));
      };
      const id = w.draw(t => curve2(t, 0), "foliage");
      w.sway(id, .036, phase);
      if (kind === "kelp") for (const edge2 of [ -1, 1 ]) w.sway(w.draw(t => curve2(t, edge2), "foliage"), .036, phase);
      if (i === 1) tip = [ id, 39 ];
    }
    return tip;
  }
  function fan(w, p2, h, phase, d) {
    let tip;
    function fork(base2, lean, length, depth, side2) {
      const a = phase + side2 * .13;
      const q = polar(base2, a, Math.sin(lean) * length, Math.cos(lean) * length);
      const id = w.arc(base2, polar(base2, a + .1, Math.sin(lean) * length * .36, length * .51), q, "petal");
      w.sway(id, .014, phase);
      if (!depth) {
        tip = [ id, 39 ];
        return;
      }
      fork(q, lean - .43, length * .73, depth - 1, side2 - 1);
      fork(q, lean + .36, length * .72, depth - 1, side2 + 1);
    }
    for (const lean of [ -.52, .1, .56 ]) fork(p2, lean, h * .4, 1 + d, lean);
    return tip;
  }
  function reef(key) {
    return ctx => {
      const w = pen(ctx), d = level(ctx.stage), plants2 = beds[key];
      w.ring([ 0, .022, 0 ], .77, .29, "stone", a => 1 + .045 * Math.sin(3 * a) + .035 * Math.cos(5 * a));
      for (let i = 0; i < plants2.length; i++) {
        const [kind, x, z, height] = plants2[i], p2 = [ x * .009, .038, z * .015 ], a = i * golden + .3;
        const tip = kind === "fan" ? fan(w, p2, height * .011 * (.65 + .18 * d), a, d) : blades(w, p2, height * .011 * (.65 + .18 * d), a, kind, d);
        w.site(...tip);
      }
      const n = Math.max(3 + d * 2, ctx.kids.length - plants2.length);
      for (let i = 0; i < n; i++) {
        const a = i * golden, u = Math.sqrt((i + .5) / n), p2 = [ .65 * u * Math.cos(a), .045, .24 * u * Math.sin(a) ];
        const r = .039 + .036 * (1 + Math.sin(i * 2.6));
        w.site(w.orb(p2, r, r * .58, r * .78, "stone"));
      }
    };
  }
  var forests = [ "forest", "wireframe-forest" ];
  var currentAquarium = [ "aquarium-current" ];
  var habitatFamilies = {};
  for (const species of Object.keys(forestForms)) habitatFamilies["forest-" + species] = {
    name: species[0].toUpperCase() + species.slice(1),
    build: forest(species),
    themes: forests
  };
  var names = {
    octopus: "Octopus pebble bed",
    cuttlefish: "Cuttlefish fan reef",
    eel: "Eel grass bed",
    seahorse: "Seahorse kelp bed",
    nautilus: "Nautilus fan bed",
    fan: "Sea fan",
    seagrass: "Seagrass tuft",
    kelp: "Kelp blades"
  };
  for (const key of Object.keys(beds)) habitatFamilies["reef-" + key] = {
    name: names[key],
    build: reef(key),
    themes: currentAquarium
  };
  var {sin: sin3, cos: cos3, PI: PI2, max: max, ceil: ceil} = Math;
  var {sin: sin4, cos: cos4, PI: PI3, floor: floor, ceil: ceil2, max: max2, min: min} = Math;
  var {sin: sin5, cos: cos5, PI: PI4} = Math;
  var mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  var series = (n, fn) => Array.from({
    length: n
  }, (_, i) => fn(i));
  var centered = (i, n, width) => ((i + .5) / n - .5) * width;
  function lane(index, spacing, limit) {
    if (!index) return 0;
    const pair = Math.ceil(index / 2), sign = index % 2 ? -1 : 1;
    if (pair <= limit) return sign * pair * spacing;
    const extra = pair - limit - 1, tier2 = Math.floor(Math.log2(1 + Math.floor(extra / limit)));
    const slot = extra - limit * (2 ** tier2 - 1);
    return sign * (slot + .5) * spacing / 2 ** tier2;
  }
  var foot = [ 0, 0, 0 ];
  function family3(name, make) {
    return {
      name: name,
      build(ctx) {
        const w = pen(ctx), g = level(ctx.stage);
        const path2 = points => w.draw(t => {
          const k = t * (points.length - 1), i = Math.min(points.length - 2, Math.floor(k));
          return mix3(points[i], points[i + 1], k - i);
        });
        const line = (a, b) => path2([ a, b ]);
        const face = (p2, rx, ry) => w.draw(t => [ p2[0] + rx * cos5(turn * t), p2[1] + ry * sin5(turn * t), p2[2] ]);
        const rim = (p2, r) => w.ring(p2, r, r);
        make({
          ...w,
          path: path2,
          line: line,
          face: face,
          eye: (p2, r = .028) => w.site(face(p2, r, r)),
          rim: rim,
          tube: (p2, r, h) => {
            rim(p2, r);
            rim([ p2[0], p2[1] + h, p2[2] ], r);
            for (const a of [ 0, 2.1, 4.2 ]) line(polar(p2, a, r), polar(p2, a, r, h));
          },
          box: (x, y, z, dx, dy, dz) => {
            const corners = h => [ [ -1, -1 ], [ 1, -1 ], [ 1, 1 ], [ -1, 1 ], [ -1, -1 ] ].map(([u, v]) => [ x + dx * u, y + h, z + dz * v ]);
            const low = corners(0), high = corners(dy);
            path2(low);
            path2(high);
            low.slice(0, 4).forEach((p2, i) => line(p2, high[i]));
          },
          wheel: (x, y, z, r, spokes) => {
            for (const dz of [ -.035, .035 ]) face([ x, y, z + dz ], r, r);
            face([ x, y, z + .035 ], r * .85, r * .85);
            face([ x, y, z + .036 ], r * .19, r * .19);
            series(spokes, i => {
              const a = i * turn / spokes;
              line([ x + r * .19 * cos5(a), y + r * .19 * sin5(a), z + .036 ], [ x + r * .85 * cos5(a + .17), y + r * .85 * sin5(a + .17), z + .035 ]);
            });
          },
          g: g,
          k: ctx.kids.length
        });
      }
    };
  }
  family3("Geneva indexing mechanism", ({g: g, k: k, tube: tube3, rim: rim, draw: draw, line: line, site: site}) => {
    const wheels = Math.max(1 + Number(g === 2), Math.ceil(k / 4));
    series(wheels, j => {
      const p2 = [ j % 2 * .12, .16 + j * .23, 0 ], r = j ? .31 : .43;
      tube3([ p2[0], j * .23, 0 ], .07, .2);
      const n = g || k > 1 ? 4 : 1;
      series(n, i => {
        const a = i * PI4 / 2;
        for (const s of [ -1, 1 ]) draw(t => polar(p2, a + s * (.08 + .56 * t), r * (.36 + .63 * t)));
        draw(t => polar(p2, a + .64 + t * (PI4 / 2 - 1.28), r * (.99 - .12 * sin5(t * PI4))));
        site(rim(polar(p2, a + .5, r * .88), .027));
      });
      const d = [ p2[0] - .47, p2[1] - .035, 0 ];
      rim(d, .2);
      rim(d, .14);
      line(d, polar(d, .2, .18));
      tube3(polar(d, .2, .17), .024, .08);
    });
  });
  family3("Grand piano damper action", ({g: g, count: count, box: box, path: path2, line: line, eye: eye2}) => {
    const n = count([ 1, 3, 5 ][g]), width = Math.min(1.7, .52 * Math.ceil((n - 1) / 2) + .24);
    box(0, .22, 0, width / 2, .055, .045);
    series(n, i => {
      const x = lane(i, .24, 3), s = Math.min(.085, .92 / n), h = .56 + (g === 2 || g === 1 && i === 1 ? .1 : 0);
      box(x, .14, -.02, s, .046, .35);
      path2([ [ x, .19, -.22 ], [ x, .33, -.23 ], [ x, h, -.12 ] ]);
      box(x, h, -.12, s, .075, .115);
      eye2([ x, h + .035, .002 ], Math.min(.026, s * .4));
      for (const d of [ -1, 1 ]) line([ x + d * s * .6, .54, -.46 ], [ x + d * s * .6, .54, .33 ]);
    });
    if (g === 2) {
      path2([ [ 0, .03, .52 ], [ 0, .04, .26 ], [ 0, .24, .21 ] ]);
      box(0, .24, .21, width / 2, .025, .024);
    }
  });
  family3("Bicycle derailleur cage", ({g: g, k: k, wheel: wheel, path: path2, face: face, eye: eye2}) => {
    for (const z of [ -.12, .12 ]) {
      path2([ [ -.32, 1.03, z ], [ -.4, .86, z ], [ -.29, .6, z ], [ .22, .12, z ], [ .38, .18, z ], [ .34, .36, z ], [ -.13, .78, z ], [ -.2, 1.04, z ], [ -.32, 1.03, z ] ]);
      path2([ [ -.24, .69, z ], [ -.1, .5, z ], [ .19, .27, z ], [ .02, .5, z ], [ -.24, .69, z ] ]);
    }
    [ [ -.26, .98 ], [ -.23, .75 ], [ .25, .25 ] ].forEach(([x, y], i) => {
      eye2([ x, y, .13 ], .046);
      if (g && i) wheel(x, y, 0, .2, 7);
    });
    const n = Math.max(g === 2 ? 13 : 0, k - 3);
    series(n, i => {
      const t = (i + .5) / n, x = -.51 + .99 * t, y = .81 - .59 * t + .103 * cos5(t * turn);
      face([ x, y, 0 ], Math.min(.085, .8 / n), .041);
      eye2([ x, y, .008 ], .016);
    });
  });
  family3("Pipe organ windchests", ({g: g, count: count, box: box, tube: tube3, rim: rim, site: site, path: path2}) => {
    const n = count([ 1, 3, 6 ][g]), span5 = Math.min(1.5, n * .24 + .12), r = Math.min(.087, span5 / n * .36);
    box(0, .04, 0, span5 * .53, .19, .24);
    series(n, i => {
      const x = centered(i, n, span5), h = 1.02 - .54 * i / n;
      tube3([ x, .32, -.1 ], r, h - .14);
      path2([ [ x - r, .32, -.1 ], [ x, .23, -.1 ], [ x + r, .32, -.1 ] ]);
      path2([ [ x - r * .7, .42, -.1 + r * .7 ], [ x, .46, -.1 + r ], [ x + r * .7, .42, -.1 + r * .7 ] ]);
      site(rim([ x, .235, .12 ], r * .62));
      if (g === 2 && i % 2 === 1) tube3([ x, .23, .005 ], r * .67, h * .5);
    });
    for (let i = 0; i <= g; i++) box(span5 * .53, .14, .13 - .12 * i, .12, .025, .025);
  });
  family3("Planetary gear carriers", ({g: g, count: count, draw: draw, rim: rim, tube: tube3, site: site, line: line}) => {
    const n = count(g ? 3 : 1);
    const gear = (p2, r, teeth) => {
      for (const dy of [ 0, .045 ]) draw(t => polar(p2, t * turn, r * (.93 + .07 * Math.sign(cos5(teeth * t * turn))), dy));
      rim(p2, r * .62);
    };
    tube3([ 0, 0, 0 ], .105, .42 + g * .1);
    for (const h of g === 2 ? [ .14, .64 ] : [ .14 ]) series(n, i => {
      const a = i * turn / n, p2 = polar(foot, a, .41, h);
      for (const s of [ -1, 1 ]) line(polar(foot, a + s * .73, .12, h), polar(p2, a + s * PI4 / 2, .064));
      rim(p2, .072);
      if (h === .14) {
        site(rim(polar(p2, 0, 0, .009), .035));
        tube3(p2, .028, .17);
      }
    });
    if (g) {
      series(n, i => gear(polar(foot, i * turn / n, .41, .37), Math.min(.19, 1.05 / n), 9));
      gear([ 0, .37, 0 ], .225, 12);
    }
  });
  family3("Violin bridge cutouts", ({g: g, k: k, draw: draw, path: path2, face: face, site: site, line: line}) => {
    const outline3 = [ [ -.55, .07 ], [ -.3, .07 ], [ -.26, .19 ], [ -.12, .25 ], [ .12, .25 ], [ .26, .19 ], [ .3, .07 ], [ .55, .07 ], [ .48, .22 ], [ .3, .33 ], [ .39, .46 ], [ .55, .52 ], [ .58, .78 ], [ .3, .85 ], [ 0, .88 ], [ -.3, .85 ], [ -.58, .78 ], [ -.55, .52 ], [ -.39, .46 ], [ -.3, .33 ], [ -.48, .22 ], [ -.55, .07 ] ];
    for (const z of [ -.07, .07 ]) path2(outline3.map(([x, y]) => [ x, y, z ]));
    for (const i of [ 0, 4, 7, 12, 16 ]) line([ ...outline3[i], -.07 ], [ ...outline3[i], .07 ]);
    site(draw(t => {
      const a = t * turn;
      return [ .12 * sin5(a) ** 3, .59 + .008 * (13 * cos5(a) - 5 * cos5(2 * a) - 2 * cos5(3 * a) - cos5(4 * a)), .072 ];
    }));
    if (g) for (const s of [ -1, 1 ]) draw(t => [ s * (.32 + .1 * cos5(turn * t)), .54 + .062 * sin5(turn * t) + .057 * cos5(turn * t) ** 2, .073 ]);
    const n = Math.max([ 0, 2, 4 ][g], k - 1);
    series(n, i => {
      const x = centered(i, n, .9), y = .88 - .25 * x * x;
      site(face([ x, y, .073 ], .019, .022));
      path2([ [ x, .66, -.48 ], [ x, y, 0 ], [ x, .65, .48 ] ]);
    });
    if (g === 2) for (const z of [ -.28, 0, .28 ]) draw(t => [ (t - .5) * 1.45, .1 * (1 - (2 * t - 1) ** 2), z ]);
  });
  family3("Voronoi cells", ({g: g, count: count, path: path2, orb: orb, eye: eye2}) => {
    const n = count([ 1, 3, 8 ][g]), points = series(n, i => {
      if (!i) return [ 0, .24, .014 ];
      const tier2 = Math.floor((i - 1) / 2), s = i % 2 ? 1 : -1;
      return [ s * (.19 + .12 * tier2), .35 + .18 * tier2, .084 * cos5(i * 2.4) ];
    });
    const dot3 = (p2, q) => p2.reduce((sum2, v, i) => sum2 + v * q[i], 0);
    const sub4 = (p2, q) => p2.map((v, i) => v - q[i]);
    const cross3 = (a, b) => [ a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0] ];
    const unit5 = v => v.map(x => x / Math.hypot(...v));
    const quant = p2 => p2.map(v => v.toFixed(6)).join(",");
    const edges = new Set;
    points.forEach((p2, i) => {
      const vertex = (a, b, c) => [ p2[0] + a * .225, p2[1] + b * .206, p2[2] + c * .196 ];
      const faces = [];
      for (const s of [ -1, 1 ]) {
        faces.push([ vertex(s, -1, -1), vertex(s, 1, -1), vertex(s, 1, 1), vertex(s, -1, 1) ]);
        faces.push([ vertex(-1, s, -1), vertex(1, s, -1), vertex(1, s, 1), vertex(-1, s, 1) ]);
        faces.push([ vertex(-1, -1, s), vertex(1, -1, s), vertex(1, 1, s), vertex(-1, 1, s) ]);
      }
      function clip(normal, limit) {
        const cap = new Map, kept = [];
        for (const face of faces) {
          const loop3 = [];
          face.forEach((a, j) => {
            const b = face[(j + 1) % face.length], da = dot3(normal, a) - limit, db = dot3(normal, b) - limit;
            if (da <= 0) loop3.push(a);
            if (da <= 0 !== db <= 0) {
              const cut = mix3(a, b, da / (da - db));
              loop3.push(cut);
              cap.set(quant(cut), cut);
            }
          });
          if (loop3.length >= 3) kept.push(loop3);
        }
        if (cap.size >= 3) {
          const cuts = [ ...cap.values() ], mid = cuts.reduce((avg, q) => avg.map((v2, k) => v2 + q[k] / cuts.length), [ 0, 0, 0 ]);
          const u = unit5(sub4(cuts[0], mid)), v = unit5(cross3(normal, u));
          const angle2 = q => Math.atan2(dot3(sub4(q, mid), v), dot3(sub4(q, mid), u));
          kept.push(cuts.sort((a, b) => angle2(a) - angle2(b)));
        }
        faces.splice(0, faces.length, ...kept);
      }
      for (const normal of [ [ 1, .72, .86 ], [ -.83, -1, .64 ], [ .56, 1, -.94 ], [ -1, .58, -.63 ] ]) clip(normal, dot3(p2, normal) + .34);
      for (let j = Math.max(0, i - 8); j < Math.min(n, i + 9); j++) if (i !== j) {
        const q = points[j], normal = sub4(q, p2);
        clip(normal, dot3(normal, mix3(p2, q, .5)));
      }
      let front = p2;
      faces.forEach(face => face.forEach((a, j) => {
        const b = face[(j + 1) % face.length], key = [ quant(a), quant(b) ].sort().join("|");
        if (!edges.has(key)) {
          edges.add(key);
          path2([ a, b ]);
        }
        if (a[2] > front[2]) front = a;
      }));
      orb(p2, .021, .021, .021);
      eye2(mix3(front, p2, .1), .021);
    });
  });
  family3("Cable-net stadium roofs", ({g: g, count: count, draw: draw, line: line, eye: eye2, ring: ring2}) => {
    const n = count(g + 1), sweep2 = Math.min(5.5, 1.7 * n);
    for (let j = 0; j <= g + 1; j++) ring2([ 0, .045 * j, 0 ], .7 + .025 * j, .43 + .018 * j);
    series(n, i => {
      const surface = (u, v) => {
        const a = (i + u) * sweep2 / n - sweep2 / 2, w = .53 + .37 * v;
        const h = .33 + .24 * v + .37 * v * cos5(PI4 * u) ** 2 + .1 * (1 - v) * sin5(PI4 * u) ** 2;
        return [ w * sin5(a), h, .67 * w * cos5(a) ];
      };
      for (let j = 0; j <= 6; j++) draw(t => surface(j / 6, t));
      for (let j = 0; j <= 4; j++) draw(t => surface(t, j / 4));
      const p2 = surface(0, 1);
      line([ p2[0], 0, p2[2] ], p2);
      line(p2, [ p2[0] * 1.2, .02, p2[2] * 1.2 ]);
      eye2(surface(0, 0));
    });
  });
  family3("Cam and follower displacement", ({g: g, count: count, draw: draw, face: face, path: path2, eye: eye2, line: line}) => {
    const n = count(g + 1), span5 = Math.min(1.6, .59 * Math.ceil((n - 1) / 2) + .15);
    line([ 0, .34, -span5 * .63 ], [ 0, .34, span5 * .63 ]);
    series(n, i => {
      const z = lane(i, .26, 3), a = i * 2.1 + .35, r = t => .22 + .14 * ((1 + cos5(t - a)) / 2) ** 3;
      for (const d of [ -.045, .045 ]) draw(t => [ r(t * turn) * sin5(t * turn), .34 + r(t * turn) * cos5(t * turn), z + d ]);
      face([ 0, .34, z + .05 ], .045, .045);
      const y = .39 + r(0);
      face([ 0, y, z ], .055, .055);
      for (const x of [ -.018, .018 ]) line([ x, y + .05, z ], [ x, y + .38, z ]);
      path2([ [ -.07, y + .18, z - .04 ], [ -.07, y + .18, z + .06 ], [ .07, y + .18, z + .06 ], [ .07, y + .18, z - .04 ], [ -.07, y + .18, z - .04 ] ]);
      eye2([ 0, y + .4, z ]);
    });
  });
  family3("Folded paper waterbomb bases", ({g: g, count: count, path: path2, line: line, site: site, rim: rim}) => {
    const n = count([ 1, 3, 7 ][g]), da = Math.min(.78, 4.7 / n), wid = Math.min(.24, .47 * da);
    series(n, i => {
      const a = (i - (n - 1) / 2) * da, p2 = polar(foot, a, .53, .33 + .065 * cos5(a));
      const edge2 = series(8, j => {
        const b = j * PI4 / 4 + a, rr = wid * (j % 2 ? 1.32 : .92);
        return polar(p2, b, rr, j % 2 ? -.1 : -.23);
      });
      path2([ ...edge2, edge2[0] ]);
      edge2.forEach(v => line(v, p2));
      site(rim(p2, .026));
    });
  });
  family3("Marimba bar and resonator", ({g: g, k: k, box: box, tube: tube3, path: path2, site: site, rim: rim, line: line, orb: orb}) => {
    const n = Math.max([ 1, 3, 6 ][g], Math.ceil(k / 2)), span5 = Math.min(1.6, n * .22);
    for (const z of [ -.19, .19 ]) line([ -span5 / 2, .73, z ], [ span5 / 2, .73, z ]);
    series(n, i => {
      const x = centered(i, n, span5), r = span5 / n * .33, len = .36 - .12 * i / n, bottom = .08 + .3 * i / n;
      tube3([ x, bottom, 0 ], r, .67 - bottom);
      box(x, .74, 0, r * 1.25, .045, len);
      for (const s of [ -1, 1 ]) {
        path2([ [ x + s * r * 1.25, .74, -len ], [ x + s * r * 1.25, .71, -len * .48 ], [ x + s * r * 1.25, .745, 0 ], [ x + s * r * 1.25, .71, len * .48 ], [ x + s * r * 1.25, .74, len ] ]);
        site(rim([ x, .786, s * len * .66 ], Math.min(.022, r * .5)));
      }
    });
    if (g === 2) {
      line([ .61, 1.14, -.27 ], [ -.08, .9, .1 ]);
      orb([ -.08, .9, .1 ], .057, .057, .057);
    }
  });
  family3("Cycloid rolling circles", ({g: g, count: count, wheel: wheel, path: path2, draw: draw, eye: eye2, line: line}) => {
    const r = .202, end = [ 2.8, 4.9, 7.1 ][g], x0 = -r * end / 2, y = .29;
    wheel(-x0, y, .045, r, 3 + g);
    line([ x0 - .12, y - r, .045 ], [ -x0 + .27, y - r, .045 ]);
    path2(series(34, i => [ x0 - .12 + i * (.39 - 2 * x0) / 33, y - r - .02 * (i % 2), .045 ]));
    const n = count(g + 1);
    series(n, i => {
      const scale3 = i === 0 ? 1 : i === 1 ? .6 : i === 2 ? 1.23 : .23 + .98 * (i - 2) / (n - 2), z = .1 + .012 * i;
      const f = t => [ x0 + r * (t - scale3 * sin5(t)), y - r * scale3 * cos5(t), z ];
      draw(t => f(t * end));
      line([ -x0, y, z ], f(end));
      eye2(f(end), .016);
    });
    line([ x0 - .12, .035, -.16 ], [ -x0 + .27, .035, -.16 ]);
    for (const x of [ x0 - .12, -x0 + .27 ]) line([ x, .035, -.16 ], [ x, y - r, .045 ]);
  });
  family3("Spiral stair newels", ({g: g, count: count, tube: tube3, draw: draw, line: line, eye: eye2, rim: rim}) => {
    const n = count([ 3, 8, 15 ][g]), rise2 = Math.min(.087, 1.18 / n);
    tube3(foot, .069, n * rise2 + .18);
    tube3(foot, .13, .055);
    series(n, i => {
      const a = i * .48, h = .055 + i * rise2, p2 = [ 0, h, 0 ], outer = polar(p2, a, .48);
      rim(p2, .081);
      for (let j = 0; j <= 3; j++) line(polar(p2, a + .45 * j / 3, .075), polar(p2, a + .45 * j / 3, .48));
      draw(t => polar(p2, a + t * .45, .48));
      line(outer, polar(p2, a, .48, .18));
      eye2(polar(p2, a, .48, .13), .021);
      draw(t => polar(p2, a + t * .48, .48, .18 + rise2 * t));
      if (g) draw(t => polar(p2, a, .09 + .39 * t, -rise2 * (1 - t * t)));
    });
  });
  family3("Scotch yoke", ({g: g, count: count, wheel: wheel, face: face, path: path2, box: box, line: line, eye: eye2}) => {
    const p2 = [ -.21, .46, -.14 ];
    if (g) wheel(...p2, .35, g === 1 ? 3 : 6); else face(p2, .11, .11);
    const pin = [ -.33, .31, .08 ];
    line(p2, pin);
    face(pin, .043, .043);
    for (const w of [ .115, .064 ]) path2([ [ -.33 - w, .19, .1 ], [ -.33 + w, .19, .1 ], [ -.33 + w, .7, .1 ], [ -.33 - w, .7, .1 ], [ -.33 - w, .19, .1 ] ]);
    box(.14, .43, .1, .47, .052, .035);
    const n = count(g === 2 ? 4 : g + 1);
    for (let i = 0; i < Math.ceil(n / 2); i++) {
      const x = .07 + .42 * i / Math.ceil(n / 2);
      box(x, .07, .1, .095, .065, .16);
      box(x, .135, .1, .066, .34, .08);
      if (g === 2) face([ x, .51, .1 ], .029, .04);
    }
    series(n, i => eye2([ .07 + .42 * Math.floor(i / 2) / Math.ceil(n / 2) + (i % 2 ? .054 : -.054), .103, .265 ], .019));
  });
  family3("Woven tapestry dovetail joins", ({g: g, count: count, draw: draw, eye: eye2}) => {
    const rows = count([ 4, 9, 16 ][g]), warps = 9 + g * 2;
    const cloth = (x, y) => .15 * cos5(x * 4) + .07 * sin5(y * 5 + x * 3);
    series(warps, i => {
      const x = centered(i, warps, 1.25);
      draw(t => [ x + .018 * sin5(4 * t + i) * (1 - t), t * .94 + .01, cloth(x, t * .94 + .01) ]);
    });
    series(rows, i => {
      const y = .18 + i * .7 / Math.max(1, rows - 1), join = .19 * cos5(i * turn / rows);
      for (const [start, end, offset4] of [ [ -.59, join, 0 ], [ join, .59, .015 ] ]) draw(t => {
        const u = (1 - cos5(turn * t)) / 2, x = start + (end - start) * u;
        return [ x, y + offset4 + .017 * sin5(turn * t), cloth(x, y) + .026 * cos5(13 * PI4 * x) * Math.sign(sin5(turn * t)) ];
      });
      eye2([ join, y + .01, cloth(join, y) + .027 ], .02);
    });
  });
  family3("Carillon bells and clappers", ({g: g, count: count, box: box, draw: draw, rim: rim, line: line, orb: orb, eye: eye2}) => {
    const n = count([ 1, 3, 5 ][g]), low = Math.max(1, Math.floor(n / 2));
    for (const x of [ -.66, .66 ]) box(x, 0, -.12, .022, 1.18, .026);
    for (const h of n > 1 ? [ .66, 1.17 ] : [ .81 ]) box(0, h, -.12, .68, .03, .036);
    box(0, .1, .21, .53, .04, .09);
    series(n, i => {
      const lower = i < low, cols = lower ? low : n - low, x = centered(lower ? i : i - low, cols, 1.22);
      const h = n === 1 ? .8 : lower ? .65 : 1.16, r = Math.min(.25, .49 / cols) * (lower ? 1 : .86), depth = r * 1.32;
      const radius = t => r * (.38 + .37 * t + .25 * t ** 5);
      eye2([ x, h - .036, -.12 ], .03);
      for (const t of [ 0, .16, .83, .94, 1 ]) rim([ x, h - .07 - t * depth, -.12 ], radius(t));
      series(7, j => draw(t => polar([ x, h - .07, -.12 ], j * turn / 7, radius(t), -t * depth)));
      line([ x, h - .08, -.12 ], [ x + r * .22, h - .08 - depth, -.1 ]);
      orb([ x + r * .22, h - .08 - depth, -.1 ], r * .14, r * .17, r * .14);
      const key = centered(i, n, 1);
      line([ x + r * .22, h - .08 - depth, -.1 ], [ key, .17, .2 ]);
      line([ key, .17, .14 ], [ key, .145, .41 ]);
    });
  });
  family3("Hyperbolic tessellation", ({g: g, k: k, draw: draw, site: site, line: line}) => {
    const rho = Math.sqrt((1 - Math.tan(PI4 / 6)) / (1 + Math.tan(PI4 / 6)));
    const center = series(6, i => [ rho * cos5(i * turn / 6), rho * sin5(i * turn / 6) ]);
    const project = ([x, y]) => [ .7 * x, .46 + .43 * y + .035 * (1 - x * x - y * y), -.54 * y ];
    const rimPoint = (t, f) => project([ f * cos5(t * turn), f * sin5(t * turn) ]);
    for (const f of [ .98, 1.025 ]) draw(t => rimPoint(t, f));
    for (const x of [ -.36, .36 ]) line([ x, 0, .15 ], project([ x / .7, -.5 ]));
    const seen = new Set, edges = new Set, queue = [ center ], target = Math.max([ 3, 13, 67 ][g], k + 1);
    for (let i = 0; i < queue.length && seen.size < target; i++) {
      const tile = queue[i], mean = tile.reduce(([x, y], [u, v]) => [ x + u / 6, y + v / 6 ], [ 0, 0 ]);
      const key = mean.map(v => Math.round(v * 1e6)).join(",");
      if (seen.has(key)) continue;
      seen.add(key);
      if (seen.size > 1) {
        const r = Math.min(.035, .13 * (1 - Math.hypot(...mean)));
        site(draw(t => project([ mean[0] + r * cos5(turn * t), mean[1] + r * sin5(turn * t) ])));
      }
      tile.forEach(([x, y], j) => {
        const [u, v] = tile[(j + 1) % 6], det = x * v - y * u, aa = (x * x + y * y + 1) / 2, bb = (u * u + v * v + 1) / 2;
        const cx = (aa * v - y * bb) / det, cy = (x * bb - aa * u) / det, rr = cx * cx + cy * cy - 1;
        const a = Math.atan2(y - cy, x - cx), b = Math.atan2(v - cy, u - cx), arc2 = Math.atan2(sin5(b - a), cos5(b - a));
        const edge2 = [ Math.round((x + u) * 1e5), Math.round((y + v) * 1e5) ].join(",");
        if (!edges.has(edge2)) {
          edges.add(edge2);
          draw(t => project([ cx + Math.sqrt(rr) * cos5(a + t * arc2), cy + Math.sqrt(rr) * sin5(a + t * arc2) ]));
        }
        queue.push(tile.map(([xx, yy]) => {
          const dx = xx - cx, dy = yy - cy, s = rr / (dx * dx + dy * dy);
          return [ cx + dx * s, cy + dy * s ];
        }));
      });
    }
  });
  family3("Reciprocal frame roofs", ({g: g, count: count, line: line, eye: eye2, path: path2}) => {
    const n = count([ 3, 6, 12 ][g]), step = turn / n;
    series(n, i => {
      const a = i * step, b = a + Math.min(.95, step * 1.35), base2 = polar(foot, a, .58), eave = polar(base2, 0, 0, .5);
      const crown3 = polar(foot, b, .23, .86);
      for (const d of [ -.022, .022 ]) {
        const off = p2 => polar(p2, a + PI4 / 2, d);
        line(off(base2), off(eave));
        line(off(polar(eave, a, .075, -.02)), off(crown3));
      }
      eye2(eave);
      line(crown3, polar(foot, b + step, .23, .86));
      if (g) {
        const next = polar(foot, a + step, .58, .5);
        path2([ eave, next, mix3(base2, eave, .64), mix3(eave, crown3, .36) ]);
        for (const t of [ .32, .65 ]) line(mix3(eave, crown3, t), mix3(next, polar(foot, b + step, .23, .86), t));
      }
    });
  });
  family3("Differential pulley", ({g: g, count: count, wheel: wheel, path: path2, face: face, eye: eye2, line: line, box: box}) => {
    wheel(0, 1.05, -.08, .195, 4 + g);
    wheel(0, 1.05, .07, .136, 4 + g);
    wheel(-.035, .53, 0, .11, 4);
    path2([ [ -.17, 1.05, -.11 ], [ -.08, 1.28, -.11 ], [ .08, 1.28, .1 ], [ .17, 1.05, .1 ] ]);
    [ [ [ -.195, 1.05, -.08 ], [ -.145, .53, 0 ] ], [ [ .135, 1.05, .07 ], [ .075, .53, 0 ] ], [ [ .17, 1.05, -.08 ], [ .34, .48, -.055 ], [ .37, .45, -.04 ], [ .4, .49, -.02 ], [ .16, 1.05, .07 ] ] ].forEach(points => {
      path2(points);
      if (g === 2) for (let j = 1; j < points.length; j++) {
        const a = points[j - 1], b = points[j], m = Math.ceil(Math.hypot(...a.map((v, i) => v - b[i])) / .052);
        series(m, i => face(mix3(a, b, (i + .5) / m), i % 2 ? .009 : .018, .028));
      }
    });
    const n = count([ 1, 3, 5 ][g]), width = Math.min(1.2, .21 * n);
    box(-.035, .19, 0, width / 2, .032, .039);
    for (const s of [ -1, 1 ]) line([ -.035, .47, 0 ], [ -.035 + s * width * .44, .22, 0 ]);
    series(n, i => eye2([ centered(i, n, width) - .035, .144, 0 ], .041));
  });
  family3("Sashiko running stitches", ({g: g, count: count, draw: draw, site: site, face: face}) => {
    const n = count([ 1, 7, 15 ][g]), cols = Math.ceil(Math.sqrt(n * 1.4)), rows = Math.ceil(n / cols);
    const step = Math.min(.24, 1.1 / cols), r = step * .72;
    const cloth = (x, y) => [ x, .13 + y, .15 * cos5(x * 6) + .09 * sin5(y * 6 + x * 2) + .19 * y ];
    const width = step * (cols + .66), height = step * (rows + .66);
    for (const s of [ -1, 1 ]) for (const inset of [ 0, .025 ]) {
      draw(t => cloth(s * (width / 2 - inset), t * height));
      draw(t => cloth((t - .5) * width, inset + (height - 2 * inset) * (s + 1) / 2));
    }
    series(n, i => {
      const x = centered(i % cols, cols, cols * step), y = (Math.floor(i / cols) + .8) * step;
      series(12, j => draw(t => {
        const a = (j + .77 * t) * turn / 12, p3 = cloth(x + r * cos5(a), y + r * sin5(a));
        p3[2] += .015 + .012 * sin5(PI4 * t);
        return p3;
      }));
      const p2 = cloth(x, y);
      p2[2] += .03;
      site(face(p2, .025, .016));
    });
    if (g === 2) series(cols * 3, i => draw(t => cloth(centered(i, cols * 3, width) + .012 * sin5(4 * t + i), -.075 * t)));
  });
  family3("Watch balance and hairspring", ({g: g, count: count, draw: draw, rim: rim, tube: tube3, site: site, line: line, orb: orb}) => {
    for (const h of [ .045, .12 ]) rim([ 0, h, 0 ], .53);
    tube3(foot, .066, .64);
    for (const h of [ .34, .375 ]) for (const r of [ .394, .435 ]) rim([ 0, h, 0 ], r);
    series(3, i => draw(t => polar([ 0, .35, 0 ], i * turn / 3 + .28 * sin5(t * PI4), .055 + .35 * t)));
    if (g) draw(t => polar([ 0, .43, 0 ], t * turn * 4.7, .035 + .29 * t));
    const n = count([ 1, 3, 4 ][g]);
    series(n, i => {
      const a = i * turn / n, p2 = polar(foot, a, .54, .12);
      site(rim(p2, .047));
      for (const s of [ -1, 1 ]) line(polar(p2, a + s * PI4 / 2, .047), polar(foot, a + s * .17, .47, .12));
      if (g === 2) tube3(polar(foot, a, .36, .12), .024, .195);
    });
    if (g === 2) {
      for (const s of [ -1, 1 ]) draw(t => [ (t - .5) * .92, .13 + .48 * sin5(PI4 * t) ** .65, s * (.045 + .035 * sin5(PI4 * t)) ]);
      for (const x of [ -.23, 0, .23 ]) rim([ x, .13 + .48 * sin5(PI4 * (x / .92 + .5)) ** .65, 0 ], .035);
      series(18, i => orb(polar(foot, i * turn / 18, .414, .385), .018, .022, .018));
    }
  });
  Math.PI;
  var TAU = Math.PI * 2;
  var mix4 = (a, b, u) => a + (b - a) * u;
  var sample = (n, f) => Array.from({
    length: n + 1
  }, (_, i) => f(i / n));
  var between = (a, b, u) => a.map((v, i) => mix4(v, b[i], u));
  var profiles = {
    koi: [ [ -159, 1, 5, -8 ], [ -152, 14, 15, -4 ], [ -132, 26, 25, 1 ], [ -102, 34, 32, 5 ], [ -66, 39, 35, 7 ], [ -24, 38, 33, 8 ], [ 20, 32, 27, 7 ], [ 61, 22, 18, 4 ], [ 100, 12, 10, 2 ], [ 121, 9, 7, 2 ] ],
    white: [ [ -179, 1, 1, 1 ], [ -157, 12, 15, 3 ], [ -120, 22, 25, 4 ], [ -86, 30, 32, 4 ], [ -44, 35, 36, 4 ], [ -3, 33, 33, 4 ], [ 48, 24, 24, 3 ], [ 89, 15, 15, 2 ], [ 127, 7, 8, 1 ], [ 141, 6, 6, 1 ] ],
    hammer: [ [ -131, 3, 7, 2 ], [ -118, 12, 14, 3 ], [ -93, 18, 19, 2 ], [ -53, 26, 25, 4 ], [ -6, 26, 24, 4 ], [ 36, 22, 20, 3 ], [ 83, 14, 12, 1 ], [ 128, 5, 6, 0 ] ],
    whale: [ [ -161, 5, 27, 2 ], [ -151, 16, 41, 4 ], [ -126, 23, 45, 4 ], [ -87, 30, 44, 5 ], [ -42, 33, 41, 5 ], [ 11, 31, 34, 6 ], [ 57, 24, 24, 4 ], [ 100, 14, 15, 2 ], [ 139, 7, 8, 2 ] ]
  };
  function section(rows, x) {
    let j = 1;
    while (j < rows.length - 1 && rows[j][0] < x) j++;
    const a = rows[j - 1], b = rows[j];
    const u = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])));
    const prev = rows[Math.max(0, j - 2)], next = rows[Math.min(rows.length - 1, j + 1)];
    return a.slice(1).map((v, k) => {
      const i = k + 1, dx = b[0] - a[0];
      const da = dx * (b[i] - prev[i]) / (b[0] - prev[0]);
      const db = dx * (next[i] - v) / (next[0] - a[0]);
      return mix4(v, b[i], u * u * (3 - 2 * u)) + u * (1 - u) * ((1 - u) * da - u * db);
    });
  }
  function createFish(id, name, form3, tint) {
    const rows = profiles[form3], koi2 = form3 === "koi", whale4 = form3 === "whale", hammer = form3 === "hammer";
    const front = rows[0][0], rear = rows.at(-1)[0];
    const lines = [], dots = [], inkFins = [], inkMarks = [], inkDots = [];
    let headRings;
    const ink2 = (points, alpha, width, facing) => inkMarks.push({
      points: points,
      alpha: alpha,
      width: width,
      facing: facing
    });
    const line = (pts, col = tint, alpha = .6, width = .85) => lines.push([ pts, col, alpha, width ]);
    const surface = (x, a, lift = 0) => {
      const [h, w, y] = section(rows, x);
      return [ x, y + Math.cos(a) * (h + lift), Math.sin(a) * (w + lift) ];
    };
    const pigment2 = (x, a) => {
      const wrap = Math.atan2(Math.sin(a), Math.cos(a));
      const aa = wrap + .19 * Math.sin(x * .096) + .09 * Math.cos(x * .17);
      return [ [ -115, .13, 29, 1.1 ], [ -69, 1, 25, 1.05 ], [ -39, -.38, 32, 1.11 ], [ 0, .7, 26, 1.18 ], [ 72, -.03, 24, 1.2 ] ].some(([cx, ca, rx, ra]) => ((x - cx) / rx) ** 2 + ((aa - ca) / ra) ** 2 < 1);
    };
    for (let i = 0; i < (koi2 ? 28 : 26); i++) {
      const a = TAU * i / (koi2 ? 28 : 26);
      line(sample(38, u => surface(mix4(front, rear, u), a)), tint, koi2 ? .29 : .51);
    }
    for (let i = 0; i <= (koi2 ? 29 : 33); i++) {
      const x = mix4(front, rear, i / (koi2 ? 29 : 33));
      line(sample(38, u => surface(x, TAU * u)), tint, koi2 ? .27 : .38);
    }
    if (koi2) {
      for (let j = 0; j < 29; j++) for (let i = 0; i < 27; i++) {
        const x = -107 + j * 7.8, a = (i + .5 * (j % 2)) * TAU / 27;
        const red = pigment2(x, a);
        const color = red ? j % 4 === 0 ? "#ff784a" : "#ff472c" : "#eceaf4";
        line(sample(4, u => surface(x + 5.5 * Math.sin(Math.PI * u), a + (u - .5) * .34, .8)), color, red ? .98 : .77, red ? 1.45 : .93);
        if (red) line(sample(3, u => surface(x - 2 + 5 * Math.sin(Math.PI * u), a + (u - .5) * .28, 1)), "#ff5536", .75, 1.3);
      }
      for (let j = 0; j < 14; j++) {
        const x = -147 + j * 3;
        for (const s of [ -1, 1 ]) {
          const reach = Math.sin(Math.PI * (j + 1) / 15) * 1.18;
          line(sample(11, u => surface(x + 2 * Math.sin(u * 4), s * reach * u, .9)), "#ff593b", .95, 1.55);
        }
      }
    }
    function fin2(start, end, edge2, color, rays, dense = false, kind = "dorsal") {
      const vertex = (v, u) => {
        const base2 = between(start, end, v);
        const tip = edge2(v), pt = between(base2, tip, u);
        pt[0] -= Math.sin(Math.PI * u) * (dense ? 3 : 2);
        pt[2] += Math.sin(Math.PI * u) * (dense ? 2.5 : 1.3);
        pt.fin = {
          kind: kind,
          u: u,
          v: v,
          base: base2
        };
        return pt;
      };
      const edgeFacing = kind === "pectoral" || kind === "pelvic" ? Math.sign(start[2]) * 1.65 : kind === "dorsal" ? 0 : null;
      const part = (points, alpha, width) => inkFins.push({
        points: points,
        alpha: alpha,
        width: width,
        facing: edgeFacing,
        root: start[0],
        kind: kind
      });
      part(sample(10, u => vertex(0, u)), .89, 1.45);
      part(sample(10, u => vertex(1, u)), .89, 1.45);
      part(sample(30, v => vertex(v, 1)), .96, 1.5);
      if (koi2) {
        const raysAt = kind === "tail" ? [ .19, .42, .68, .85 ] : kind === "dorsal" ? [ .16, .48, .72 ] : [ .32, .65 ];
        for (const v of raysAt) part(sample(8, u => vertex(v, .12 + .78 * u)), .54, .85);
      } else if (kind === "tail") for (const v of [ .12, .86 ]) part(sample(8, u => vertex(v, .12 + .78 * u)), .35, .68);
      for (let k = 0; k <= rays; k++) line(sample(8, u => vertex(k / rays, u)), color, .73, .9);
      for (let k = 1; k <= (dense ? 10 : 6); k++) line(sample(rays, v => vertex(v, k / (dense ? 10 : 6))), color, k === (dense ? 10 : 6) ? .93 : .39);
    }
    const membrane3 = koi2 ? "#e1dff6" : tint;
    if (koi2) {
      fin2([ -81, 37, 0 ], [ 47, 27, 0 ], v => [ mix4(-70, 60, v), mix4(56, 29, v) + 9 * Math.sin(Math.PI * v), 0 ], membrane3, 29, true);
      fin2([ 114, 11, 0 ], [ 114, -8, 0 ], v => [ 172 + 13 * Math.cos(v * TAU) + 2 * Math.sin(v * TAU * 3), mix4(52, -45, v), 8 * Math.sin(v * Math.PI) ], membrane3, 34, true, "tail");
    } else {
      const height = hammer ? 94 : whale4 ? 61 : 79;
      fin2([ -36, 29, 0 ], [ 29, 29, 0 ], v => [ v < .35 ? mix4(-36, -3, v / .35) : mix4(-3, 34, (v - .35) / .65), v < .35 ? mix4(30, height, v / .35) : mix4(height, 30, Math.pow((v - .35) / .65, .68)), 0 ], membrane3, 18);
      fin2([ 74, 17, 0 ], [ 97, 12, 0 ], v => [ mix4(76, 102, v), mix4(17, 12, v) + 13 * Math.sin(Math.PI * v), 0 ], membrane3, 9);
      fin2([ rear - 7, 6, 0 ], [ rear - 7, -4, 0 ], v => {
        const y = mix4(hammer ? 74 : 62, -40, v);
        return [ rear + 8 + Math.abs(y) * .69 - 5 * Math.cos(v * Math.PI * 2), y, 0 ];
      }, membrane3, 25, false, "tail");
    }
    for (const s of [ -1, 1 ]) {
      const root2 = koi2 ? -91 : whale4 ? -63 : -69;
      const start = surface(root2, s * 1.94), end = surface(root2 + 24, s * 2.21);
      fin2(start, end, v => {
        if (koi2) return [ mix4(root2 + 9, root2 + 52, v), -22 - 7 * Math.sin(Math.PI * v), s * (33 + 30 * Math.sin(Math.PI * v) + 14 * (1 - v)) ];
        const reach = v < .3 ? v / .3 : Math.pow((1 - v) / .7, 1.65);
        return [ mix4(root2, root2 + 29, v) + reach * (whale4 ? 42 : 48), -10 - reach * 22, s * (Math.abs(start[2]) + reach * (whale4 ? 56 : 62)) ];
      }, membrane3, koi2 ? 20 : 14, koi2, "pectoral");
      fin2(surface(17, s * 2.23), surface(39, s * 2.4), v => [ mix4(32, 54, v), -28 - 10 * Math.sin(Math.PI * v), s * (19 + 12 * Math.sin(Math.PI * v)) ], membrane3, 10, false, "pelvic");
      if (!hammer) {
        const ex = koi2 ? -134 : whale4 ? -145 : -138;
        const point = surface(ex, s * (koi2 ? 1.28 : 1.44), 2);
        line(sample(20, u => [ point[0] + 4.2 * Math.cos(TAU * u), point[1] + 3.2 * Math.sin(TAU * u), point[2] ]), "#f5f7f5", .97, 1.3);
        dots.push([ point, "#f1f3f5", 1, 1.45 ]);
        inkDots.push({
          point: point,
          x: ex,
          a: s * 1.35,
          radius: koi2 ? 2.55 : 2.05
        });
      }
      const gills = koi2 ? 2 : 5;
      for (let i = 0; i < gills; i++) {
        const gx = (koi2 ? -111 : whale4 ? -98 : -94) + i * (koi2 ? 3 : 4.5);
        if (koi2 ? i === 0 : i < 3) ink2(sample(14, u => surface(gx + Math.sin(Math.PI * u) * 6, s * mix4(1.11, 2.26, u), 1)), .81, 1.2, [ gx, s * 1.6 ]);
        line(sample(13, u => surface(gx + Math.sin(Math.PI * u) * 6, s * mix4(.87, 2.46, u), 1.2)), koi2 ? "#e1dbe6" : "#d0f3f6", .92, 1.3);
      }
      if (koi2) {
        ink2(sample(9, u => [ -150 - 17 * u, -8 - 9 * Math.sin(u * 2.2), s * (11 + 13 * u) ]), .6, .8, [ -149, s * 1.75 ]);
        for (let i = 0; i < 2; i++) line(sample(12, u => [ -149 - u * (17 + i * 6), -9 - 12 * Math.sin(u * 2.1) + i * 3, s * (10 + u * (12 + i * 3)) ]), "#ebe2ec", .88, 1);
      }
    }
    if (hammer) {
      let foil = function(v, a) {
        const z = v * 61, spread2 = Math.abs(v);
        const chord2 = 14 + 4 * spread2 + 4 * Math.cos(v * Math.PI * 2);
        return [ -129 - 10 * spread2 ** 2 + chord2 * Math.cos(a), 4 + (6 + spread2 * 2) * Math.sin(a), z ];
      };
      headRings = sample(30, u => sample(16, v => foil(2 * u - 1, TAU * v)).slice(0, -1));
      for (let i = 0; i <= 24; i++) line(sample(18, u => foil(mix4(-1, 1, i / 24), u * TAU)), tint, .67);
      for (let i = 0; i < 14; i++) line(sample(30, u => foil(2 * u - 1, i * TAU / 14)), tint, .68);
      for (const s of [ -1, 1 ]) {
        line(sample(18, u => [ -143 + 4 * Math.cos(u * TAU), 5 + 3.5 * Math.sin(u * TAU), s * 61.4 ]), "#f4f0c9", .95, 1.4);
        inkDots.push({
          point: [ -143, 5, s * 62 ],
          x: -128,
          a: s * 1.57,
          radius: 2.3
        });
        dots.push([ [ -143, 5, s * 62 ], "#f4f0c9", 1, 1.7 ]);
      }
    }
    if (whale4) {
      for (let i = 0; i < 34; i++) {
        const x = -145 + i * 7.25;
        for (let j = -7; j <= 7; j++) {
          const a = (j + .4 * (i % 2)) * .248 + .036 * Math.sin(i * 2 + j);
          dots.push([ surface(x + 1.4 * Math.sin(j + i), a, 1.2), "#efffe6", .94, 1.18 + .35 * Math.cos(j * 5 + i) ]);
        }
      }
      for (const s of [ -1, 1 ]) for (const a of [ .86, 1.22, 1.58 ]) line(sample(34, u => surface(mix4(-83, 96, u), s * a, 1.5)), "#d5f3e3", .76, 1.35);
    }
    if (!hammer) {
      const mouthX = koi2 ? -157 : whale4 ? -160 : -158;
      const mouthW = koi2 ? 6 : whale4 ? 26 : 13;
      line(sample(20, u => [ mouthX + (whale4 ? 6 : 12) * (2 * u - 1) ** 2, (whale4 ? -1 : -8) - 3 * Math.sin(Math.PI * u), (2 * u - 1) * mouthW ]), "#f1f1ee", .93, 1.3);
    }
    if (koi2) for (const side2 of [ -1, 1 ]) for (const [x, a, length] of [ [ -82, 1.14, 34 ], [ -49, 1.52, 24 ], [ 9, .92, 28 ], [ 44, 1.37, 17 ] ]) ink2(sample(16, u => surface(x + length * u, side2 * (a + .11 * Math.sin(TAU * u) + .07 * Math.sin(Math.PI * u)), .75)), .63, .9, [ x + length / 2, side2 * a ]);
    if (!koi2) for (const side2 of [ -1, 1 ]) {
      const jaw = hammer ? -125 : whale4 ? -154 : -165;
      ink2(sample(14, u => surface(jaw + u * (whale4 ? 17 : 24), side2 * (2.07 + .12 * Math.sin(Math.PI * u)), .8)), .7, .92, [ jaw + 12, side2 * 2.1 ]);
      ink2(sample(16, u => surface(rear - 43 + u * 36, side2 * (1.52 + .09 * Math.sin(Math.PI * u)), .8)), .48, .74, [ rear - 23, side2 * 1.52 ]);
    }
    if (whale4) for (let j = 0; j < 11; j++) for (const side2 of [ -1, 1 ]) for (let k = 0; k < 4; k++) {
      const x = -120 + 19 * j + 4 * Math.sin(k * 2.2 + j), a = side2 * (.2 + .34 * k + .09 * Math.sin(j + k));
      inkDots.push({
        point: surface(x, a, 1),
        x: x,
        a: a,
        radius: 1.1 + .28 * Math.sin(1.8 * j + k)
      });
    }
    const hullRings = sample(32, u => sample(20, v => surface(mix4(hammer ? -120 : front, rear, u), TAU * v)).slice(0, -1));
    const defaultView = ([x, y, z]) => [ .93 * x - .36 * z, -.93 * y + .34 * (.36 * x + .93 * z) ];
    const gait2 = {
      koi: {
        hz: .9,
        rearTravel: 31,
        power: 1.57,
        wave: 5.65,
        tailLag: .22,
        bank: .033
      },
      white: {
        hz: .42,
        rearTravel: 24,
        power: 2.32,
        wave: 4.55,
        tailLag: .17,
        bank: .017
      },
      hammer: {
        hz: .83,
        rearTravel: 29,
        power: 1.48,
        wave: 5.3,
        tailLag: .18,
        bank: .045
      },
      whale: {
        hz: .24,
        rearTravel: 28,
        power: 1.83,
        wave: 4.72,
        tailLag: .16,
        bank: .022
      }
    }[form3];
    const segments = 80, spacing = (rear - front) / segments;
    function swimmingAt(t) {
      const phase = t * TAU * gait2.hz + .12 * Math.sin(t * .64) + (koi2 ? .29 * Math.sin(t * TAU / 4.7 - .8) : 0);
      const cycle2 = .5 + .5 * Math.cos(t * TAU / 4.7 - .8);
      const stroke = Math.min(1, Math.max(0, (cycle2 - .16) / .52));
      const effort = koi2 ? .055 + .945 * stroke * stroke * (3 - 2 * stroke) : 1;
      const roll = gait2.bank * (.62 * Math.sin(phase - .8) * effort + .38 * Math.sin(t * .53));
      const cr = Math.cos(roll), sr = Math.sin(roll);
      const spine = [ [ front, 0, 0 ] ];
      for (let i = 1; i <= segments; i++) {
        const u = (i - .5) / segments, wave2 = phase - gait2.wave * u;
        const slope = gait2.rearTravel * effort / (rear - front) * (gait2.power * u ** (gait2.power - 1) * Math.sin(wave2) - gait2.wave * u ** gait2.power * Math.cos(wave2));
        const angle2 = Math.atan(slope);
        const previous = spine[i - 1];
        spine.push([ previous[0] + spacing * Math.cos(angle2), previous[1] + spacing * Math.sin(angle2), angle2 ]);
      }
      function frame3(x) {
        const pos2 = Math.max(0, Math.min(segments, (x - front) / spacing));
        const i = Math.min(segments - 1, Math.floor(pos2)), u = pos2 - i;
        const a = spine[i], b = spine[i + 1];
        return [ mix4(a[0], b[0], u), mix4(a[1], b[1], u), mix4(a[2], b[2], u) ];
      }
      return point => {
        let [x, y, z] = point;
        const fin3 = point.fin;
        let station = Math.max(front, Math.min(rear, x)), feather = 0;
        if (fin3) {
          const [bx, by, bz] = fin3.base;
          station = bx;
          if (fin3.kind === "tail") {
            const lag = phase - gait2.wave * (bx - front) / (rear - front) - .56 * fin3.u;
            feather = -gait2.tailLag * effort * fin3.u * (.82 + .36 * (1 - fin3.v)) * Math.cos(lag);
            z += (koi2 ? 5.8 : 2.8) * fin3.u ** 2 * (fin3.v - .5) * Math.sin(lag - .65);
          } else if (fin3.kind === "pectoral" || fin3.kind === "pelvic") {
            const side2 = Math.sign(bz), span5 = z - bz, height = y - by;
            const spread2 = fin3.kind === "pectoral" ? 1 : .36;
            const scull = koi2 ? .18 * effort * Math.sin(phase - .8 - .65 * fin3.u) : .015 * Math.sin(phase - .3);
            const trim = spread2 * (side2 * scull + .045 * Math.sin(t * .82 + side2 * .64));
            z = bz + span5 * Math.cos(trim) + height * Math.sin(trim);
            y = by + height * Math.cos(trim) - span5 * Math.sin(trim);
            x += (koi2 ? 5 : 1.6) * spread2 * fin3.u ** 1.5 * Math.cos(phase - .9) * effort;
          } else z += (koi2 ? 3.2 : 1.8) * fin3.u ** 1.6 * effort * Math.sin(phase - (x - front) / (rear - front) * gait2.wave - .7);
        }
        const [cx, cz, tangent2] = frame3(station), angle2 = tangent2 + feather;
        const dx = x - station, c = Math.cos(angle2), s = Math.sin(angle2);
        const lateral = cz + dx * s + z * c;
        return [ cx + dx * c - z * s, y * cr - lateral * sr, lateral * cr + y * sr ];
      };
    }
    function drawInk(p2, swim, project) {
      const view = pt => project(swim(pt));
      const near2 = (x, a) => {
        const v = view(surface(x, a)), along2 = view(surface(x + 1, a)), around2 = view(surface(x, a + .06));
        return (along2[0] - v[0]) * (around2[1] - v[1]) - (along2[1] - v[1]) * (around2[0] - v[0]) > 0;
      };
      function outline3(mesh3) {
        const rings2 = mesh3.map(ring2 => ring2.map(q => {
          const pt = swim(q);
          return {
            pt: pt,
            screen: project(pt)
          };
        }));
        const points = rings2.flat();
        const center = points.reduce((v, q) => [ v[0] + q.screen[0] / points.length, v[1] + q.screen[1] / points.length ], [ 0, 0 ]);
        let xx = 0, xy = 0, yy = 0;
        for (const q of points) {
          const x = q.screen[0] - center[0], y = q.screen[1] - center[1];
          xx += x * x;
          xy += x * y;
          yy += y * y;
        }
        const axis2 = .5 * Math.atan2(2 * xy, xx - yy), c = Math.cos(axis2), s = Math.sin(axis2);
        let first, last, lo = 1 / 0, hi = -1 / 0;
        for (const q of points) {
          q.u = q.screen[0] * c + q.screen[1] * s;
          q.v = q.screen[1] * c - q.screen[0] * s;
          if (q.u < lo) {
            lo = q.u;
            first = q;
          }
          if (q.u > hi) {
            hi = q.u;
            last = q;
          }
        }
        const count = 56, step = (hi - lo) / count;
        if (step < 1e-7) return points.slice(0, 2);
        const lower = Array(count), upper = Array(count);
        function edge2(a, b) {
          if (a.u > b.u) [a, b] = [ b, a ];
          for (let k = Math.max(1, Math.ceil((a.u - lo) / step)); k < count && lo + k * step <= b.u; k++) {
            const u = (lo + k * step - a.u) / (b.u - a.u || 1), v = mix4(a.v, b.v, u);
            const low = !lower[k] || v < lower[k].v, high = !upper[k] || v > upper[k].v;
            if (low || high) {
              const q = {
                pt: between(a.pt, b.pt, u),
                v: v
              };
              if (low) lower[k] = q;
              if (high) upper[k] = q;
            }
          }
        }
        for (let j = 0; j < rings2.length; j++) for (let k = 0; k < rings2[j].length; k++) {
          edge2(rings2[j][k], rings2[j][(k + 1) % rings2[j].length]);
          if (j) edge2(rings2[j - 1][k], rings2[j][k]);
        }
        return [ first, ...lower.filter(Boolean), last, ...upper.reverse().filter(Boolean), first ];
      }
      const hull2 = outline3(hullRings), screenHull = hull2.map(q => project(q.pt));
      const head = headRings && outline3(headRings), screenHead = head?.map(q => project(q.pt));
      function inside([x, y], polygon2 = screenHull) {
        let contained = false;
        for (let i = 1; i < polygon2.length; i++) {
          const [ax, ay] = polygon2[i - 1], [bx, by] = polygon2[i];
          if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) contained = !contained;
        }
        return contained;
      }
      function visibleLine(points, hidden, alpha, width) {
        let a = points[0], was = hidden(a), run = was ? [] : [ a ];
        for (const b of points.slice(1)) {
          const now = hidden(b);
          if (now !== was) {
            let lo = a, hi = b;
            for (let i = 0; i < 6; i++) {
              const mid = between(lo, hi, .5);
              if (hidden(mid) === was) lo = mid; else hi = mid;
            }
            if (now) {
              run.push(lo);
              if (run.length > 1) p2.line(run, tint, alpha, width);
              run = [];
            } else run = [ hi ];
          }
          if (!now) run.push(b);
          a = b;
          was = now;
        }
        if (run.length > 1) p2.line(run, tint, alpha, width);
      }
      for (const {points: points, alpha: alpha, width: width, facing: facing, root: root2, kind: kind} of inkFins) {
        const moved = points.map(swim);
        if (facing === null || kind !== "dorsal" && near2(root2, facing)) p2.line(moved, tint, alpha, width); else visibleLine(moved, v => inside(project(v)), alpha * (kind === "dorsal" ? .96 : .74), width);
      }
      const border = hull2.map(q => q.pt);
      if (head) {
        visibleLine(border, v => inside(project(v), screenHead), 1, 1.65);
        p2.line(head.map(q => q.pt), tint, 1, 1.65);
      } else p2.line(border, tint, 1, 1.65);
      for (const {points: points, alpha: alpha, width: width, facing: facing} of inkMarks) if (!facing || near2(...facing)) p2.line(points.map(swim), tint, alpha, width);
      for (const {point: point, x: x, a: a, radius: radius} of inkDots) if (near2(x, a)) p2.dot(swim(point), tint, radius > 1.8 ? 1 : .63, radius);
    }
    return {
      id: id,
      name: name,
      tint: tint,
      draw(p2, t, {detail: detail, project: project = defaultView} = {}) {
        const swim = swimmingAt(t);
        if (detail === "desktop") return drawInk(p2, swim, project);
        for (const [points, col, alpha, width] of lines) p2.line(points.map(swim), col, alpha, width);
        for (const [pt, col, alpha, radius] of dots) p2.dot(swim(pt), col, alpha, radius);
      },
      ...koi2 && {
        attachments(t) {
          return [ surface(front, 0), surface(106, .43) ].map(swimmingAt(t));
        }
      }
    };
  }
  var creatures = [ createFish("koi", "Koi", "koi", "#eee6ee"), createFish("great-white-shark", "Great white shark", "white", "#a9c9e0"), createFish("hammerhead-shark", "Hammerhead shark", "hammer", "#b9d7cf"), createFish("whale-shark", "Whale shark", "whale", "#9acfc8") ];
  var tau3 = 2 * Math.PI;
  var {sin: sin6, cos: cos6, pow: pow, PI: PI5} = Math;
  var pearl = "#e5e2ec";
  var coral = "#ef856d";
  var copper = "#eeb286";
  function path(p2, count, at, color, alpha, width = 1) {
    const pts = [];
    for (let i = 0; i <= count; i++) pts.push(at(i / count));
    p2.line(pts, color, alpha, width);
  }
  var ink = "#292d2d";
  var secondary = "#636a6b";
  function penFor(p2, {detail: detail, project: project, view: view} = {}) {
    if (detail !== "desktop") return p2;
    return {
      ...p2,
      desktop: true,
      rims: [],
      view: view ?? [ .39, .36, .85 ],
      project: project ?? (([x, y, z]) => [ .9 * x - .43 * z, -.93 * y + .37 * (.43 * x + .9 * z) ])
    };
  }
  function insideRim([x, y], edges) {
    return edges.every(([a, b]) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) > .01);
  }
  function exposedLine(p2, vertices, masks, color, alpha, width) {
    if (!masks.length) {
      p2.line(vertices, color, alpha, width);
      return;
    }
    const visible = v => {
      const projected = p2.project(v);
      return !masks.some(mask => insideRim(projected, mask.edges));
    };
    let part = [];
    for (let i = 0; i < vertices.length; i++) {
      const v = vertices[i], seen = visible(v);
      if (i && seen !== Boolean(part.length)) {
        let left = vertices[i - 1], right = v;
        for (let j = 0; j < 6; j++) {
          const mid = left.map((n, k) => (n + right[k]) / 2);
          if (visible(mid) === seen) right = mid; else left = mid;
        }
        part.push(right);
      }
      if (seen) part.push(v); else if (part.length) {
        if (part.length > 1) p2.line(part, color, alpha, width);
        part = [];
      }
    }
    if (part.length > 1) p2.line(part, color, alpha, width);
  }
  function finishRims(p2) {
    if (!p2.desktop) return;
    for (const rim of p2.rims) exposedLine(p2, rim.vertices, p2.rims.filter(other => other !== rim), ink, 1, 1.65);
  }
  function boundary(p2, surface, merge) {
    const samples = [];
    for (let i = 0; i <= 24; i++) for (let j = 0; j < 20; j++) {
      const vertex = surface(i / 24, tau3 * j / 20), [x, y] = p2.project(vertex);
      samples.push({
        vertex: vertex,
        x: x,
        y: y
      });
    }
    samples.sort((a, b) => a.x - b.x || a.y - b.y);
    const turn6 = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    const half = points => {
      const result = [];
      for (const pt of points) {
        while (result.length >= 2 && turn6(result.at(-2), result.at(-1), pt) <= 0) result.pop();
        result.push(pt);
      }
      return result.slice(0, -1);
    };
    const rim = [ ...half(samples), ...half(samples.reverse()) ].map(pt => pt.vertex);
    if (rim.length < 2) return;
    const vertices = [ ...rim, rim[0] ];
    if (!merge) {
      p2.line(vertices, ink, .76, 1.04);
      return;
    }
    const projected = vertices.map(p2.project);
    const edges = projected.slice(0, -1).map((point, i) => [ point, projected[i + 1] ]);
    p2.rims.push({
      vertices: vertices,
      edges: edges
    });
  }
  function lattice(p2, surface, hoops, rails, accent, markings = () => false, merge = true) {
    if (p2.desktop) {
      boundary(p2, surface, merge);
      return;
    }
    for (let i = 1; i < hoops; i++) {
      const u = i / hoops;
      const marked = markings(u);
      path(p2, 32, v => surface(u, tau3 * v), marked ? accent : pearl, marked ? .83 : .5, marked ? .95 : .75);
    }
    for (let j = 0; j < rails; j++) path(p2, hoops, u => surface(u, tau3 * j / rails), j % 4 === 0 ? accent : pearl, .55, .78);
  }
  function oval(p2, x, y, z, rx, ry, rz, accent) {
    lattice(p2, (u, a) => [ x - rx * cos6(PI5 * u), y + ry * sin6(PI5 * u) * cos6(a), z + rz * sin6(PI5 * u) * sin6(a) ], 14, 14, accent);
  }
  function eyes(p2, x, y, depth, r, accent, shape) {
    for (const side2 of [ -1, 1 ]) {
      if (p2.desktop) {
        if (side2 * p2.view[2] < -.15) continue;
        path(p2, 24, u => [ x + r * cos6(tau3 * u), y + r * .78 * sin6(tau3 * u), side2 * depth ], ink, .95, 1.3);
        path(p2, 22, u => [ x + r * (u - .5) * 1.18, y + (shape === "w" ? .17 * r * cos6(2 * tau3 * u) : 0), side2 * (depth + 1) ], ink, 1, 1.9);
        continue;
      }
      for (let i = 0; i < 4; i++) {
        const k = 1 - i * .12;
        path(p2, 28, u => [ x + r * k * cos6(tau3 * u), y + r * k * .86 * sin6(tau3 * u), side2 * (depth + i * .65) ], i % 2 ? pearl : accent, .95, 1);
      }
      path(p2, 28, u => {
        const s = 2 * u - 1;
        return [ x + r * .59 * s, y + (shape === "w" ? .18 * r * cos6(tau3 * s) : 0), side2 * (depth + 3) ];
      }, pearl, 1, 1.5);
    }
  }
  function arm(p2, center, radius, color, cups = false) {
    const steps = 32, sides = 6;
    const rows = [];
    const facing = p2.desktop ? p2.view[2] * center(.38)[2] : 0;
    const far2 = p2.desktop && facing < -4;
    if (far2) {
      exposedLine(p2, Array.from({
        length: steps + 1
      }, (_, i) => center(i / steps)), p2.rims, secondary, .64, 1.03);
      return;
    }
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, c = center(u), ahead = center(Math.min(1, u + .002)), behind = center(Math.max(0, u - .002));
      const d = ahead.map((v, j) => v - behind[j]);
      const length = Math.hypot(...d) || 1, flat2 = Math.hypot(d[0], d[1]) || 1;
      const n = [ -d[1] / flat2, d[0] / flat2, 0 ];
      const b = [ -d[2] * n[1] / length, d[2] * n[0] / length, flat2 / length ];
      const r = radius(u);
      if (p2.desktop) {
        const nx = d[1] * p2.view[2] - d[2] * p2.view[1];
        const ny = d[2] * p2.view[0] - d[0] * p2.view[2];
        const nz = d[0] * p2.view[1] - d[1] * p2.view[0];
        const norm2 = Math.hypot(nx, ny, nz) || 1;
        const offset4 = [ nx * r / norm2, ny * r / norm2, nz * r / norm2 ];
        rows.push([ c.map((v, j) => v + offset4[j]), c.map((v, j) => v - offset4[j]) ]);
        if (cups && r > 2.6 && i % 5 === 0 && i > 6 && i < 26) path(p2, 10, v => c.map((s, k) => s + r * (b[k] * .5 + n[k] * .28 * cos6(tau3 * v) + d[k] / length * .38 * sin6(tau3 * v))), secondary, .62, .75);
        continue;
      }
      rows.push(Array.from({
        length: sides
      }, (_, j) => c.map((v, k) => v + r * (n[k] * cos6(tau3 * j / sides) + b[k] * sin6(tau3 * j / sides)))));
      if (cups && i > 2 && i % 3 === 0 && u < .9) path(p2, 8, v => c.map((s, k) => s + r * (b[k] * .9 + n[k] * .55 * cos6(tau3 * v) + d[k] / length * .73 * sin6(tau3 * v))), pearl, .8, .8);
    }
    if (p2.desktop) {
      exposedLine(p2, rows.map(row => row[0]), p2.rims, ink, .93, 1.31);
      exposedLine(p2, rows.map(row => row[1]), p2.rims, secondary, .72, .94);
      return;
    }
    for (let j = 0; j < sides; j++) p2.line(rows.map(row => row[j]), j % 3 ? color : pearl, j % 3 ? .58 : .85, .85);
    for (let i = 2; i < steps; i += 3) p2.line([ ...rows[i], rows[i][0] ], pearl, .43, .65);
  }
  function compression(t, period, stroke) {
    const phase = t / period - Math.floor(t / period);
    const u = phase < stroke ? phase / stroke : (1 - phase) / (1 - stroke);
    return u * u * (3 - 2 * u);
  }
  function articulatedArm(p2, root2, length, direction, radius, color, cups) {
    const count = 32, joints = [ root2 ];
    for (let i = 0; i < count; i++) {
      const d = direction((i + .5) / count);
      const k = length / (count * Math.hypot(...d));
      joints.push(joints[i].map((v, j) => v + k * d[j]));
    }
    arm(p2, u => {
      const f = u * count, i = Math.min(count - 1, Math.floor(f));
      return joints[i].map((v, j) => v + (joints[i + 1][j] - v) * (f - i));
    }, radius, color, cups);
  }
  function funnel(p2, x, y, z, length, size, squeeze, color) {
    const at = (u, a) => {
      const radius = size * (1 - .5 * u) * (1 - .32 * squeeze * u);
      return [ x - length * u, y - .23 * length * u + radius * cos6(a), z + radius * sin6(a) ];
    };
    lattice(p2, at, 7, 9, color, void 0, false);
    path(p2, 22, v => at(1, tau3 * v), pearl, .95, 1);
  }
  var creatures2 = [ {
    id: "giant-squid",
    name: "Giant squid",
    tint: coral,
    draw: function squid(p2, t, options) {
      p2 = penFor(p2, options);
      const axis2 = x => .15 * x + 5;
      const pulse = compression(t, 2.15, .29);
      const breath = 1.1 - .25 * pulse;
      const mantle = (u, a) => {
        const x = -14 + (192 + 9 * pulse) * u, r = (1 - u) ** .72 * (27 + 16 * sin6(PI5 * u)) * breath;
        return [ x, axis2(x) + r * cos6(a), r * sin6(a) ];
      };
      lattice(p2, mantle, 34, 22, coral, u => u > .08 && u < .17 || u > .57 && u < .68);
      if (p2.desktop) {
        path(p2, 16, v => mantle(0, (p2.view[2] < 0 ? -1 : 1) * (.27 + 2.4 * v)), ink, .76, 1.03);
        for (const [start, end, a] of [ [ .16, .75, .96 ], [ .26, .56, 1.89 ], [ .52, .87, 2.38 ] ]) path(p2, 19, v => mantle(start + (end - start) * v, a + .18 * sin6(PI5 * v)), secondary, .52, .77);
      }
      for (const side2 of [ -1, 1 ]) {
        const fin2 = (u, v) => {
          const x = 76 + 102 * u + 9 * pulse * (.47 + .53 * u);
          const spread2 = pow(sin6(PI5 * u), .93) * (48 + 12 * u);
          const flap = .3 + (.58 - .18 * pulse) * sin6(t * tau3 / 2.15 - 2.2 * u - .7 * v);
          return [ x - 17 * v * sin6(PI5 * u), axis2(x) + v * spread2 * sin6(flap), side2 * (10 * (1 - u) + spread2 * v * cos6(flap)) ];
        };
        if (p2.desktop) {
          path(p2, 30, u => fin2(u, 1), ink, side2 * p2.view[2] > 0 ? .98 : .62, 1.4);
          path(p2, 22, u => fin2(.18 + .68 * u, .69), secondary, .48, .72);
          continue;
        }
        for (let i = 0; i <= 17; i++) path(p2, 7, v => fin2(i / 17, v), pearl, .68, .78);
        for (let j = 1; j <= 5; j++) path(p2, 28, u => fin2(u, j / 5), j === 5 ? coral : pearl, .58, .8);
      }
      oval(p2, -35, axis2(-35), 0, 27, 23, 26, coral);
      eyes(p2, -42, 4, 24, 11, copper);
      funnel(p2, -17, -12, 13, 29, 7, pulse, coral);
      for (let i = 0; i < 10; i++) {
        const a = tau3 * i / 10, long = i === 2 || i === 7;
        const reach = long ? 139 : 62 + 18 * sin6(2.1 * i);
        articulatedArm(p2, [ -52, axis2(-52) + cos6(a) * 14, sin6(a) * 14 ], reach, u => {
          const delayed = compression(t - .12 - u * (long ? .65 : .41), 2.15, .29);
          const wave2 = 5.3 * u - 2.15 * t + i * .6;
          const fan3 = (long ? .25 : .51) * (1 - .9 * delayed);
          return [ -1, -.13 + cos6(a) * fan3 + (.05 + .22 * u) * sin6(wave2), sin6(a) * fan3 + (.06 + .21 * u) * cos6(wave2 + .6) ];
        }, u => (long ? 3.3 * (1 - u) ** .5 + 4.7 * sin6(PI5 * Math.max(0, (u - .76) / .24)) ** 2 : 6 * (1 - u) ** .7) + .25, coral, long);
      }
      finishRims(p2);
    }
  }, {
    id: "octopus",
    name: "Octopus",
    tint: coral,
    draw: function octopus(p2, t, options) {
      p2 = penFor(p2, options);
      const period = 3.25, pulse = compression(t, period, .29);
      const tilt = .46 + .075 * pulse, axisX = cos6(tilt), axisY = sin6(tilt);
      const base2 = [ 8, 15, 0 ];
      const mantle = (u, a) => {
        const radius = sin6(PI5 * u) ** .64 * (36 + 13 * u) * (1.11 - .25 * pulse);
        const axial = (103 + 8 * pulse) * u;
        return [ base2[0] + axial * axisX - radius * cos6(a) * axisY, base2[1] + axial * axisY + radius * cos6(a) * axisX, radius * .85 * sin6(a) ];
      };
      lattice(p2, mantle, 26, 22, coral, u => u > .57 && u < .71);
      if (p2.desktop) {
        const side2 = p2.view[2] >= 0 ? 1 : -1;
        for (const [start, end, a] of [ [ .23, .74, .65 ], [ .14, .43, 2.24 ], [ .6, .84, 1.08 ] ]) path(p2, 18, v => mantle(start + (end - start) * v, side2 * (a - .19 * sin6(PI5 * v))), secondary, .5, .82);
      }
      oval(p2, 3, 12, 0, 33, 25, 31, coral);
      eyes(p2, -8, 22, 28, 8, copper);
      funnel(p2, 7, -2, 20, 29, 8, pulse, coral);
      const armRoot = a => [ -10 - 6 * cos6(a), 9 + 17 * cos6(a), 20 * sin6(a) ];
      const reach = i => 145 + 16 * sin6(i * 2.37);
      const direction = (i, u) => {
        const a = tau3 * i / 8 + .23;
        const drag = compression(t - .2 - .86 * u, period, .29);
        const curl = u ** 2.7 * (1.6 + 1 * sin6(i * 1.94)) * (1 - .74 * drag);
        const radial3 = (.96 - .8 * drag) * (1 - .45 * u);
        const loose = (.2 + u) * sin6(6 * u - 1.42 * t + .7 * i);
        const angle2 = -.25 + .4 * cos6(a) * radial3 + .24 * loose + curl * cos6(a + 1.1) * 2.1;
        return [ -cos6(angle2), sin6(angle2), sin6(a) * radial3 + .72 * sin6(1.9 * curl) * cos6(a + .4) + .16 * loose ];
      };
      for (let i = 0; i < 8; i++) {
        const a = tau3 * i / 8 + .23, origin4 = armRoot(a);
        articulatedArm(p2, origin4, reach(i), u => direction(i, u), u => 11.5 * (1 - u) ** .86 + .35, coral, true);
        const right = armRoot(a + tau3 / 8), d = direction(i, 0), e = direction((i + 1) % 8, 0);
        for (let j = p2.desktop ? 3 : 1; j <= 3; j++) {
          const v = j / 3;
          path(p2, 10, h => {
            const distance = (23 + 5 * pulse) * (1 - .61 * sin6(PI5 * h)) * v;
            return origin4.map((n, k) => n * (1 - h) + right[k] * h + distance * ((1 - h) * d[k] + h * e[k]));
          }, coral, .55, .65);
        }
      }
      finishRims(p2);
    }
  }, {
    id: "cuttlefish",
    name: "Cuttlefish",
    tint: copper,
    draw: function cuttlefish(p2, t, options) {
      p2 = penFor(p2, options);
      const body2 = (u, a) => {
        const s = sin6(PI5 * u) ** .58, x = -51 + 211 * u;
        return [ x, 5 + .07 * x + 24 * s * cos6(a), 51 * s * sin6(a) ];
      };
      lattice(p2, body2, 34, 24, copper);
      for (let i = p2.desktop ? 3 : 1; i < 19; i += p2.desktop ? 3 : 1) {
        const u = .07 + i * .047;
        for (let k = 0; k < (p2.desktop ? 1 : 2); k++) path(p2, 30, v => {
          const a = p2.desktop ? (p2.view[2] < 0 ? -1 : 1) * (-.16 + 1.27 * v) : (v - .5) * 2.9;
          const pt = body2(u + .025 * cos6(2 * a + i * .75) + .005 * k, a);
          pt[1] += 1.1;
          return pt;
        }, p2.desktop ? secondary : coral, p2.desktop ? .56 : .92, 1);
      }
      for (const side2 of [ -1, 1 ]) {
        const fin2 = (u, v) => {
          const edge2 = body2(u, side2 * PI5 / 2), s = sin6(PI5 * u) ** .56;
          const phase = tau3 * (t / 1.1 + 1.26 * u) - .82 * v + .22 * side2 * sin6(t * .67);
          const angle2 = .72 * sin6(phase) + .13 * sin6(2 * phase - .55);
          const width = 28 * s * v;
          return [ edge2[0] + 3.1 * s * v * cos6(phase), edge2[1] + width * sin6(angle2), edge2[2] + side2 * width * cos6(angle2) ];
        };
        if (p2.desktop) {
          path(p2, 48, u => fin2(u, 1), ink, side2 * p2.view[2] > 0 ? 1 : .64, 1.5);
          for (const u of [ .18, .24, .55, .62, .79 ]) path(p2, 8, v => fin2(u, .27 + .7 * v), secondary, .42, .68);
          continue;
        }
        for (let i = 1; i < 37; i++) path(p2, 5, v => fin2(i / 37, v), copper, .72, .8);
        for (let i = 1; i <= 5; i++) path(p2, 52, u => fin2(u, i / 5), pearl, .65, .78);
      }
      oval(p2, -62, 2, 0, 36, 26, 38, copper);
      eyes(p2, -78, 9, 32, 11, copper, "w");
      funnel(p2, -51, -12, 23, 24, 6, .4 + .2 * sin6(t * 2.1), copper);
      for (let i = 0; i < 10; i++) {
        const a = tau3 * i / 10, reach = i === 2 || i === 7 ? 27 : 49 + 16 * cos6(i * 2.5);
        articulatedArm(p2, [ -81, 2 + 13 * cos6(a), 21 * sin6(a) ], reach, u => {
          const drift = 4.2 * u - 1.2 * t + .47 * i;
          const curl = (.52 + .25 * sin6(.6 * t + i)) * u * u;
          const angle2 = cos6(a) * (.47 - .74 * u) + .26 * u * sin6(drift) + (i === 0 || i === 9 ? 2.65 : -.75) * curl;
          return [ -cos6(angle2), sin6(angle2), sin6(a) * (.45 - .74 * u) + .19 * u * cos6(drift) ];
        }, u => 7.2 * (1 - u) ** .69 + .3, copper, i % 2 === 0);
      }
      finishRims(p2);
    }
  }, {
    id: "chambered-nautilus",
    name: "Chambered nautilus",
    tint: copper,
    draw: function nautilus2(p2, t, options) {
      p2 = penFor(p2, options);
      const pulse = compression(t, 2.85, .36), retraction = 9 * pulse;
      const tilt = .064 * (compression(t - .29, 2.85, .36) - .5) + .014 * sin6(t * tau3 / 2.85 - 2);
      const pen3 = p2, c = cos6(tilt), s = sin6(tilt);
      const rock2 = ([x, y, z]) => [ 18 + (x - 18) * c - (y - 10) * s, 10 + (x - 18) * s + (y - 10) * c, z ];
      p2 = {
        ...pen3,
        project: pen3.desktop ? vertex => pen3.project(rock2(vertex)) : void 0,
        line(points, ...style) {
          pen3.line(points.map(rock2), ...style);
        }
      };
      const shell2 = (u, a) => {
        const angle2 = -2.23 + tau3 * 2.16 * (1 - u), r = 81 * Math.exp(-2.5 * (1 - u)), radial3 = r * (1 + .54 * cos6(a));
        return [ 32 + radial3 * cos6(angle2), 26 + radial3 * sin6(angle2), r * .62 * sin6(a) ];
      };
      if (p2.desktop) {
        const side2 = p2.view[2] < 0 ? -1 : 1;
        path(p2, 100, u => shell2(u, 0), ink, 1, 1.63);
        path(p2, 100, u => shell2(u, side2 * 1.55), ink, .9, 1.27);
        path(p2, 25, v => shell2(1, side2 * (.02 + 2.63 * v)), ink, .82, 1.15);
        for (let i = 0; i < 14; i++) {
          const u = .46 + i * .038;
          path(p2, 18, v => shell2(u - .009 * sin6(PI5 * v), side2 * (.08 + 1.43 * v)), secondary, .65, .85);
        }
      } else {
        for (let i = 0; i <= 98; i++) {
          const u = i / 98, stripe = i % 7 < 2;
          path(p2, 28, v => shell2(u, tau3 * v), stripe ? copper : pearl, stripe ? .93 : .43, stripe ? 1.1 : .75);
        }
        for (let i = 0; i < 28; i++) path(p2, 110, u => shell2(u, tau3 * i / 28), i % 7 === 0 ? copper : pearl, .64, .79);
      }
      oval(p2, -41 + retraction, -31, 0, 42, 24 - 1.5 * pulse, 33, copper);
      lattice(p2, (u, a) => {
        const s2 = sin6(PI5 * u) ** .58;
        return [ -89 + 74 * u + retraction, -23 + 20 * u + 13 * s2 * cos6(a), 32 * s2 * sin6(a) ];
      }, 14, 16, copper);
      eyes(p2, -61 + retraction, -32, 30, 8, copper);
      funnel(p2, -40 + retraction, -45, 17, 34, 9, pulse, copper);
      for (let i = 0; i < 34; i += p2.desktop ? 3 : 1) {
        const a = tau3 * i / 34, reach = 54 + 30 * (.5 + .5 * cos6(i * 2.31));
        const line = u => {
          const drag = compression(t - .16 - u * .69, 2.85, .36);
          const fan3 = 1 - .23 * drag, rootFollow = 1 - .6 * u;
          const flick = (4 + 5 * sin6(i * 2.13)) * u * u;
          return [ -70 + retraction * rootFollow - reach * u, -39 + cos6(a) * (11 + 30 * u * fan3) - 14 * u * u + flick * sin6(4 * u + 1.34 * t + .49 * i), sin6(a) * (23 + 33 * u * fan3) + flick * cos6(3.6 * u + 1.16 * t + .65 * i) ];
        };
        if (p2.desktop) {
          const near2 = sin6(a) * p2.view[2] > 0;
          const points = Array.from({
            length: 21
          }, (_, j) => line(j / 20));
          exposedLine(p2, points, p2.rims, near2 ? ink : secondary, near2 ? .9 : .59, near2 ? 1.19 : .86);
        } else path(p2, 20, line, i % 3 ? pearl : copper, i % 3 ? .72 : .9, 1.04);
      }
      finishRims(p2);
    }
  } ];
  var {sin: sin7, cos: cos7, abs: abs, sqrt: sqrt, PI: PI6} = Math;
  var tau4 = 2 * PI6;
  var pearl2 = "#e4eef2";
  var frost2 = "#aec5d7";
  var blue = "#8eb7ed";
  var jade = "#a9d8af";
  var gold = "#ecd08b";
  var amber = "#e9985e";
  var rose = "#f6b6a0";
  var sample2 = (count, fn) => Array.from({
    length: count + 1
  }, (_, i) => fn(i / count));
  var curve = (p2, count, fn, color, alpha = .7, width = .8) => p2.line(sample2(count, fn), color, alpha, width);
  function mesh(p2, fn, rows, cols, color, alpha = .48) {
    for (let i = 0; i <= rows; i++) curve(p2, cols, v => fn(i / rows, v), color, alpha);
    for (let i = 0; i <= cols; i++) curve(p2, rows, u => fn(u, i / cols), color, alpha * .84);
  }
  function oval2(p2, transform, color, rows = 10, cols = 15) {
    mesh(p2, (u, v) => transform(cos7(PI6 * u), sin7(PI6 * u) * cos7(tau4 * v), sin7(PI6 * u) * sin7(tau4 * v)), rows, cols, color);
  }
  function profile(values, u) {
    const at = Math.min(values.length - 1, Math.max(0, u * (values.length - 1)));
    const i = Math.floor(at), k = at - i;
    return values[i] * (1 - k) + values[Math.min(i + 1, values.length - 1)] * k;
  }
  var cycle = (time, period) => (time / period % 1 + 1) % 1;
  var ease = u => .5 - .5 * cos7(PI6 * Math.max(0, Math.min(1, u)));
  var desktopProject = ([x, y, z]) => [ .91 * x - .42 * z, -.93 * y + .37 * (.91 * z + .42 * x) ];
  var edge = (p2, fn) => curve(p2, 32, fn, pearl2, 1, 1.8);
  var mark = (p2, fn, alpha = .65) => curve(p2, 20, fn, frost2, alpha, .72);
  function envelope(p2, ring2, project, closed = true) {
    const rails = [ [], [] ];
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const center = k => {
        const a2 = project(ring2(k, 0)), b2 = project(ring2(k, .5));
        return [ (a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2 ];
      };
      const a = center(Math.max(0, u - .025)), b = center(Math.min(1, u + .025));
      const normal = [ a[1] - b[1], b[0] - a[0] ];
      let left, right, min5 = 1 / 0, max9 = -1 / 0;
      for (let j = 0; j < 48; j++) {
        const q = ring2(u, j / 48), xy = project(q);
        const d = normal[0] * xy[0] + normal[1] * xy[1];
        if (d < min5) {
          min5 = d;
          left = q;
        }
        if (d > max9) {
          max9 = d;
          right = q;
        }
      }
      rails[0].push(left);
      rails[1].push(right);
    }
    const polygon2 = [ ...rails[0], ...rails[1].reverse(), rails[0][0] ];
    if (closed) p2.line(polygon2, pearl2, 1, 1.8); else for (const rail of rails) p2.line(rail, pearl2, 1, 1.8);
    return polygon2.map(project);
  }
  function outsideHull(p2, project, hull2) {
    function visible(q) {
      const [x, y] = project(q);
      let inside = false;
      for (let i = 1; i < hull2.length; i++) {
        const [a, b] = hull2[i - 1], [c, d] = hull2[i];
        if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) inside = !inside;
      }
      return !inside;
    }
    return {
      line(vertices, ...style) {
        let segment = [];
        for (const q of vertices) if (visible(q)) segment.push(q); else if (segment.length) {
          if (segment.length > 1) p2.line(segment, ...style);
          segment = [];
        }
        if (segment.length > 1) p2.line(segment, ...style);
      },
      dot(q, ...style) {
        if (visible(q)) p2.dot(q, ...style);
      }
    };
  }
  function smoothProfile(values, u) {
    const at = u * (values.length - 1), i = Math.min(values.length - 2, Math.floor(at)), k = at - i;
    const a = values[i], b = values[i + 1], d = b - a;
    const before = i ? a - values[i - 1] : d;
    const after = i + 2 < values.length ? values[i + 2] - b : d;
    const tangent2 = (l, r) => l * r > 0 ? 2 * l * r / (l + r) : 0;
    return a + k * (d + (1 - k) * ((1 - k) * (tangent2(before, d) - d) + k * (d - tangent2(d, after))));
  }
  var creatures3 = [ {
    id: "manta-ray",
    name: "Manta ray",
    tint: blue,
    draw: function manta(painter, t, {detail: detail, project: project = desktopProject} = {}) {
      const desktop = detail === "desktop";
      const phase = t * tau4 / 4.35;
      const span5 = Array.from({
        length: 65
      }, () => [ 0, 0 ]);
      for (let i = 1; i < span5.length; i++) {
        const u = (i - .5) / 64;
        const angle3 = (.31 + .73 * u) * sin7(phase - 1.85 * u) + .14 * u;
        span5[i] = [ span5[i - 1][0] + 177 * cos7(angle3) / 64, span5[i - 1][1] + 177 * sin7(angle3) / 64 ];
      }
      const angle2 = -.65 + .07 * sin7(.72 * t);
      const tilt = ([x, y, z]) => [ x, y * cos7(angle2) + z * sin7(angle2), z * cos7(angle2) - y * sin7(angle2) ];
      const p2 = {
        line: (points, ...style) => painter.line(points.map(tilt), ...style),
        dot: (point, ...style) => painter.dot(tilt(point), ...style)
      };
      function wing(u, v, s, under = 0) {
        const front = 66 + 28 * sin7(PI6 * u) - 110 * u * u;
        const rear = -88 + 74 * u - 30 * u * u;
        const z = front * (1 - v) + rear * v;
        const at = 64 * u, i = Math.min(63, Math.floor(at)), k = at - i;
        const reach = span5[i][0] * (1 - k) + span5[i + 1][0] * k;
        const heave = span5[i][1] * (1 - k) + span5[i + 1][1] * k;
        const twist = .37 * sin7(phase - 1.75 * u - .85 * v - PI6 / 2) * sin7(.68 * PI6 * u);
        const wave2 = heave + (front - rear) * (.28 - v) * sin7(twist);
        const thickness = sin7(PI6 * v) ** .8 * (19 * (1 - u) ** 1.3 + 4 * sin7(PI6 * u));
        return [ s * (11 + reach), z * .37 + wave2 + (under ? -thickness * .56 : thickness), z ];
      }
      for (const s of [ -1, 1 ]) {
        if (desktop) {
          edge(p2, u => wing(u, 0, s));
          edge(p2, u => wing(u, 1, s));
          mark(p2, k => wing(.13 + .72 * k, .16 + .14 * sin7(PI6 * k), s));
          mark(p2, k => wing(.08 + .58 * k, .59 - .18 * k, s), .51);
          p2.dot([ s * 19, 23, 59 ], frost2, 1, 2.6);
        } else {
          mesh(p2, (u, v) => wing(u, v, s), 22, 13, pearl2, .55);
          for (let i = 0; i <= 12; i++) curve(p2, 20, v => wing(i / 12, v, s, 1), blue, .34);
          for (const v of [ 0, 1 ]) curve(p2, 40, u => wing(u, v, s), pearl2, .95, 1.15);
          for (let i = 0; i < 19; i++) {
            const u = .06 + .51 * (.5 + .5 * sin7(i * 13.47));
            const v = .15 + .58 * (.5 + .5 * sin7(i * 3.48 + .5));
            p2.dot(wing(u, v, s), pearl2, .8, 1.2);
          }
          oval2(p2, (x, y, z) => [ s * (19 + 7 * x), 21 + 6 * y, 57 + 10 * z ], blue, 5, 9);
        }
        const lobe2 = (u, v) => [ s * (20 + 13 * u + (5.5 + 2.5 * u) * cos7(tau4 * v) + 2 * u * u * sin7(.72 * t)), 19 + 14 * u * u + (4 + 2 * u) * sin7(tau4 * v) + 3 * u * u * sin7(.72 * t - .5), 52 + 43 * u - 3 * u * u * cos7(tau4 * v) ];
        if (desktop) envelope(p2, lobe2, q => project(tilt(q))); else mesh(p2, lobe2, 8, 8, frost2, .65);
      }
      if (desktop) {
        edge(p2, k => [ (k - .5) * 31, 24, 67 + 4 * sin7(PI6 * k) ]);
        for (const side2 of [ -1, 1 ]) edge(p2, k => [ side2 * (11 - 9 * k), -32 + 9 * k, -88 + 23 * k ]);
      } else oval2(p2, (x, y, z) => [ 24 * x, 16 * y + 28 * z, 74 * z ], frost2, 12, 17);
      for (const s of desktop ? [ 0 ] : [ -1, 1 ]) curve(p2, 60, u => [ s * 2.2 * (1 - u) + 10 * u * u * sin7(phase - u * 4), -23 - 14 * u + 10 * u * u * sin7(phase - u * 4.5), -65 - 124 * u ], pearl2, desktop ? .95 : .76, desktop ? 1.2 : .8);
    }
  }, {
    id: "sea-turtle",
    name: "Sea turtle",
    tint: jade,
    draw: function turtle2(p2, t, {detail: detail, project: project = desktopProject, view: view = [ .34, .3, .89 ]} = {}) {
      const desktop = detail === "desktop";
      const roll = ([x, y, z]) => [ x, y * .88 - z * .47, z * .88 + y * .47 ];
      function shell2(u, v) {
        const a = tau4 * v, r = u;
        return roll([ 99 * r * cos7(a), 8 + 47 * sqrt(Math.max(0, 1 - r * r)), 73 * r * sin7(a) * (1 - .12 * r * cos7(a)) ]);
      }
      if (!desktop) {
        for (let i = 1; i <= 19; i++) curve(p2, 64, v => shell2(i / 19, v), i > 16 ? gold : jade, i > 16 ? .8 : .3);
        for (let i = 0; i < 44; i++) curve(p2, 20, u => shell2(u, i / 44), jade, .33);
      }
      function plate2(x, z) {
        const u = sqrt(x * x + z * z), v = Math.atan2(z, x) / tau4;
        return shell2(u, v);
      }
      let limbs = p2;
      if (desktop) {
        const hull2 = envelope(p2, (u, v) => {
          const x = cos7(PI6 * u), r = sin7(PI6 * u), a = tau4 * v;
          const h = sin7(a);
          return roll([ 99 * x, 8 + (h > 0 ? 47 : 8) * r * h, 73 * r * cos7(a) * (1 - .12 * x) ]);
        }, project);
        limbs = outsideHull(p2, project, hull2);
      }
      const vertices = desktop ? [ -.9, -.35, .25, .86 ] : [ -.94, -.58, -.21, .18, .55, .92 ];
      for (const s of [ -1, 1 ]) {
        let paddle2 = function(u, v, back) {
          const phase = cycle(t - .12 * u, 3.9);
          const shoulder = .9 + .1 * cos7(t * .4 + s * .17);
          const power = ease(phase / .31), sweep2 = ease((phase - .18) / .25);
          const recovery = ease((phase - .42) / .37), glide = ease((phase - .77) / .1);
          const elevation = (.55 - 1.34 * power + 1.12 * recovery + .22 * glide) * shoulder;
          const swept = -.28 + .96 * sweep2 - .96 * recovery;
          const feather = -.82 + .37 * power + 1.13 * recovery - 1.5 * glide;
          const chord2 = cos7(tau4 * v) * sin7(PI6 * (.07 + .93 * u)) ** .66 * (back ? 14 : 22);
          const thick = 3 * sin7(PI6 * u) * sin7(tau4 * v);
          if (back) {
            const rudder = .18 * sin7(.54 * t + s * .8) + .09 * sin7(.91 * t);
            return roll([ 60 + 51 * u + chord2, -5 + u * (-8 + 27 * rudder) + thick, s * (40 + 45 * u - 15 * u * rudder) ]);
          }
          const bend = .15 * u * sin7(tau4 * phase - .4);
          const radius = 113 * u * cos7(elevation + bend);
          return roll([ -53 + radius * sin7(swept) + 13 * u * u + chord2 * cos7(feather), -5 + 113 * u * sin7(elevation + bend) + chord2 * sin7(feather) + thick, s * (42 + radius * cos7(swept)) ]);
        };
        for (let i = 0; i < vertices.length - 1; i++) {
          const a = vertices[i], b = vertices[i + 1], m = (a + b) / 2;
          const h = .32 * sqrt(1 - m * m), flank = .87 * sqrt(1 - m * m);
          const corners = desktop ? [ [ a, s * h * .54 ], [ m - .04, s * h ], [ m + .05, s * h ], [ b, s * h * .54 ] ] : [ [ a, 0 ], [ a + .05, s * h * .6 ], [ m, s * h ], [ b - .05, s * h * .6 ], [ b, 0 ] ];
          if (desktop && s === 1) mark(p2, k => plate2(a, h * .54 * (2 * k - 1)), .75);
          for (let j = 1; j < corners.length; j++) {
            const [x, z] = corners[j - 1], [xx, zz] = corners[j];
            curve(p2, 8, k => plate2(x + (xx - x) * k, z + (zz - z) * k), gold, desktop ? .63 : .97, desktop ? .8 : 1.5);
          }
          curve(p2, 10, k => plate2(m + .08 * k, s * (h + (flank - h) * k)), gold, desktop ? .57 : .92, desktop ? .73 : 1.3);
        }
        for (const back of [ false, true ]) if (desktop) {
          for (const v of [ 0, .5 ]) edge(limbs, k => paddle2(k, v, back));
          if (!back) mark(limbs, k => paddle2(.32 + .51 * k, .22, false), .52);
        } else mesh(p2, (u, v) => paddle2(u, v, back), 14, 10, jade, .57);
      }
      if (desktop) {
        const head = (u, v) => {
          const r = profile([ .55, .56, .67, .98, 1, .86, 0 ], u);
          return roll([ -82 - 72 * u, 4 + 16 * r * cos7(tau4 * v), 18 * r * sin7(tau4 * v) ]);
        };
        envelope(limbs, head, project);
        mark(p2, k => roll([ 89 + 15 * k, -3, 5 * sin7(PI6 * k) ]), .75);
      } else {
        oval2(p2, (x, y, z) => roll([ -94 + 30 * x, -1 + 13 * y, 16 * z ]), jade, 7, 10);
        oval2(p2, (x, y, z) => roll([ -125 + 29 * x, 4 + 17 * y, 19 * z * (1 + .16 * x) ]), jade, 11, 14);
      }
      for (const s of [ -1, 1 ]) {
        if (desktop && s * (.88 * view[2] - .47 * view[1]) < 0) continue;
        p2.dot(roll([ -137, 11, s * 15 ]), gold, 1, 2.7);
        curve(p2, 14, u => roll([ -151 + 20 * u, -u, s * (6 + 12 * u) ]), pearl2, .88, 1);
      }
      if (!desktop) oval2(p2, (x, y, z) => roll([ 68 + 38 * x, -4 + 7 * y, 9 * z ]), jade, 8, 8);
      if (!desktop) curve(p2, 64, v => shell2(1, v), gold, .95, 1.5);
    },
    floor: -142
  }, {
    id: "lions-mane-jellyfish",
    name: "Lion’s mane jellyfish",
    tint: amber,
    draw: function jellyfish(p2, t, {detail: detail, project: project = desktopProject, view: view = [ .34, .3, .89 ]} = {}) {
      const desktop = detail === "desktop";
      const contraction = time => {
        const u = cycle(time, 3.2);
        return u < .32 ? ease(u / .32) : 1 - ease((u - .32) / .68);
      };
      const pulse = contraction(t), lift = 3 * pulse;
      function bell4(u, v) {
        const a = tau4 * v, b = u * PI6 * .54;
        const r = (96 - 24 * contraction(t - .15 * u) * u ** 1.7) * sin7(b) * (1 + .044 * cos7(16 * a) * u ** 3);
        return [ r * cos7(a), 65 + lift + (67 + 5 * pulse) * cos7(b) + u ** 4 * ((desktop ? 3 : 6) * cos7(16 * a) - 17 * pulse), r * sin7(a) ];
      }
      if (desktop) {
        envelope(p2, bell4, project, false);
        const yaw2 = Math.atan2(view[2], view[0]) / tau4;
        edge(p2, v => bell4(1, yaw2 - .25 + .5 * v));
        mark(p2, v => bell4(1, yaw2 + .25 + .5 * v), .41);
        for (const v of [ -.12, .09 ]) mark(p2, k => bell4(.07 + .92 * k, yaw2 + v), .72);
      } else {
        for (let i = 1; i <= 23; i++) curve(p2, 96, v => bell4(i / 23, v), i > 18 ? rose : amber, i > 18 ? .76 : .44);
        for (let i = 0; i < 64; i++) curve(p2, 24, u => bell4(u, i / 64), i % 4 === 0 ? pearl2 : rose, i % 4 === 0 ? .81 : .38);
      }
      for (let i = 0; i < 78; i += desktop ? 8 : 1) {
        const a = tau4 * i / 78, group = Math.floor(i / 10), seed2 = sin7(i * 81.72);
        const stem3 = bell4(desktop ? 1 : .91, i / 78), length = 136 + 40 * seed2 + 20 * cos7(group * 4.2);
        curve(p2, 41, u => {
          const delayed = contraction(t - .137 - 1.8 * u);
          const root2 = contraction(t - .137);
          const r = 1 - .34 * u + .075 * sin7(8 * u - 1.05 * t + i * .13) * u;
          const drag = (root2 - delayed) * 17;
          return [ (stem3[0] + drag * cos7(a)) * r + u * (14 * sin7(7 * u - 1.28 * t + group) + 16 * u), stem3[1] - length * u + 15 * (pulse - delayed) * u, (stem3[2] + drag * sin7(a)) * r + 13 * u * sin7(8 * u - .95 * t + group * .8) ];
        }, i % 4 === 0 ? rose : amber, desktop ? .83 : .35 + .2 * abs(seed2), desktop ? 1 : .6);
      }
      for (let i = 0; i < 8; i += desktop ? 3 : 1) {
        let ribbon3 = function(u, v) {
          const b = a + 1.1 * sin7(7 * u - t + i * .3), r = 17 + 13 * sin7(3 * u + i) ** 2;
          const w = (2 * v - 1) * (3 + 8 * sin7(PI6 * u) ** .7) * (1 + .45 * sin7(u * 44 + i - t));
          return [ (r + w) * cos7(b) + 18 * u * sin7(5 * u - t), 72 + lift - (133 + 17 * sin7(i * 9)) * u, (r + w) * sin7(b) ];
        };
        const a = tau4 * i / 8;
        if (desktop) mark(p2, k => ribbon3(k, .48), .73); else mesh(p2, ribbon3, 21, 3, rose, .55);
      }
    },
    floor: -166
  }, {
    id: "humpback-whale",
    name: "Humpback whale",
    tint: blue,
    draw: function whale(p2, t, {detail: detail, project: project = desktopProject, view: view = [ .34, .3, .89 ]} = {}) {
      const desktop = detail === "desktop";
      const widths = [ 1, 22, 31, 35, 36, 33, 26, 17, 9, 5, 2 ];
      const heights = [ 1, 16, 27, 36, 41, 36, 29, 20, 11, 6, 2 ];
      const centers = [ 4, 4, 4, 3, 3, 4, 7, 8, 7, 6, 7 ];
      const phase = t * tau4 / 4.8, bout = cycle(t, 4.8 * 4);
      const drive = 1 - .94 * ease((bout - .57) / .15) + .94 * ease((bout - .87) / .13);
      const spine = [ [ -177, 0, 0 ] ];
      for (let i = 1; i <= 64; i++) {
        const u = (i - .5) / 64, flex = Math.max(0, (u - .32) / .68);
        const angle2 = drive * ((.025 + .83 * flex ** 1.5) * sin7(phase - 1.95 * flex) - .03 * sin7(phase));
        const [x, y] = spine[i - 1];
        spine.push([ x + 324 * cos7(angle2) / 64, y + 324 * sin7(angle2) / 64, angle2 ]);
      }
      function backbone(u) {
        const at = 64 * u, i = Math.min(63, Math.floor(at)), k = at - i;
        return spine[i].map((value, index) => value * (1 - k) + spine[i + 1][index] * k);
      }
      const hullProfile = desktop ? smoothProfile : profile;
      function trunk(u, v) {
        const a = tau4 * v;
        const [x, y, angle2] = backbone(u), h = hullProfile(heights, u) * sin7(a);
        return [ x - h * sin7(angle2), profile(centers, u) + y + h * cos7(angle2), hullProfile(widths, u) * cos7(a) ];
      }
      let outside = p2;
      if (desktop) outside = outsideHull(p2, project, envelope(p2, trunk, project)); else mesh(p2, trunk, 37, 25, frost2, .47);
      for (const s of [ -1, 1 ]) {
        let fin2 = function(u, v) {
          const c = cos7(tau4 * v), z = sin7(tau4 * v), breadth = sin7(PI6 * u) ** .65 * (16 + 2 * cos7(9 * PI6 * u));
          return [ -59 + 62 * u + 11 * u * u + breadth * c, -5 - 44 * u + 7 * u * sin7(.73 * t - .6 * u) + 4 * z * sin7(PI6 * u), s * (26 + 89 * u + 5 * sin7(PI6 * u) * c) ];
        }, fluke = function(u, v) {
          const chord2 = sin7(PI6 * (.16 + .84 * u)) ** .74;
          const [x, y] = spine[64], pitch2 = drive * (.47 * sin7(phase - 2.4) - .43 * cos7(phase - 2.05));
          const offset4 = 22 * u + chord2 * (39 * v - 18) + 8 * sin7(PI6 * u);
          return [ x + offset4 * cos7(pitch2), 7 + y + offset4 * sin7(pitch2) + u * u * (4 + 8 * drive * sin7(phase - 2.7)), s * 66 * u ];
        };
        const near2 = !desktop || s * view[2] >= 0;
        if (near2) {
          for (let i = 0; i < 11; i += desktop ? 4 : 1) curve(p2, 23, k => {
            const u = .025 + (.32 + .15 * i / 10) * k;
            return trunk(u, (s === 1 ? 0 : .5) - s * (.035 + .19 * i / 10) * sin7(PI6 * (.08 + .82 * k)));
          }, pearl2, desktop ? .55 : .83, .9);
          curve(p2, 22, k => trunk(.018 + .25 * k, (s === 1 ? 0 : .5) + s * (.012 + .022 * sin7(PI6 * k))), pearl2, .99, 1.35);
          p2.dot(trunk(.255, s === 1 ? .021 : .479), pearl2, 1, 2);
          for (let i = 0; i < 8; i += desktop ? 3 : 1) p2.dot(trunk(.032 + .021 * i, (s === 1 ? .12 : .38) + s * .025 * cos7(i)), pearl2, .95, 1.45);
        }
        if (desktop) {
          for (const v of [ 0, .5 ]) edge(near2 ? p2 : outside, u => fin2(u, v));
          if (near2) mark(p2, k => fin2(.19 + .65 * k, .24), .52);
        } else mesh(p2, fin2, 19, 12, pearl2, .66);
        if (desktop) for (const v of [ 0, 1 ]) edge(outside, u => fluke(u, v)); else mesh(p2, fluke, 13, 8, blue, .78);
      }
      const dorsal = (u, v) => [ 12 + 41 * u + 13 * v * sin7(PI6 * u), 36 - 7 * u + backbone(.58)[1] + 21 * v * sin7(PI6 * u) ** 2, 0 ];
      if (desktop) edge(outside, u => dorsal(u, 1)); else mesh(p2, dorsal, 10, 4, frost2, .72);
    }
  } ];
  var {sin: sin8, cos: cos8, PI: PI7} = Math;
  var turn2 = 2 * PI7;
  var golden3 = PI7 * (3 - Math.sqrt(5));
  var lerp2 = (a, b, t) => a + (b - a) * t;
  var mix5 = (a, b, t) => a.map((value, i) => lerp2(value, b[i], t));
  var add = ([x, y, z], [dx, dy, dz]) => [ x + dx, y + dy, z + dz ];
  var polar2 = (point, angle2, radius, rise2 = 0) => add(point, [ cos8(angle2) * radius, rise2, sin8(angle2) * radius ]);
  function trace2(p2, count, shape, color, alpha, width) {
    p2.line(Array.from({
      length: count + 1
    }, (_, i) => shape(i / count)), color, alpha, width);
  }
  function ribbon(p2, section2, color, edge2, rows = 16, veins = 5) {
    if (p2.detail === "desktop") {
      for (const side2 of [ -1, 1 ]) trace2(p2, 23, u => section2(u, side2), edge2, .91, 1.22);
      trace2(p2, 22, u => section2(u, 0), color, .51, .82);
      if (veins >= 7) for (const side2 of [ -.51, .48 ]) trace2(p2, 20, u => section2(u, side2), color, .31, .76);
      if (rows >= 11) {
        const count = veins >= 7 ? 6 : 3;
        for (let i = 1; i <= count; i++) trace2(p2, 7, v => section2(i / (count + 1), 2 * v - 1), color, .24, .67);
      }
      return;
    }
    for (let i = 0; i <= veins; i++) {
      const rim = i === 0 || i === veins;
      trace2(p2, 23, u => section2(u, 2 * i / veins - 1), rim ? edge2 : color, rim ? .93 : .51, rim ? 1 : .78);
    }
    for (let i = 1; i < rows; i++) {
      const u = i / rows;
      trace2(p2, veins + 3, v => section2(u, 2 * v - 1), color, .54, .75);
    }
  }
  function cross([x, y, z], [a, b, c]) {
    return [ y * c - z * b, z * a - x * c, x * b - y * a ];
  }
  function unit(vector) {
    const length = Math.hypot(...vector) || 1;
    return vector.map(value => value / length);
  }
  function tube(p2, axis2, radius, color, rows, rails = 8, alpha = .66) {
    const sections = Array.from({
      length: rows + 1
    }, (_, i) => {
      const u = i / rows;
      const point = axis2(u);
      const before = axis2(Math.max(0, u - .012));
      const after = axis2(Math.min(1, u + .012));
      const tangent2 = unit(after.map((value, j) => value - before[j]));
      return {
        point: point,
        tangent: tangent2,
        r: radius(u)
      };
    });
    if (p2.detail === "desktop") {
      const bands2 = sections.map(({point: point, tangent: tangent2, r: r}) => {
        const normal = unit(cross(tangent2, p2.view ?? [ 0, 0, 1 ]));
        return [ -1, 1 ].map(sign => point.map((value, j) => value + sign * normal[j] * r));
      });
      for (const j of [ 0, 1 ]) p2.line(bands2.map(pair => pair[j]), color, alpha, .91);
      if (radius(.5) > 5) trace2(p2, rows, axis2, color, alpha * .45, .75);
      return;
    }
    const mesh3 = sections.map(({point: point, tangent: tangent2, r: r}) => {
      const around2 = unit(cross(tangent2, Math.abs(tangent2[2]) < .88 ? [ 0, 0, 1 ] : [ 0, 1, 0 ]));
      const other = cross(tangent2, around2);
      return Array.from({
        length: rails
      }, (_, j) => {
        const angle2 = j * turn2 / rails;
        return point.map((value, k) => value + r * (around2[k] * cos8(angle2) + other[k] * sin8(angle2)));
      });
    });
    for (const ring2 of mesh3) p2.line([ ...ring2, ring2[0] ], color, alpha * .76, .73);
    for (let j = 0; j < rails; j++) p2.line(mesh3.map(ring2 => ring2[j]), color, alpha, .83);
  }
  function bead(p2, center, rx, ry, rz, color, detail = 4) {
    const surface = (azimuth, latitude) => add(center, [ rx * cos8(azimuth) * cos8(latitude), ry * sin8(latitude), rz * sin8(azimuth) * cos8(latitude) ]);
    if (p2.detail === "desktop") {
      trace2(p2, 16, u => surface(0, u * turn2), color, .78, 1.17);
      trace2(p2, 13, u => surface(u * turn2, 0), color, .38, .72);
      return;
    }
    for (let j = 1; j < detail; j++) trace2(p2, 12, u => surface(u * turn2, (j / detail - .5) * PI7), color, .75, .78);
    for (let j = 0; j < detail; j++) trace2(p2, 12, u => surface(j * PI7 / detail, u * turn2), color, .76, .74);
  }
  function holdfast2(p2, point, radius, color) {
    const roots2 = p2.detail === "desktop" ? 8 : 15;
    for (let i = 0; i < roots2; i++) trace2(p2, 13, u => polar2(point, i * golden3 + u * .53, radius * u * (.7 + .3 * sin8(i * 4.1)), -11 * u + 6 * sin8(PI7 * u)), color, .8, i % 3 === 0 ? 1.35 : .9);
  }
  var base = -125;
  var plants = [ {
    id: "giant-kelp",
    name: "Giant kelp",
    tint: "#e7b654",
    stageHeight: 365,
    draw: function kelp(p2, t) {
      const gold2 = "#e7b654";
      const rim = "#ffe49a";
      const stem3 = "#f0ce79";
      const root2 = [ 0, base + 11, 0 ];
      const desktop = p2.detail === "desktop";
      holdfast2(p2, root2, 44, gold2);
      for (let i = 0; i < (desktop ? 3 : 4); i++) {
        const angle2 = .25 + i * golden3;
        const length = [ 267, 245, 217, 259 ][i];
        const stalk2 = u => polar2(add(root2, [ 26 * u * u * sin8(.94 * t - 3.2 * u + i * .56), 0, 20 * u * u * cos8(.71 * t - 4 * u + i * .7) ]), angle2, (27 + 16 * i) * u ** 1.35, length * u);
        tube(p2, stalk2, u => lerp2(3.7, .85, u), stem3, 24, 6, .83);
        for (let j = 0; j < (desktop ? 5 : 8); j++) {
          const v = .2 + (desktop ? .17 : .102) * j;
          const point = stalk2(v);
          const heading = angle2 + (j % 2 ? 2.6 : .2) + .32 * cos8(j * 2 + i);
          const reach = 59 + 28 * sin8(PI7 * v) + 11 * cos8(i + j * 2.3);
          bead(p2, polar2(point, heading, 6, 4), 4.4, 5.6, 4.4, rim, 4);
          ribbon(p2, (u, w) => {
            const width = 13.5 * sin8(PI7 * u) ** .69 * (1 + .23 * sin8(17 * u));
            const wave2 = sin8(9 * u - 1.23 * t + i + j * .4) * u;
            const rise2 = reach * (.52 * u - .35 * u ** 2) + 13 * wave2;
            const spine = polar2(point, heading + .41 * u * sin8(i + t * .73), reach * u, rise2);
            return polar2(spine, heading + PI7 / 2, w * width, 5 * w * sin8(8 * u - t) * u);
          }, gold2, rim, 17, 4);
        }
      }
    }
  }, {
    id: "eelgrass",
    name: "Eelgrass",
    tint: "#78c581",
    draw: function eelgrass(p2, t) {
      const green = "#78c581";
      const rim = "#c4f5a0";
      trace2(p2, 57, u => [ -140 + 280 * u, base + 4 + 4 * sin8(15 * u), 26 * sin8(10 * u) ], green, .83, 1.4);
      for (let i = 0; i < (p2.detail === "desktop" ? 19 : 31); i++) {
        const x = (i % 9 - 4) * 29 + 12 * sin8(i * 2);
        const z = 53 * sin8(i * golden3);
        const length = 72 + 159 * (1 - Math.abs(x) / 171) * (.6 + .4 * sin8(i * 2.41) ** 2);
        const a = i * golden3;
        const root2 = [ x, base + 4, z ];
        trace2(p2, 10, u => polar2(root2, a + 1, u * 12, -4 * sin8(PI7 * u)), green, .6, .8);
        ribbon(p2, (u, w) => {
          const sweep2 = 44 * u ** 1.75 + 25 * u ** 2 * sin8(1.04 * t - 4.2 * u + z / 80);
          const spine = polar2(root2, a, sweep2, length * (u - .15 * u ** 2));
          return polar2(spine, a + PI7 / 2 + .6 * u, w * (1.8 + 4.7 * sin8(PI7 * u)) * (1 - u ** 8), w * 2.2 * sin8(3 * u));
        }, green, rim, 8, 2);
      }
    }
  }, {
    id: "paddle-grass",
    name: "Paddle grass",
    tint: "#68c995",
    draw: function paddleGrass(p2, t) {
      const aqua = "#68c995";
      const rim = "#baf2be";
      const runner = u => [ -146 + 292 * u, base + 6 + 5 * sin8(PI7 * u), 30 * sin8(10 * u) ];
      tube(p2, runner, () => 2.4, aqua, 35, 6);
      const shoots = p2.detail === "desktop" ? 8 : 11;
      for (let i = 0; i < shoots; i++) {
        const shoot = runner(i / (shoots - 1));
        holdfast2(p2, shoot, 12, aqua);
        for (const side2 of [ -1, 1 ]) {
          const a = i * 1.58 + side2 * .92 + .12 * sin8(t + i);
          const rise2 = 26 + 54 * sin8(i + side2 * .93) ** 2;
          const stem3 = u => polar2(shoot, a, 24 * u * u, rise2 * u);
          trace2(p2, 15, stem3, rim, .9, 1);
          const tip = stem3(1);
          const reach = 39 + 19 * cos8(i + side2) ** 2;
          ribbon(p2, (u, w) => {
            const edgeWave = 1 + .076 * sin8(80 * u);
            const width = (11 + 5 * cos8(i * .9)) * sin8(PI7 * u) ** .55 * edgeWave;
            const spine = polar2(tip, a, reach * u, 22 * u - 22 * u * u + 5 * u * sin8(t + i));
            return polar2(spine, a + PI7 / 2, w * width, width * (.48 * w + .36 * w * w));
          }, aqua, rim, 14, 4);
        }
      }
    }
  }, {
    id: "sea-lettuce",
    name: "Sea lettuce",
    tint: "#71d85f",
    draw: function seaLettuce(p2, t) {
      const green = "#71d85f";
      const rim = "#cbfc99";
      holdfast2(p2, [ 0, base + 6, 0 ], 28, green);
      for (let i = 0; i < (p2.detail === "desktop" ? 6 : 9); i++) {
        const a = i * golden3;
        const root2 = polar2([ 0, base + 5, 0 ], a, i * 2.9);
        const height = 107 + 79 * sin8(i * 2.1 + .7) ** 2;
        const broad = 22 + 17 * sin8(i * 2.7) ** 2;
        ribbon(p2, (u, w) => {
          const flare = 52 * u ** 1.35 + 16 * u * sin8(2.7 * u + i - .77 * t);
          const width = broad * sin8(PI7 * u ** 1.35) ** .57 * (1 + .17 * sin8(39 * u + i));
          const fold = (7 * sin8(9 * w + 13 * u + i - t) + 4 * cos8(18 * w - 10 * u)) * u;
          return polar2(polar2(root2, a, flare, height * u + fold), a + PI7 / 2, width * w, 12 * u * w);
        }, green, rim, 29, 8);
      }
    }
  }, {
    id: "sea-grapes",
    name: "Sea grapes",
    tint: "#93ce68",
    draw: function seaGrapes(p2, t) {
      const leaf2 = "#93ce68";
      const light = "#dcf69d";
      const runner = u => [ -132 + 264 * u, base + 7, 20 * sin8(13 * u) ];
      tube(p2, runner, () => 2.9, leaf2, 30, 6);
      const shoots = p2.detail === "desktop" ? 6 : 9;
      for (let i = 0; i < shoots; i++) {
        const root2 = runner(i / (shoots - 1));
        const a = i * golden3;
        const h = 101 + 74 * sin8(i * 1.87 + .38) ** 2;
        const axis2 = u => polar2(root2, a + .46 * sin8(t - u * 4.4), (28 + 11 * sin8(t + i)) * u * u, h * u);
        tube(p2, axis2, u => 2.4 - 1.4 * u, leaf2, 18, 6);
        const grapes = p2.detail === "desktop" ? 8 : 11;
        for (let j = 0; j < grapes; j++) {
          const v = .22 + .69 * j / (grapes - 1);
          const point = axis2(v);
          for (const side2 of [ 0, 1 ]) {
            const angle2 = j * golden3 + side2 * PI7 + .32 * sin8(t + j + i);
            const stalk2 = lerp2(15.5, 8, v) + 3 * sin8(j * 3.38 + i);
            const center = polar2(point, angle2, stalk2, 5 + 3 * cos8(j));
            p2.line([ point, polar2(point, angle2, stalk2 * .7, 3), center ], leaf2, .75, .8);
            const r = 6.3 + 1.9 * cos8(i + 1.4 * j + side2);
            bead(p2, center, r, r * 1.08, r, j % 3 ? leaf2 : light, 3);
          }
        }
      }
    }
  }, {
    id: "mermaids-wineglass",
    name: "Mermaid’s wineglass",
    tint: "#81d9bc",
    draw: function wineglass(p2, t) {
      const green = "#81d9bc";
      const rim = "#d2fff0";
      const desktop = p2.detail === "desktop";
      for (let i = 0; i < (desktop ? 7 : 11); i++) {
        const radius = 22 + 90 * Math.sqrt(i / 11);
        const root2 = polar2([ 0, base + 5, 0 ], i * golden3, radius);
        const h = 70 + (1 - i / 12) * 113 + 31 * sin8(i * 2.71) ** 2;
        const axis2 = u => add(root2, [ 18 * u ** 2 * sin8(t * .9 + i), h * u, 12 * u * u * cos8(t * .8 + i) ]);
        tube(p2, axis2, u => lerp2(2.2, 1.15, u), green, 14, 6, .83);
        const top = axis2(1);
        const width = 19 + 22 * (1 - i / 13);
        const cap = (u, a) => polar2(top, a, width * u * (1 + .025 * cos8(a * 22)), 11 * u ** 1.6 + 3 * u * cos8(a + .3 + t));
        const rings2 = desktop ? 3 : 8;
        for (let ring2 = 1; ring2 <= rings2; ring2++) {
          const edge2 = ring2 === rings2;
          trace2(p2, 66, v => cap(ring2 / rings2, v * turn2), edge2 ? rim : green, edge2 ? .99 : .56, edge2 && desktop ? 1.23 : .85);
        }
        const rays = desktop ? 12 : 33;
        for (let j = 0; j < rays; j++) trace2(p2, 9, u => cap(u, j * turn2 / rays), green, desktop ? .43 : .86, .85);
      }
    }
  }, {
    id: "dead-mans-fingers",
    name: "Dead man’s fingers",
    tint: "#66c398",
    draw: function fingers(p2, t) {
      const green = "#66c398";
      const light = "#a7e3b1";
      for (let i = 0; i < (p2.detail === "desktop" ? 5 : 7); i++) {
        const root2 = polar2([ 0, base + 8, 0 ], i * golden3, 13 + i * 10);
        const grow = (origin4, a, length, thickness, depth, seed2) => {
          const axis2 = u => polar2(origin4, a + .13 * sin8(t + u + seed2), length * u * (.28 + .2 * u), length * u * .9);
          tube(p2, axis2, u => thickness * (1 - .24 * u) * Math.sqrt(Math.max(.007, 1 - u ** 12)), depth === 0 ? light : green, 13, 10, .8);
          if (depth === 0) return;
          grow(axis2(.82), a + 1.54, length * .77, thickness * .77, depth - 1, seed2 + 1.6);
          grow(axis2(.89), a - 1.29, length * .72, thickness * .81, depth - 1, seed2 + 2.1);
        };
        grow(root2, i * golden3, 67 + 48 * sin8(i * 2) ** 2, 12 + 3 * sin8(i), 2, i);
      }
    }
  }, {
    id: "irish-moss",
    name: "Irish moss",
    tint: "#cf719e",
    draw: function irishMoss(p2, t) {
      const purple = "#cf719e";
      const rim = "#ffd1dc";
      for (let i = 0; i < (p2.detail === "desktop" ? 4 : 6); i++) {
        const a = i * golden3;
        const root2 = polar2([ 0, base + 5, 0 ], a, i * 10);
        const fork = (start, lean, length, width, depth, phase) => {
          const axis2 = u => polar2(start, a, length * u * sin8(lean), length * u * cos8(lean));
          const bend = sin8(.97 * t + phase) * 3;
          ribbon(p2, (u, w) => add(axis2(u), [ w * width * (.38 + .62 * sin8(PI7 * u) ** .55) + bend * u * u, w * 3.5 * sin8(PI7 * u), w * width * .65 * sin8(a + .3) + 4 * u * sin8(5 * u + phase - t) ]), purple, rim, 8, 3);
          if (!depth) return;
          const end = add(axis2(.88), [ bend * .77, 0, 4 * .88 * sin8(5 * .88 + phase - t) ]);
          fork(end, lean - .37 - .12 * sin8(phase), length * .76, width * .76, depth - 1, phase + .74);
          fork(end, lean + .43 + .1 * cos8(phase), length * .72, width * .78, depth - 1, phase + 1.6);
        };
        fork(root2, .25 + .31 * sin8(i * 2.2), 53 + 19 * sin8(i + .6) ** 2, 7.4, 3, i);
      }
    }
  }, {
    id: "sargassum",
    name: "Sargassum",
    tint: "#cc995b",
    draw: function sargassum(p2, t) {
      const tan = "#cc995b";
      const light = "#efd696";
      holdfast2(p2, [ 0, base + 6, 0 ], 39, tan);
      const desktop = p2.detail === "desktop";
      for (let i = 0; i < (desktop ? 5 : 8); i++) {
        const a = i * golden3;
        const root2 = polar2([ 0, base + 6, 0 ], a, 16);
        const h = 132 + 59 * sin8(i + .4) ** 2;
        const axis2 = u => polar2(root2, a + .5 * u * sin8(t * .79 + 2 * u + i), 63 * u ** 1.24, h * u);
        tube(p2, axis2, u => lerp2(2.8, .85, u), tan, 19, 5);
        for (let j = 0; j < (desktop ? 7 : 11); j++) {
          const v = .2 + (desktop ? .12 : .075) * j;
          const root3 = axis2(v);
          const heading = a + (j % 2 ? .97 : -.91) + .18 * sin8(t + j);
          const length = 29 + 24 * sin8(PI7 * v) + 7 * cos8(i + j);
          const spine = u => polar2(root3, heading + .23 * sin8(t + j) * u, length * u, 34 * u - 15 * u * u);
          ribbon(p2, (u, w) => polar2(spine(u), heading + PI7 / 2, w * 5.3 * sin8(PI7 * u) ** .71 * (1 + .14 * cos8(28 * PI7 * u)), 3 * w * u), tan, light, 9, 2);
          if (j % 3 !== 1) {
            const bladder = polar2(root3, heading + .93, 12, 12);
            p2.line([ root3, bladder ], tan, .8, .8);
            bead(p2, bladder, 4.5, 4.9, 4.4, light, 4);
          }
        }
      }
    }
  } ];
  function substrate(p2, radius, height) {
    const section2 = (u, a) => {
      const ridge2 = 1 + .13 * cos8(3 * a - u) + .055 * sin8(8 * a + 2 * u);
      return [ radius * u * cos8(a) * ridge2, -125 + height * (1 - u ** 1.35) + 4 * u * sin8(5 * a), radius * .73 * u * sin8(a) * ridge2 ];
    };
    if (p2.detail === "desktop") {
      trace2(p2, 51, u => section2(1, u * turn2), "#767f83", .59, .92);
      trace2(p2, 43, u => section2(.79, u * turn2), "#767f83", .35, .72);
      for (const [x, z, r] of [ [ -.46, .16, .12 ], [ .31, .29, .13 ], [ .57, -.1, .12 ] ]) trace2(p2, 18, u => [ radius * (x + r * cos8(u * turn2)), -125 + height * .45 + .22 * height * sin8(u * turn2), radius * (z + .7 * r * sin8(u * turn2)) ], "#767f83", .43, .77);
      return;
    }
    for (let i = 2; i <= 8; i++) trace2(p2, 51, u => section2(i / 8, u * turn2), "#767f83", .45, .8);
    for (let j = 0; j < 30; j++) trace2(p2, 9, u => section2(u, j * turn2 / 30), "#767f83", .33, .7);
  }
  var corals = [ {
    id: "staghorn-coral",
    name: "Staghorn coral",
    tint: "#dd9864",
    draw: function staghorn(p2, t) {
      const amber2 = "#dd9864";
      const tips = "#ffe5ba";
      const desktop = p2.detail === "desktop";
      substrate(p2, 104, 19);
      const limb5 = (base2, direction, rise2, span5, radius, depth, seed2) => {
        const axis2 = u => polar2(base2, direction + .22 * u * sin8(seed2), span5 * (.43 * u + .57 * u ** 2), rise2 * u + 9 * sin8(PI7 * u));
        tube(p2, axis2, u => radius * (1 - .6 * u), amber2, 14, 8, .9);
        const rows = desktop ? 5 : 9;
        const around2 = desktop ? 2 : 5;
        for (let i = 0; i < rows; i++) for (let j = 0; j < around2; j++) {
          const u = .075 + .81 / (rows - 1) * i + .017 * sin8(i * 2.4 + j * 3.8 + seed2);
          const angle2 = (j + .5 * (i % 2)) * turn2 / 5 + .18 * sin8(j * 2.1 + seed2);
          const point = polar2(axis2(u), angle2, radius * (1 - .6 * u) * .98);
          const flare = .45 + .3 * sin8(t * 1.7 + 1.1 * i + seed2);
          if (desktop) p2.dot(point, amber2, .31 + .22 * flare, .84); else trace2(p2, 7, v => polar2(point, v * turn2, 1.33 + flare * .51, 1.2 * sin8(v * turn2)), tips, .57 + .25 * flare, .67);
        }
        if (depth > 0) {
          limb5(axis2(.91), direction + .47, rise2 * .69, span5 * .63 + 17, radius * .66, depth - 1, seed2 + 1.3);
          limb5(axis2(.7), direction - 1.34 - .17 * sin8(seed2), rise2 * .58, span5 * .83 + 17, radius * .62, depth - 1, seed2 + 3.7);
        }
        if (depth === 0) {
          const top = axis2(1);
          tube(p2, u => add(top, [ 0, 5.5 * u, 0 ]), u => radius * .4 * cos8(u * PI7 * .49), tips, 5, 7, .96);
        }
      };
      for (let i = 0; i < (desktop ? 4 : 6); i++) {
        const a = .4 + i * golden3;
        const root2 = polar2([ 0, -109, 0 ], a, 22 + 8 * sin8(i * 2));
        limb5(root2, a, 64 + 25 * sin8(i + .62) ** 2, 21 + 13 * (i % 3), 10.2 - .41 * i, 2, i * 3.41);
      }
    }
  }, {
    id: "sea-fan",
    name: "Sea fan",
    tint: "#aa76cb",
    draw: function seaFan(p2, t) {
      const violet = "#aa76cb";
      const rose2 = "#e8b1ef";
      const desktop = p2.detail === "desktop";
      const count = desktop ? 24 : 49;
      const meshRows = desktop ? 13 : 25;
      substrate(p2, 53, 14);
      const point = (u, lane2) => {
        const skew = 2 * lane2 - 1;
        const a = 1.35 * skew;
        const notch = 1 + .039 * cos8(29 * lane2) + .032 * sin8(53 * lane2) + .017 * cos8(105 * lane2);
        const breadth = 170 * notch * sin8(a);
        const rise2 = 218 * notch * (1 - .65 * Math.abs(skew) ** 2.2);
        return [ u ** 1.17 * breadth + 7 * u * sin8(9 * u + 11 * lane2) * (.15 + .85 * Math.abs(skew)), -112 + rise2 * u + 14 * u ** 1.8 * sin8(a + .2), u * (13 * sin8(a * 3 - 6 * u) + 6 * cos8(1.8 * u + 8 * lane2)) + 20 * u ** 2 * sin8(.98 * t - u * 4 + 2 * a) ];
      };
      for (let i = 0; i <= count; i++) {
        const lane2 = i / count;
        const major = i % (desktop ? 4 : 8) === 0;
        const start = major ? 0 : .15 + .2 * sin8(i * 2.4) ** 2;
        trace2(p2, 36, u => point(lerp2(start, 1, u), lane2), major ? rose2 : violet, major ? .91 : .71, major ? 1.45 : .73);
      }
      for (let lane2 = 0; lane2 < count; lane2++) for (let i = 0; i < meshRows; i++) {
        const u = lerp2(desktop ? .49 : .32, .99, i / meshRows) + .009 * sin8(lane2 * 2.9 + i * 1.8);
        const a = point(u, lane2 / count);
        const b = point(u + .016 * sin8(3.6 * i + lane2 * 5) + .007 * cos8(i * 3.5), (lane2 + 1) / count);
        const strength = desktop ? .32 + .11 * sin8(i + lane2 * 2.31) : i % 4 ? .66 : .71;
        p2.line([ a, add(mix5(a, b, .46), [ .5, 1.8 * sin8(lane2 + i), 1.3 ]), b ], i % 4 ? violet : rose2, strength, .72);
        if ((i + lane2) % 11 === 0) p2.dot(a, "#f5c8f7", .72, .9);
      }
    }
  } ];
  var tau5 = 2 * Math.PI;
  var swims = {
    koi: {
      duration: 15,
      period: 1 / .9,
      drive: .1,
      peak: .23,
      axis: "-x",
      glide: {
        period: 4.7,
        drive: .29,
        peak: .23
      }
    },
    "great-white-shark": {
      duration: 12,
      period: 1 / .42,
      drive: .08,
      peak: .21,
      axis: "-x"
    },
    "hammerhead-shark": {
      duration: 13,
      period: 1 / .83,
      drive: .11,
      peak: .22,
      axis: "-x"
    },
    "whale-shark": {
      duration: 20,
      period: 1 / .24,
      drive: .09,
      peak: .24,
      axis: "-x"
    },
    "giant-squid": {
      duration: 17,
      period: 2.15,
      drive: .79,
      peak: .24,
      axis: "+x",
      wake: "jet"
    },
    octopus: {
      duration: 23,
      period: 3.25,
      drive: .83,
      peak: .26,
      axis: "+x",
      wake: "jet"
    },
    cuttlefish: {
      duration: 20,
      period: 1.2,
      drive: .04,
      peak: .27,
      axis: "+x",
      wake: "fin"
    },
    "chambered-nautilus": {
      duration: 26,
      period: 2.85,
      drive: .66,
      peak: .29,
      axis: "+x",
      wake: "jet"
    },
    "manta-ray": {
      duration: 17,
      period: 4.35 / 2,
      drive: .19,
      peak: .5,
      axis: "+z",
      wake: "fin"
    },
    "lions-mane-jellyfish": {
      duration: 31,
      period: 3.2,
      drive: .54,
      peak: .25,
      axis: "+y",
      wake: "bell"
    },
    "humpback-whale": {
      duration: 17,
      period: 4.8 / 2,
      drive: .19,
      peak: .5,
      axis: "-x",
      wake: "fin",
      glide: {
        period: 19.2,
        drive: .18,
        peak: .31
      }
    }
  };
  function swimProfile(id) {
    return swims[id];
  }
  function displacement(swim, time) {
    const a = tau5 * (time / swim.period - swim.peak);
    const stroke = swim.drive * swim.period / tau5 * (.67 * Math.sin(a) + .11 * Math.sin(2 * a) + .037 * Math.sin(3 * a));
    if (!swim.glide) return stroke;
    const {period: period, drive: drive, peak: peak2} = swim.glide;
    return stroke + drive * period / tau5 * Math.sin(tau5 * (time / period - peak2));
  }
  function cruisePhase(elapsed, duration, swim) {
    if (swim.axis === "+y") return elapsed;
    return elapsed + (displacement(swim, elapsed * duration) - displacement(swim, 0)) / duration;
  }
  function swimCircuit(A, B, progress, swim) {
    const dx = B[0] - A[0];
    const dy = B[1] - A[1];
    const span5 = Math.hypot(dx, dy);
    const radius = Math.min(79, span5 * .26);
    const angle2 = tau5 * progress;
    const jelly2 = swim.axis === "+y";
    const crossing = (jelly2 ? .32 : .4) * Math.sin(angle2);
    const depth = Math.cos(angle2);
    const pulseLift = jelly2 ? 19 * (displacement(swim, progress * swim.duration) - displacement(swim, 0)) : 0;
    return [ (A[0] + B[0]) / 2 + Math.max(Math.abs(dx), radius * 1.8) * crossing, (A[1] + B[1]) / 2 + .36 * dy * (dx / (span5 || 1)) * crossing - radius * (1.64 + .32 * depth) - pulseLift, radius * .79 * depth ];
  }
  function unit2(vector) {
    const size = Math.hypot(...vector) || 1;
    return vector.map(value => value / size);
  }
  function swimPose(at, progress, axis2, bank = 0) {
    const previous = at(progress - .002);
    const next = at(progress + .002);
    const [x, down, z] = unit2(next.map((value, i) => value - previous[i]));
    const forward = [ x, -down, z ];
    const turn6 = Math.sin(tau5 * progress);
    const roll = bank + .2 * turn6;
    const horizontal = unit2([ -z, 0, x ]);
    const up2 = [ horizontal[1] * forward[2] - horizontal[2] * forward[1], horizontal[2] * forward[0] - horizontal[0] * forward[2], horizontal[0] * forward[1] - horizontal[1] * forward[0] ];
    const perspective = 1 + .07 * Math.cos(tau5 * progress);
    const cos21 = Math.cos(roll);
    const sin21 = Math.sin(roll);
    const bankedUp = up2.map((value, i) => value * cos21 + horizontal[i] * sin21);
    const bankedSide = horizontal.map((value, i) => value * cos21 - up2[i] * sin21);
    if (axis2 === "+y") {
      const tilt = -.28 * x;
      const cosTilt = Math.cos(tilt);
      const sinTilt = Math.sin(tilt);
      return ([a, b, c]) => [ a * cosTilt - b * sinTilt, b * cosTilt + a * sinTilt, c ];
    }
    return ([a, b, c]) => {
      let along2 = a;
      let side2 = c;
      if (axis2 === "-x") {
        along2 = -a;
        side2 = -c;
      }
      if (axis2 === "+z") {
        along2 = c;
        side2 = -a;
      }
      return forward.map((value, i) => (along2 * value + b * bankedUp[i] + side2 * bankedSide[i]) * perspective);
    };
  }
  Math.PI;
  function camera(cx, cy, scale3, yaw2, pitch2) {
    const cosYaw = Math.cos(yaw2);
    const sinYaw = Math.sin(yaw2);
    const cosPitch = Math.cos(pitch2);
    const sinPitch = Math.sin(pitch2);
    return ([x, y, z]) => {
      const horizontal = x * cosYaw + z * sinYaw;
      const depth = z * cosYaw - x * sinYaw;
      const vertical = y * cosPitch - depth * sinPitch;
      const perspective = scale3 * 1e3 / (1e3 - depth * cosPitch - y * sinPitch);
      return [ cx + horizontal * perspective, cy - vertical * perspective ];
    };
  }
  var [koi, ...sharks] = creatures;
  var [squid2, octopus2, cuttlefish2, nautilus3] = creatures2;
  var [manta2, turtle3, jellyfish2, whale2] = creatures3;
  var [kelp2, ...seaPlants] = plants;
  var swimmers = [ koi, squid2, octopus2, ...sharks, manta2, turtle3, jellyfish2, whale2, cuttlefish2, nautilus3 ];
  var reef2 = [ kelp2, ...corals, ...seaPlants ];
  var aquaticFamilies = Object.fromEntries([ ...swimmers, ...reef2 ].map(model3 => [ "aquatic-" + model3.id, {
    name: model3.name,
    themes: [ "aquatic-studies" ],
    aquatic: {
      model: model3,
      swim: swimProfile(model3.id)
    }
  } ]));
  var yaw = -.44;
  var pitch = .38;
  var projection = camera(0, 0, 1, yaw, pitch);
  var orbitProjection = camera(0, 0, 1, 0, 0);
  var cameraDirection = [ -Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch) ];
  var bounds = new WeakMap;
  var shades = new Map;
  var figurineInk = "#d6cfee";
  function frameFor(model3) {
    if (!bounds.has(model3)) {
      let measure = function(point) {
        const [x, y] = projection(point);
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
        point.forEach((value, i) => {
          min5[i] = Math.min(min5[i], value);
          max9[i] = Math.max(max9[i], value);
        });
      };
      let left = 1 / 0, right = -1 / 0, top = 1 / 0, bottom = -1 / 0;
      const min5 = [ 1 / 0, 1 / 0, 1 / 0 ];
      const max9 = [ -1 / 0, -1 / 0, -1 / 0 ];
      for (const time of [ 0, 1.8, 3.2, 5.7 ]) model3.draw({
        detail: "desktop",
        line: points => points.forEach(measure),
        dot: measure
      }, time, {
        detail: "desktop"
      });
      bounds.set(model3, {
        cx: (left + right) / 2,
        cy: (top + bottom) / 2,
        width: right - left,
        height: bottom - top,
        center: min5.map((value, i) => (value + max9[i]) / 2)
      });
    }
    return bounds.get(model3);
  }
  function tone(color) {
    if (!shades.has(color)) {
      const rgb = Number.parseInt(color.slice(1), 16);
      const lightness = (.24 * (rgb >> 16) + .65 * (rgb >> 8 & 255) + .11 * (rgb & 255)) / 255;
      shades.set(color, .96 - .24 * lightness);
    }
    return shades.get(color);
  }
  function paintAquatic(ctx, aquatic, {x: x, y: y, time: time, width: width, height: height, pose: pose, contour: contour = 1.15, interior: interior = .68}) {
    const {model: model3} = aquatic;
    const frame3 = frameFor(model3);
    const scale3 = Math.min(width / frame3.width, height / frame3.height);
    const layers = new Map;
    const opacity = ctx.globalAlpha;
    function layer(color, alpha, weight, fill, emphasis) {
      const density = Math.max(.08, Math.round(alpha * (emphasis ? .96 : tone(color)) * 12) / 12);
      const key = (fill ? "dot" : weight) + "/" + density;
      if (!layers.has(key)) layers.set(key, {
        path: new Path2D,
        density: density,
        weight: weight,
        fill: fill
      });
      return layers.get(key).path;
    }
    function point(vertex) {
      if (pose) {
        const [px2, py2] = orbitProjection(pose(vertex.map((value, i) => value - frame3.center[i])));
        return [ px2 * scale3, py2 * scale3 ];
      }
      const [px, py] = projection(vertex);
      return [ (px - frame3.cx) * scale3, (py - frame3.cy) * scale3 ];
    }
    const direction = pose ? [ pose([ 1, 0, 0 ])[2], pose([ 0, 1, 0 ])[2], pose([ 0, 0, 1 ])[2] ] : cameraDirection;
    const magnitude = Math.hypot(...direction);
    const view = direction.map(value => value / magnitude);
    model3.draw({
      detail: "desktop",
      view: view,
      line(vertices, color, alpha = 1, weight = 1) {
        if (vertices.length < 2) return;
        const strong = weight > 1.13;
        const path2 = layer(color, alpha, strong ? contour : interior, false, strong);
        path2.moveTo(...point(vertices[0]));
        for (let i = 1; i < vertices.length; i++) path2.lineTo(...point(vertices[i]));
      },
      dot(vertex, color, alpha = 1, radius = 1) {
        const path2 = layer(color, alpha, 0, true, true);
        const [px, py] = point(vertex);
        const r = Math.max(.42, radius * .58);
        path2.moveTo(px + r, py);
        path2.arc(px, py, r, 0, Math.PI * 2);
      }
    }, time, {
      detail: "desktop",
      project: point,
      view: view
    });
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = figurineInk;
    ctx.fillStyle = figurineInk;
    for (const {path: path2, density: density, weight: weight, fill: fill} of [ ...layers.values() ].sort((a, b) => a.weight * a.density - b.weight * b.density)) {
      ctx.globalAlpha = Math.min(1, opacity * density);
      if (fill) ctx.fill(path2); else {
        ctx.lineWidth = weight;
        ctx.stroke(path2);
      }
    }
    ctx.restore();
  }
  function paintAquaticTrail(ctx, at, distance) {
    const steps = Math.min(72, Math.max(2, Math.ceil(distance / 4.5)));
    const opacity = ctx.globalAlpha;
    ctx.save();
    ctx.fillStyle = "#777f83";
    ctx.globalAlpha = opacity * .36;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [x, y] = at(t);
      ctx.fillRect(x - .65, y - .65, 1.3, 1.3);
    }
    ctx.restore();
  }
  function paintAquaticWake(ctx, at, time, swim, size) {
    const {wake: wake, duration: duration, period: period, peak: peak2} = swim;
    const spacing = wake ? period : period / 2;
    const release = period * Math.max(0, peak2 - .11);
    const life = Math.min(4.4, spacing * 4);
    const latest = Math.floor((time - release) / spacing);
    const inheritedOpacity = ctx.globalAlpha;
    ctx.save();
    ctx.strokeStyle = "#747e83";
    ctx.lineWidth = .63;
    for (let index = latest; index >= 0; index--) {
      const emitted = release + index * spacing;
      const age = time - emitted;
      if (age >= life) break;
      const phase = cruisePhase(emitted / duration, duration, swim);
      const [x, y] = at(phase);
      const [px, py] = at(phase - .002);
      const bell4 = wake === "bell";
      const tangent2 = bell4 ? -Math.PI / 2 : Math.atan2(y - py, x - px);
      const trail = wake === "jet" ? .21 : .39;
      const offset4 = size * (bell4 ? .15 : trail) + 7 * age;
      const spread2 = (bell4 ? 5 : 2.3) + age * 2;
      const sides = bell4 || wake === "fin" ? [ -1, 1 ] : [ index % 2 ? -1 : 1 ];
      const fade = Math.min(1, age * 5) * (1 - age / life) ** 1.65;
      ctx.globalAlpha = inheritedOpacity * fade * (wake === "fin" ? .19 : .34);
      for (const side2 of sides) {
        const lateral = side2 * (spread2 + (bell4 ? size * .035 : 0));
        const cx = x - offset4 * Math.cos(tangent2) - lateral * Math.sin(tangent2);
        const cy = y - offset4 * Math.sin(tangent2) + lateral * Math.cos(tangent2);
        ctx.beginPath();
        ctx.ellipse(cx, cy, spread2, spread2 * .62, tangent2 + side2 * age * 1.35, side2 < 0 ? .5 : 3.65, side2 < 0 ? 3.02 : 6.16);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  var TAU2 = Math.PI * 2;
  var mix6 = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
  var unit3 = v => v.map(value => value / (Math.hypot(...v) || 1));
  function along(points, t) {
    const u = t * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(u));
    return mix6(points[i], points[i + 1], u - i);
  }
  function sculpture(name, growth, reference, draw) {
    return {
      name: name,
      growth: growth,
      reference: reference,
      themes: [ "nature-forms" ],
      build({api: api, S: S, A: A, D: D = [], rng: rng, kids: kids, stage: stage, tint: tint}) {
        const lite = stage === "lite";
        const level2 = lite ? 2 : [ "new", "regular", "specimen" ].indexOf(stage);
        const sites2 = [];
        const curve2 = (f, ink2) => {
          const id = api.strand(S, f);
          if (ink2) tint?.(id, ink2);
          return id;
        };
        const bow = (a, b, c, ink2) => curve2(api.quad(a, b, c), ink2);
        draw({
          curve: curve2,
          path: (points, ink2) => curve2(t => along(points, t), ink2),
          bow: bow,
          ring: ([x, y, z], rx, rz, tilt = 0, wob = 0) => curve2(t => {
            const a = t * TAU2, r = 1 + wob * Math.sin(a * 5 + .2);
            return [ x + rx * r * Math.cos(a), y + tilt * Math.sin(a), z + rz * r * Math.sin(a) ];
          }),
          leaf: function leaf2(base2, tip, width, rise2 = .12, twist = 0) {
            const side2 = unit3([ tip[2] - base2[2], 0, base2[0] - tip[0] ]);
            const at = (t, s) => {
              const [x, y, z] = mix6(base2, tip, t);
              const shoulder = Math.sin(Math.PI * t);
              return [ x + s * side2[0] * width * shoulder, y + (rise2 + s * t * twist) * shoulder, z + s * side2[2] * width * shoulder ];
            };
            const vein = curve2(t => at(t, 0));
            for (const s of [ -1, 1 ]) {
              curve2(t => at(t, s));
              if (level2 === 2) for (const t of [ .3, .52, .72 ]) bow(at(t - .12, 0), at(t - .04, s * .48), at(t, s));
            }
            return vein;
          },
          loft: function loft([x, y, z], profile4, ribs = 8, aspect = .8, twist = 0) {
            const sections = profile4.map(([h, r, ox = 0, oz = 0]) => [ h, r, ox, oz ]);
            const at = (t, angle2) => {
              const [h, r, ox, oz] = along(sections, t);
              const a = angle2 + t * twist;
              return [ x + ox + r * Math.cos(a), y + h, z + oz + aspect * r * Math.sin(a) ];
            };
            for (let i = 0; i < ribs; i++) curve2(t => at(t, i * TAU2 / ribs));
            let rim;
            for (let i = 0; i < profile4.length; i++) if (profile4[i][1] > .015) rim = curve2(t => at(i / (profile4.length - 1), t * TAU2));
            return rim;
          },
          particles: function particles2([x, y, z], rx, ry, rz, count = 22) {
            for (let i = 0; i < count; i++) {
              const a = rng() * TAU2, r = Math.sqrt(rng()), v = rng() * 2 - 1;
              D.push([ x + rx * r * Math.cos(a), Math.max(0, y + ry * v), z + rz * r * Math.sin(a), .32 + rng() * .58, rng() * TAU2 ]);
            }
          },
          site: (id, fraction = 1) => {
            if (Number.isInteger(id)) sites2.push([ id, Math.round(fraction * (api.L - 1)) ]);
          },
          dot: ([x, y, z], r = .6) => {
            if ([ x, y, z, r ].every(Number.isFinite)) D.push([ x, Math.max(0, y), z, r, rng() * TAU2 ]);
          },
          rng: rng,
          lite: lite
        }, Math.max(0, level2));
        const used = new Set;
        const candidates = [ ...sites2, ...S.flatMap((strand2, id) => [ [ id, 29 ], [ id, 17 ] ]) ];
        let next = 0;
        kids.forEach((kid, i) => {
          while (next < candidates.length) {
            const anchor = candidates[next++];
            const point = S[anchor[0]][anchor[1]];
            const key = point.map(value => Math.round(1e3 * value)).join(",");
            if (used.has(key)) continue;
            used.add(key);
            A.set(kid.id, anchor);
            return;
          }
          const a = i * 2.399963, r = .035 * Math.sqrt(i + 1);
          const id = bow([ 0, 0, 0 ], [ r * Math.cos(a), .14, r * Math.sin(a) ], [ 2 * r * Math.cos(a), .05, 2 * r * Math.sin(a) ]);
          A.set(kid.id, [ id, api.L - 1 ]);
        });
      }
    };
  }
  var TAU3 = Math.PI * 2;
  var UP = [ 0, 1, 0 ];
  var add2 = (a, b) => [ a[0] + b[0], a[1] + b[1], a[2] + b[2] ];
  var sub = (a, b) => [ a[0] - b[0], a[1] - b[1], a[2] - b[2] ];
  var mul = (a, s) => [ a[0] * s, a[1] * s, a[2] * s ];
  var dot2 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  var cross2 = (a, b) => [ a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0] ];
  var norm = a => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));
  var lerp3 = (a, b, t) => [ a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t ];
  var flat = (a, r = 1, y = 0) => [ r * Math.cos(a), y, r * Math.sin(a) ];
  var sum = (...v) => v.reduce(add2, [ 0, 0, 0 ]);
  var noise = (i, k = 0) => {
    const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  function scaled(g, k, offset4 = [ 0, 0, 0 ]) {
    const map = p2 => add2(mul(p2, k), offset4);
    return {
      ...g,
      curve: (f, ink2) => g.curve(t => map(f(t)), ink2),
      path: points => g.path(points.map(map)),
      bow: (a, b, c) => g.bow(map(a), map(b), map(c)),
      dot: (p2, r) => g.dot(map(p2), r)
    };
  }
  function cubic(a, b, c, d) {
    return t => {
      const u = 1 - t;
      return [ 0, 1, 2 ].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]);
    };
  }
  function spline(points) {
    const n = points.length - 1;
    return t => {
      const u = Math.min(n - 1e-9, Math.max(0, t * n)), i = Math.floor(u), s = u - i;
      const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(n, i + 2)];
      return [ 0, 1, 2 ].map(k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * s + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * s * s + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * s * s * s));
    };
  }
  function tangent(f, t) {
    const e = .003;
    return norm(sub(f(Math.min(1, t + e)), f(Math.max(0, t - e))));
  }
  function basis(axis2) {
    axis2 = norm(axis2);
    const ref = Math.abs(axis2[1]) > .92 ? [ 1, 0, 0 ] : UP;
    const u = norm(cross2(axis2, ref));
    return [ u, cross2(u, axis2) ];
  }
  function around(center, axis2, r, a) {
    const [u, v] = basis(axis2);
    return add2(center, add2(mul(u, r * Math.cos(a)), mul(v, r * Math.sin(a))));
  }
  function frames(f, n = 40) {
    const out = [];
    let u = basis(tangent(f, 0))[0];
    for (let i = 0; i < n; i++) {
      const T = tangent(f, i / (n - 1)), p2 = sub(u, mul(T, dot2(u, T)));
      u = Math.hypot(p2[0], p2[1], p2[2]) > 1e-6 ? norm(p2) : basis(T)[0];
      out.push([ u, cross2(u, T) ]);
    }
    return t => out[Math.min(n - 1, Math.max(0, Math.round(t * (n - 1))))];
  }
  function tube2(g, f, radius, count = 4, {twist: twist = 0, phase: phase = 0} = {}) {
    const ids2 = [], frame3 = frames(f);
    for (let k = 0; k < count; k++) ids2.push(g.curve(t => {
      const [u, v] = frame3(t);
      const a = phase + k * TAU3 / count + twist * t, r = radius(t);
      return add2(f(t), add2(mul(u, r * Math.cos(a)), mul(v, r * Math.sin(a))));
    }));
    return ids2;
  }
  function collar(g, f, t, r, {wob: wob = 0, lobes: lobes = 5, phase: phase = 0} = {}) {
    const c = f(t), axis2 = tangent(f, t);
    return g.curve(s => {
      const a = phase + s * TAU3;
      return around(c, axis2, r * (1 + wob * Math.sin(lobes * a)), a);
    });
  }
  function bell(g, top, axis2, length, mouth, o = {}) {
    const {ribs: ribs = 9, flare: flare = .3, phase: phase = 0, lobes: lobes = 6, lean: lean = 0, rings: rings2 = [ .45, .78 ], stamens: stamens = 6, closed: closed = false, stipple: stipple = 0, nectar: nectar = true, seed: seed2 = 0} = o;
    axis2 = norm(axis2);
    const [u, v] = basis(axis2);
    const reach = a => closed ? 1 : 1 + .075 * Math.cos(lobes * (a - phase));
    const radius = (s, a) => {
      const c = Math.min(1, Math.max(0, s));
      const body2 = closed ? Math.sin(Math.PI * Math.pow(c, 1.2)) * (.9 + .1 * c) : (.16 + .84 * Math.pow(Math.sin(Math.PI / 2 * c), 1.3)) * (1 + flare * Math.pow(Math.max(0, s), 7));
      return mouth * body2 * (1 + .07 * Math.cos(a - lean) + .035 * Math.sin(3 * a + seed2));
    };
    const at = (s, a, k = 1) => {
      const r = k * radius(s, a), lip = closed ? 0 : length * .12 * flare * Math.pow(Math.max(0, s), 9);
      return sum(top, mul(axis2, length * s - lip), mul(u, r * Math.cos(a)), mul(v, r * Math.sin(a)));
    };
    const ids2 = [];
    for (let i = 0; i < ribs; i++) {
      const a = phase + (i + .18 * (noise(i, seed2) - .5)) * TAU3 / ribs;
      ids2.push(g.curve(t => at(t * reach(a), a)));
    }
    for (const s of rings2) g.curve(t => at(s, phase + t * TAU3));
    let mouthRing = ids2[0];
    if (!closed) mouthRing = g.curve(t => {
      const a = phase + t * TAU3;
      return at(reach(a), a);
    });
    for (let j = 0; j < stamens; j++) {
      const a = phase + (j + .5) * TAU3 / stamens;
      g.curve(t => at(.2 + .88 * t, a, .26 + .12 * t));
      g.dot(at(1.1, a, .4), .62 + .2 * noise(j, seed2 + 4));
    }
    if (stamens) {
      g.curve(t => at(.2 + 1.02 * t, 0, 0));
      g.dot(at(1.24, 0, 0), .9);
    }
    if (!closed && nectar) for (let j = 0; j < lobes; j++) g.dot(at(.15, phase + j * TAU3 / lobes, .72), 1.05);
    for (let j = 0; j < stipple; j++) {
      const s = .12 + .8 * Math.pow(noise(j, seed2 + 3.1), 1.6);
      const a = lean + (noise(j, seed2 + 7.7) - .5) * 3.1;
      g.dot(at(s, a, .9 + .08 * noise(j, seed2 + 1.3)), .32 + .32 * noise(j, seed2 + 2.2));
    }
    return {
      mouth: mouthRing,
      ribs: ids2,
      at: at
    };
  }
  Math.PI;
  Math.PI, Math.sqrt(5);
  Math.PI;
  Math.PI;
  Math.PI;
  var tau10 = Math.PI * 2;
  function shelf2(g, P, heading, span5, R, {rings: rings2, radials: radials, gills: gills, notch: notch = 0, seed: seed2 = 0}) {
    const at = (u, v) => {
      const th = heading + (u - .5) * span5;
      const cut = 1 - notch * Math.exp(-Math.pow((u - .5) / .07, 2)) * v * v * v;
      const r = v * R * cut * (1 + .08 * Math.cos(3 * th + seed2) + .04 * Math.sin(7 * th));
      const y = P[1] + R * (.12 * v + .1 * Math.sin(Math.PI * Math.pow(v, .8)) - .16 * Math.pow(v, 6) + .045 * v * v * v * Math.sin(th * 9 + seed2) + notch * .08 * v * v * Math.abs(Math.sin(Math.PI * (u - .5))));
      return [ P[0] + r * Math.cos(th), y, P[2] + r * Math.sin(th) ];
    };
    const rim = g.curve(t => at(t, 1));
    for (let j = 0; j < rings2; j++) {
      const v = .25 + .7 * (j + 1) / rings2 - .05;
      g.curve(t => at(t, v + .015 * Math.sin(t * 13 + j)));
    }
    for (let i = 0; i <= radials; i++) g.curve(t => at(i / radials, t));
    const edges = [];
    for (let i = 0; i < gills; i++) {
      const u = (i + .5) / gills;
      edges.push(g.curve(t => {
        const v = .12 + .86 * t, p2 = at(u, v);
        const d = .12 * R * Math.pow(Math.sin(Math.PI * t), .7) * (1 + .35 * Math.sin(23 * v + i * 1.7));
        return [ p2[0], p2[1] - .006 - d, p2[2] ];
      }));
    }
    return {
      at: at,
      rim: rim,
      edges: edges
    };
  }
  function spores2(g, cap, count, seed2) {
    for (let k = 0; k < count; k++) {
      const p2 = cap.at(noise(k, seed2), .2 + .75 * noise(k, seed2 + 1));
      g.dot([ p2[0], p2[1] - .05 - .3 * Math.pow(noise(k, seed2 + 2), 2.2), p2[2] ], .3 + .3 * noise(k, seed2 + 3));
    }
    for (let k = 0; k < Math.round(count * .6); k++) {
      const p2 = cap.at(noise(k, seed2 + 4), .3 + .65 * noise(k, seed2 + 5));
      g.dot([ p2[0], 0, p2[2] ], .28 + .25 * noise(k, seed2 + 6));
    }
  }
  function cords(g, count, reach) {
    for (let j = 0; j < count; j++) {
      const a = j * 1.3 + .4, L = reach * (1 + .45 * noise(j, 3));
      const f = t => [ L * t * Math.cos(a + .3 * Math.sin(4 * t)), .006 * Math.pow(Math.sin(Math.PI * t * 3), 2), L * t * Math.sin(a + .3 * Math.sin(4 * t)) ];
      g.curve(f);
      const p2 = f(.55), b = a + (j % 2 ? .55 : -.55);
      g.bow(p2, add2(p2, flat(b, L * .18, .004)), add2(p2, flat(b, L * .36, -p2[1])));
    }
  }
  var fictionForms = {
    "filter-fungus": sculpture("Filter fungus", [ "A tilted spoon opens at the top of a short stipe.", "The spoon’s lip splits into a saddle with fine gills that hang below.", "Two offset shelves fuse into a sloping roof. Spores gather under the torn gills." ], "https://www.mdpi.com/2076-0752/7/2/16", function filterFungus(g, level2) {
      if (!level2) {
        cords(g, 2, .1);
        const stipe2 = spline([ [ 0, 0, 0 ], [ .02, .1, 0 ], [ 0, .2, .01 ] ]);
        tube2(g, stipe2, t => (.016 + .012 * Math.pow(1 - t, 3)) * Math.sqrt(1 - t ** 10), 4, {
          twist: 1.2
        });
        g.site(shelf2(g, stipe2(1), .4, 1.7, .14, {
          rings: 2,
          radials: 5,
          gills: 0
        }).rim, .5);
        return;
      }
      const k = level2 === 1 ? .72 : g.lite ? .86 : 1;
      cords(g, level2 === 1 ? 4 : 5, .2 * k + .05);
      const stipe = spline([ [ 0, 0, 0 ], [ .03, .15, .01 ], [ 0, .32, .02 ], [ -.05, .48, 0 ], [ -.03, .62, -.02 ] ].map(([x, y, z]) => [ x, y * k, z ]));
      tube2(g, stipe, t => (.03 + .035 * Math.pow(1 - t, 4) + .012 * t) * Math.sqrt(1 - t ** 10), 6, {
        twist: 1.6
      });
      const A = shelf2(g, stipe(1), .5, 2.3, .46 * k, {
        rings: level2 === 1 ? 4 : g.lite ? 5 : 7,
        radials: level2 === 1 ? 8 : g.lite ? 9 : 11,
        gills: level2 === 1 ? 10 : g.lite ? 12 : 16,
        notch: .7,
        seed: 1
      });
      const sites2 = [ A.rim ];
      if (level2 === 1) {
        for (const id of [ A.rim, A.edges[2], A.edges[7] ]) g.site(id, .5);
        return;
      }
      const PB = g.lite ? [ -.09, .74, -.1 ] : [ -.12, .83, -.12 ];
      const side3 = frames(stipe);
      for (let k = 0; k < 3; k++) {
        const [u, v] = side3(.74), a = k * TAU3 / 3 + 1.6 * .74, from = add2(stipe(.74), add2(mul(u, .037 * Math.cos(a)), mul(v, .037 * Math.sin(a))));
        const lean = around([ 0, 0, 0 ], UP, .03, k * TAU3 / 3);
        g.curve(cubic(from, add2(from, [ -.03, .08, -.02 ]), add2(add2(PB, lean), [ .02, -.08, .02 ]), PB));
      }
      const B = g.lite ? shelf2(g, PB, -.2, 1.7, .24, {
        rings: 4,
        radials: 7,
        gills: 8,
        notch: .35,
        seed: 4
      }) : shelf2(g, PB, -.2, 1.9, .36, {
        rings: 6,
        radials: 9,
        gills: 12,
        notch: .35,
        seed: 4
      });
      sites2.push(B.rim);
      if (g.lite) {
        spores2(g, A, 24, 1);
        for (const id of [ A.rim, B.rim, A.edges[4], B.edges[3] ]) g.site(id, .5);
        return;
      }
      const PA = stipe(1);
      for (let i = 0; i < 7; i++) {
        const pb = B.at(.05 + .06 * i, .97);
        const th = Math.atan2(pb[2] - PA[2], pb[0] - PA[0]);
        const ua = Math.min(.98, Math.max(.02, (th - .5) / 2.3 + .5));
        const va = Math.min(.95, Math.max(.25, Math.hypot(pb[0] - PA[0], pb[2] - PA[2]) / .46));
        const pa = A.at(ua, va);
        g.bow(pb, add2(lerp3(pb, pa, .5), [ 0, -.015, 0 ]), pa);
      }
      const ring2 = stipe(.5), skirt = add2(ring2, [ 0, -.045, 0 ]);
      sites2.push(collar(g, stipe, .5, .046, {
        wob: .05,
        lobes: 6
      }));
      const edge2 = a => around(skirt, UP, .072 * (1 + .15 * Math.sin(7 * a) + .1 * noise(Math.round(a * 3), 2)), a);
      sites2.push(g.curve(t => edge2(t * tau10)));
      for (let i = 0; i < 9; i++) {
        const a = i * tau10 / 9;
        g.path([ around(ring2, UP, .046, a), edge2(a) ]);
      }
      for (const [a, r, h] of [ [ 2.4, .1, .07 ], [ 3.6, .14, .05 ] ]) {
        const base2 = flat(a, r), top = add2(base2, [ .01, h, 0 ]);
        g.bow(base2, add2(base2, [ -.008, h * .5, .004 ]), top);
        sites2.push(bell(g, top, [ .15, 1, .05 ], .045, .02, {
          ribs: 5,
          closed: true,
          rings: [ .5 ],
          stamens: 0,
          seed: a
        }).ribs[0]);
      }
      spores2(g, A, 70, 1);
      spores2(g, B, 45, 9);
      for (const id of [ A.rim, B.rim ]) {
        g.site(id, .3);
        g.site(id, .7);
      }
      for (const id of [ ...sites2.slice(2), A.edges[4], A.edges[11], B.edges[6] ]) g.site(id, .5);
    })
  };
  var tau11 = 2 * Math.PI;
  function tower(g, base2, H, r0, lean, seed2, {ribs: ribs = 9, bands: bands2 = 5, lips: lips = 5} = {}) {
    const axis2 = t => [ base2[0] + lean[0] * t * t, base2[1] + H * t, base2[2] + lean[1] * t * t ];
    const rad = (t, a) => r0 * (1 - .5 * t + .12 * Math.sin(t * 7 + seed2)) * (1 + .12 * Math.sin(5 * a + seed2 + 2 * t) + .09 * Math.sin(t * 19 + 3 * a + seed2) + .16 * Math.pow(Math.max(0, Math.sin(t * 29 + 2 * a + seed2 * 1.7)), 4));
    const at = (t, a, k = 1) => add2(axis2(t), [ k * rad(t, a) * Math.cos(a), 0, k * .88 * rad(t, a) * Math.sin(a) ]);
    const ridges = [];
    for (let i = 0; i < ribs; i++) {
      const a = (i + .25 * noise(i, seed2)) * tau11 / ribs;
      ridges.push(t => a + .15 * Math.sin(t * 5 + i));
      g.curve(t => at(t, ridges[i](t)));
    }
    const ridge = (t, a) => ridges.map(f => f(t)).reduce((x, y) => Math.cos(y - a) > Math.cos(x - a) ? y : x);
    const rings2 = [];
    for (let j = 0; j < bands2; j++) {
      const t = .1 + .8 * Math.pow((j + .5) / bands2, .8);
      rings2.push(g.curve(s => at(t + .015 * Math.sin(s * tau11 * 3 + j), s * tau11)));
    }
    const rim = g.curve(s => at(1, s * tau11, 1.05));
    const throat = sub(axis2(1), [ 0, .05, 0 ]);
    const inner = a => add2(throat, [ .5 * rad(1, a) * Math.cos(a), 0, .45 * rad(1, a) * Math.sin(a) ]);
    g.curve(s => inner(s * tau11));
    for (let i = 0; i < lips; i++) {
      const a = i * tau11 / lips + seed2;
      g.bow(at(1, a, 1.05), add2(at(1, a, .8), [ 0, -.01, 0 ]), inner(a));
    }
    return {
      at: at,
      ridge: ridge,
      axis: axis2,
      rim: rim,
      rings: rings2,
      top: axis2(1)
    };
  }
  function nodules(g, T, n, t0, t1, seed2, size) {
    const ids2 = [];
    for (let i = 0; i < n; i++) {
      const t = t0 + (t1 - t0) * noise(i, seed2), a = T.ridge(t, noise(i, seed2 + 1) * tau11), p2 = T.at(t, a, 1.02);
      const out = [ Math.cos(a), 0, Math.sin(a) ], side2 = [ -Math.sin(a), 0, Math.cos(a) ], r = size * (.6 + .6 * noise(i, seed2 + 2));
      ids2.push(g.bow(sub(p2, mul(side2, r)), add2(p2, mul(out, r * 1.6)), add2(p2, mul(side2, r))));
      g.bow(sub(p2, [ 0, r, 0 ]), add2(p2, mul(out, r * 1.6)), add2(p2, [ 0, r, 0 ]));
    }
    return ids2;
  }
  function apron(g, R, n, seed2) {
    const surf3 = r => .11 * Math.pow(Math.max(0, 1 - (r / R - .3) / .72), 1.6) + .004;
    const lobe2 = (a, j) => 1 + .1 * Math.sin(4 * a + seed2 + j) + .06 * Math.sin(9 * a + j);
    const ids2 = [];
    for (let j = 0; j < n; j++) {
      const r = R * (.45 + .55 * (j + 1) / n);
      ids2.push(g.curve(s => {
        const a = s * tau11, k = lobe2(a, j);
        return [ r * k * Math.cos(a), surf3(r * k), .85 * r * k * Math.sin(a) ];
      }));
    }
    const drapes = Math.round(22 * R);
    for (let i = 0; i < drapes; i++) {
      const a0 = (i + .4 * noise(i, seed2)) * tau11 / drapes, len = .85 + .2 * noise(i, seed2 + 1);
      g.curve(t => {
        const r = R * (.3 + .72 * len * t), a = a0 + .08 * Math.sin(t * 6 + i);
        return [ r * Math.cos(a), surf3(r), .85 * r * Math.sin(a) ];
      });
    }
    return ids2;
  }
  function bubbles(g, top, n, seed2) {
    for (let k = 0; k < n; k++) g.dot(add2(top, [ .022 * Math.sin(k * 1.9 + seed2), .03 + .028 * k + .0016 * k * k, .018 * Math.cos(k * 1.3 + seed2) ]), .34 + .04 * k);
  }
  function ripple(g, c, radii) {
    return radii.map((r, j) => g.curve(s => {
      const a = s * tau11;
      return [ c[0] + r * (1 + .05 * Math.sin(3 * a + j)) * Math.cos(a), .004, c[2] + .8 * r * Math.sin(a) ];
    }));
  }
  var fieldForms = {
    "mono-tufa-spring": sculpture("Mono Lake tufa spring", [ "A low mineral collar surrounds a spring.", "A second opening branches from the shoulder of the tower.", "Several fluted chimneys share a broad mineral apron around the tallest vent." ], "https://www.monolake.org/wp-content/uploads/2020/09/2018-Summer-Mono-Lake-Newsletter.pdf#page=14", function tufa(g, level2) {
      if (!level2) {
        const ap2 = apron(g, .26, 2, 1);
        const T2 = tower(g, [ 0, 0, 0 ], .2, .13, [ .01, 0 ], 1, {
          ribs: 7,
          bands: 2,
          lips: 4
        });
        bubbles(g, T2.top, 6, 1);
        const rp2 = ripple(g, [ .22, 0, .12 ], [ .025, .05 ]);
        for (const id of [ T2.rim, ap2[1], rp2[1], T2.rings[1] ]) g.site(id, .5);
        return;
      }
      if (level2 === 1) {
        const ap2 = apron(g, .4, 3, 2);
        const T2 = tower(g, [ 0, 0, 0 ], .7, .17, [ .05, .02 ], 2, {
          ribs: 9,
          bands: 4
        });
        const B = tower(g, T2.at(.45, .6, .7), .28, .07, [ .12, .06 ], 3, {
          ribs: 6,
          bands: 2,
          lips: 3
        });
        const nd3 = nodules(g, T2, 6, .5, .9, 4, .026);
        bubbles(g, T2.top, 10, 2);
        const rp2 = ripple(g, [ .42, 0, -.2 ], [ .03, .06 ]);
        for (const id of [ T2.rim, B.rim, nd3[1], nd3[4], ap2[2], rp2[1] ]) g.site(id, .5);
        return;
      }
      const ap = apron(g, .72, 4, 3);
      const T = tower(g, [ 0, 0, 0 ], 1.28, .21, [ .06, .03 ], 5, {
        ribs: 12,
        bands: 7,
        lips: 6
      });
      const towers = [ tower(g, T.at(.38, .5, .7), .42, .085, [ .2, .1 ], 6, {
        ribs: 7,
        bands: 3,
        lips: 3
      }), tower(g, T.at(.62, 3.6, .7), .22, .06, [ -.12, -.03 ], 7, {
        ribs: 6,
        bands: 2,
        lips: 3
      }), tower(g, [ .3, 0, .14 ], .62, .12, [ .06, .04 ], 8, {
        ribs: 8,
        bands: 3,
        lips: 3
      }), tower(g, [ -.32, 0, .1 ], .46, .11, [ -.07, .02 ], 9, {
        ribs: 7,
        bands: 3,
        lips: 3
      }), tower(g, [ .08, 0, -.32 ], .34, .1, [ .02, -.05 ], 10, {
        ribs: 7,
        bands: 2,
        lips: 3
      }), tower(g, [ -.13, 0, -.27 ], .14, .08, [ 0, 0 ], 11, {
        ribs: 6,
        bands: 1,
        lips: 3
      }) ];
      const nd = nodules(g, T, 16, .55, .95, 12, .032);
      const nd2 = nodules(g, towers[2], 6, .5, .9, 13, .022);
      bubbles(g, T.top, 16, 3);
      bubbles(g, towers[2].top, 5, 4);
      const rp = ripple(g, [ .55, 0, -.3 ], [ .03, .06, .1 ]);
      g.particles([ 0, .01, 0 ], .66, .01, .56, 30);
      const sites2 = [ T.rim, ...towers.map(t => t.rim), nd[2], nd[7], nd[12], nd2[1], ap[1], ap[3], rp[2], T.rings[2] ];
      for (const id of sites2) g.site(id, .5);
    })
  };
  Math.PI;
  var PI8 = Math.PI;
  function tuft2(g, c, T, len, count = 5, phase = 0) {
    const pts = [];
    for (let j = 0; j < count; j++) {
      const d = norm(add2(mul(T, .8), around([ 0, 0, 0 ], T, .65, phase + j * TAU3 / count)));
      if (j) pts.push(c);
      pts.push(add2(c, mul(d, len * (.75 + .4 * noise(j, phase)))));
    }
    return g.path(pts);
  }
  function snagShoots(g) {
    const sites2 = [];
    for (const [o, lean] of [ [ 0, .05 ], [ PI8, -.03 ] ]) {
      const f = t => sum([ lean * t, .3 * t, .02 * t ], flat(o + 2.8 * t, .016 + .035 * Math.exp(-9 * t)));
      sites2.push(tube2(g, f, t => .009 * (1 - .5 * t), 3, {
        twist: 1.2
      })[0]);
      for (let m = 0; m < 3; m++) sites2.push(tuft2(g, f(.72 + .14 * m), tangent(f, .72 + .14 * m), .035, 5, o + m));
    }
    for (let i = 0; i < 7; i++) {
      const a = i * TAU3 / 7;
      g.bow(flat(a, .075), flat(a + .2, .045, .03), flat(a + .5, .022, .07));
    }
    for (let i = 0; i < 14; i++) g.dot(flat(noise(i, 1) * TAU3, .05 + .08 * noise(i, 2)), .3 + .3 * noise(i, 3));
    for (const id of sites2) g.site(id, .8);
  }
  var landmarkForms = {
    "bristlecone-snag": sculpture("Bristlecone snag", [ "Twin shoots twist above a flared foot.", "One side opens into a hollow as a low limb peels away.", "A horizontal fork and a broken upright spear pull apart above exposed roots." ], "https://www.nps.gov/grba/learn/nature/bristlecone-pines.htm", function bristlecone2(g, level2) {
      if (!level2) return snagShoots(g);
      const k = level2 === 1 ? .64 : 1, big = level2 === 2;
      const trunk = spline([ [ 0, 0, 0 ], [ .05, .16, .03 ], [ -.02, .36, .06 ], [ .04, .55, .02 ], [ .01, .68, -.02 ] ].map(p2 => mul(p2, k)));
      const R = t => k * (.075 + .13 * Math.exp(-8 * t)) * (1 - .3 * t);
      const twist = 2.4, fr = frames(trunk);
      const surf3 = (t, a, s = 1) => {
        const [u, v] = fr(t), r = R(t) * s, b = a + twist * t;
        return sum(trunk(t), mul(u, r * Math.cos(b)), mul(v, r * Math.sin(b)));
      };
      const sites2 = [];
      const hA = .6, tc = big ? .32 : .26, th = .17, aw = 1;
      const n = big ? 18 : 12;
      for (let i = 0; i < n; i++) {
        const a = i * TAU3 / n + .12 * (noise(i, 1) - .5);
        const rel = Math.atan2(Math.sin(a - hA), Math.cos(a - hA));
        const ridge2 = i % 3 === 0 ? 1.07 : .97, end2 = i % 4 === 1 ? 1 - .22 * noise(i, 2) : 1;
        const spans2 = Math.abs(rel) < aw ? (dt => [ [ 0, tc - dt ], [ tc + dt, end2 ] ])(th * Math.sqrt(1 - (rel / aw) ** 2)) : [ [ 0, end2 ] ];
        for (const [lo, hi] of spans2) {
          const id = g.curve(u => {
            const t = lo + (hi - lo) * u;
            return surf3(t, a + .05 * Math.sin(t * 9 + i), ridge2 * (1 + .04 * Math.sin(t * 23 + i)));
          });
          if (i % 6 === 2) sites2.push(id);
        }
      }
      sites2.push(g.curve(p2 => surf3(tc + th * Math.cos(p2 * TAU3), hA + aw * Math.sin(p2 * TAU3))));
      for (const o2 of [ -.6, -.3, 0, .3, .6 ]) g.curve(u => surf3(tc + th * .8 * (2 * u - 1) * Math.sqrt(1 - (o2 / aw) ** 2), hA + o2, .5));
      for (let i = 0; i < (big ? 34 : 18); i++) {
        const r = Math.sqrt(noise(i, 3)), p2 = noise(i, 4) * TAU3;
        g.dot(surf3(tc + th * .85 * r * Math.cos(p2), hA + aw * .85 * r * Math.sin(p2), .55 + .25 * noise(i, 5)), .3 + .3 * noise(i, 6));
      }
      const sA = hA + PI8, stripTop = big ? .62 : .95;
      for (const o2 of [ -.18, .18 ]) g.curve(u => surf3(stripTop * u, sA + o2, 1.08));
      for (let j = 0; j < (big ? 16 : 10); j++) {
        const t = .04 + (stripTop - .06) * j / (big ? 15 : 9);
        g.path([ surf3(t, sA - .18, 1.1), surf3(t + .012, sA, 1.15), surf3(t, sA + .18, 1.1) ]);
      }
      const p0 = surf3(.12, hA - 1.25, 1.02), o = norm([ p0[0] - trunk(.12)[0], 0, p0[2] - trunk(.12)[2] ]), side2 = cross2(UP, o);
      const peel = (u, e) => sum(p0, mul(o, k * (.03 + .17 * u)), [ 0, k * (.035 * e + .2 * Math.sin(u * 2.6) - .07 * u * u), 0 ], mul(side2, .015 * e * k));
      for (const e of [ -1, 1 ]) g.curve(u => peel(u, e));
      for (const u of [ .25, .5, .75 ]) g.path([ peel(u, -1), peel(u, 1) ]);
      const end = peel(1, 0);
      sites2.push(g.curve(p2 => sum(end, mul(o, -.025 * k * (1 - Math.cos(p2 * PI8 * 1.6))), [ 0, -.025 * k * Math.sin(p2 * PI8 * 1.6), 0 ])));
      const branch = (b, dir, L, seed2, cone) => {
        const sway = [ .02 * Math.sin(seed2), 0, .02 * Math.cos(seed2) ];
        const twig = cubic(b, add2(b, mul(dir, .3 * L)), sum(b, mul(dir, .7 * L), sway), sum(b, mul(dir, L), mul(sway, 1.5)));
        g.curve(twig);
        for (let m = 0; m < 8; m++) {
          const s = .18 + .82 * m / 7;
          tuft2(g, twig(s), tangent(twig, s), k * .032 * (1.1 - .35 * s), 5, seed2 + m);
        }
        const tip = tuft2(g, twig(1), tangent(twig, 1), k * .024, 6, seed2);
        if (cone) bell(g, twig(.42), [ .2, -1, .1 ], .055 * k, .02 * k, {
          ribs: 6,
          closed: true,
          rings: [ .3, .6 ],
          stamens: 0,
          seed: seed2
        });
        return tip;
      };
      const roots2 = big ? 7 : 4, rock2 = mul(flat(.3, .4), k);
      for (let i = 0; i < roots2; i++) {
        const a = i * 2.4 + .3, reach = k * (.3 + .3 * noise(i, 7)), lift = Math.abs(Math.atan2(Math.sin(a - .3), Math.cos(a - .3))) < .5 ? .08 * k : 0;
        const start = add2(trunk(.04), flat(a, R(.04) * .9));
        const f = cubic(start, add2(start, flat(a, .08 * k, -.02 * k)), add2(flat(a, reach * .6), [ 0, .04 * k + lift, 0 ]), flat(a, reach, 0));
        tube2(g, f, t => k * .022 * (1 - .75 * t), 3, {
          phase: a
        });
        const e = f(.85);
        g.bow(e, add2(e, flat(a + .6, .04 * k, .01)), flat(a + .3, reach * 1.15, 0));
      }
      if (big) {
        const top2 = Array.from({
          length: 7
        }, (_, m) => add2(rock2, flat(m * TAU3 / 7 + .3, k * .13 * (.75 + .4 * noise(m, 9)), k * (.08 + .025 * noise(m, 10)))));
        g.path([ ...top2, top2[0] ]);
        for (const m of [ 0, 2, 3, 5 ]) g.path([ top2[m], add2(rock2, flat(m * TAU3 / 7 + .3, k * .15 * (.8 + .4 * noise(m, 9)), 0)) ]);
        g.path(top2.slice(1, 5).map(p2 => [ p2[0] * 1.03, p2[1] * .5, p2[2] * 1.03 ]));
      }
      for (let i = 0; i < (big ? 44 : 20); i++) g.dot(flat(noise(i, 11) * TAU3, k * (.18 + .5 * Math.sqrt(noise(i, 12)))), .3 + .35 * noise(i, 13));
      if (!big) {
        const crest = trunk(1);
        for (const [j, d] of [ [ -.4, .5 ], [ .5, .3 ] ].entries()) sites2.push(branch(crest, norm([ d[0], 1, d[1] ]), .16 * k, j * 3, false));
        for (const id of sites2) g.site(id, .5);
        return;
      }
      const f0 = trunk(.6);
      const limb5 = cubic(f0, add2(f0, [ -.12, .1, .03 ]), [ -.42, .72, .16 ], [ -.76, .64, .3 ]);
      tube2(g, limb5, t => .045 - .028 * t, 5, {
        twist: 1.8
      });
      g.curve(t => add2(limb5(t), [ 0, .048 - .028 * t, 0 ]));
      collar(g, limb5, .38, .042, {
        wob: .14,
        lobes: 4
      });
      for (const [j, t] of [ .55, .68, .8, .92, 1 ].entries()) {
        const dir = norm([ -.35 + .5 * noise(j, 14), 1, .35 * (noise(j, 15) - .5) ]);
        sites2.push(branch(limb5(t), dir, .13 + .09 * noise(j, 16), j * 2.3 + 1, j === 1 || j === 3));
      }
      const s0 = trunk(1);
      const spear = spline([ s0, add2(s0, [ .02, .16, 0 ]), add2(s0, [ -.02, .36, .03 ]), add2(s0, [ .01, .54, .01 ]) ]), sf = frames(spear);
      for (let i = 0; i < 7; i++) {
        const a = i * TAU3 / 7 + .3, stop = .68 + .32 * noise(i, 17);
        const id = g.curve(u => {
          const t = stop * u, [p2, q] = sf(t), r = .055 * (1 - .65 * t) * (i % 2 ? 1 : 1.08), b = a + 1.8 * t;
          return sum(spear(t), mul(p2, r * Math.cos(b)), mul(q, r * Math.sin(b)));
        });
        if (stop > .95) sites2.push(id);
      }
      collar(g, spear, .42, .046, {
        wob: .12,
        lobes: 3
      });
      const top = spear(.84);
      for (let j = 0; j < 5; j++) g.bow(top, add2(top, flat(j * 1.3, .008, .03)), add2(top, flat(j * 1.3 + .2, .02 + .015 * noise(j, 18), .05 + .05 * noise(j, 19))));
      for (const id of sites2) g.site(id, .5);
    })
  };
  Math.PI;
  var tau14 = 2 * Math.PI;
  var golden6 = 2.39996;
  var alderTrunk = [ [ 0, 0, 0 ], [ .012, .16, .01 ], [ -.006, .36, 0 ], [ .02, .58, -.02 ], [ .045, .84, -.03 ], [ .06, 1.08, -.05 ], [ .085, 1.28, -.07 ] ];
  var alderLimbs = [ [ .3, 2.7, .48, .12, 1 ], [ .42, .45, .52, .3, 2 ], [ .54, 4.2, .36, .4, 1 ], [ .64, 1.5, .42, .48, 2 ], [ .76, 5.6, .3, .58, 2 ], [ .87, 3.4, .22, .7, 0 ] ];
  function alderLeaf(g, base2, dir, L, {roll: roll = 0, cup: cup2 = .18, droop: droop = .3, veins: veins = 6} = {}) {
    dir = norm(dir);
    const c0 = cross2(dir, UP);
    let side2 = Math.hypot(...c0) < .15 ? [ 1, 0, 0 ] : norm(c0), up2 = cross2(side2, dir);
    [side2, up2] = [ add2(mul(side2, Math.cos(roll)), mul(up2, Math.sin(roll))), sub(mul(up2, Math.cos(roll)), mul(side2, Math.sin(roll))) ];
    const W = L * .4, P = L * .17, B = L - P;
    const at = (x, y) => sum(base2, mul(dir, x), mul(side2, y), mul(up2, cup2 * y * y / W - droop * Math.pow(Math.max(0, x - P), 2) / L));
    const edge2 = th => {
      const c = Math.cos(th), s = Math.sin(th), z = 1 + .025 * Math.cos(16 * th);
      const x = B * (.5 + .5 * c) - B * .07 * Math.exp(-Math.pow(s / .22, 2)) * Math.max(0, c);
      return [ P + B * .5 + (x - B * .5) * z, W * s * (.68 + .32 * c) * z ];
    };
    g.path([ base2, at(P, 0) ]);
    const rim = g.curve(t => at(...edge2(Math.PI + t * tau14)));
    const mid = g.curve(t => at(P + t * B * .9, 0));
    for (let i = 0; i < veins; i++) {
      const th = 2.6 - 1.95 * i / (veins - 1);
      for (const o of [ -1, 1 ]) {
        const [mx, my] = edge2(o * th), xs = Math.max(P + B * .04, mx - B * .2);
        g.bow(at(xs, 0), at((xs + mx) / 2 + B * .03, my * .5), at(mx - B * .015, my * .92));
      }
    }
    return {
      mid: mid,
      rim: rim
    };
  }
  function catkin(g, top, sway, L, R, seed2) {
    const s = flat(sway, L * .14);
    const ax = spline([ top, add2(top, [ s[0] * .5, -L * .3, s[2] * .5 ]), add2(top, [ s[0], -L * .66, s[2] ]), add2(top, [ s[0] * .7, -L, s[2] * .7 ]) ]);
    const fr = frames(ax), r = t => R * Math.pow(Math.sin(Math.PI * (.05 + .9 * t)), .45) * (1 - .3 * t);
    const turns = 4 + 1.5 * noise(seed2, 1);
    const ring2 = (t, a, k = 1) => {
      const [u, v] = fr(t);
      return sum(ax(t), mul(u, k * r(t) * Math.cos(a)), mul(v, k * r(t) * Math.sin(a)));
    };
    const ids2 = [ 1, -1 ].map(k => g.curve(t => ring2(t, k * t * tau14 * turns + seed2)));
    for (let j = 0; j < 11; j++) g.dot(ring2((j + .5) / 11, j * golden6 + seed2, 1.2), .3 + .25 * noise(j, seed2));
    return ids2[0];
  }
  function alderCone(g, top, axis2, L, seed2) {
    axis2 = norm(axis2);
    const R = L * .4;
    const at = (s, a, k = 1) => around(add2(top, mul(axis2, L * s)), axis2, k * R * Math.pow(Math.sin(Math.PI * (.06 + .88 * s)), .65), a);
    const id = g.curve(t => at(t, seed2 + t * 2.4));
    g.curve(t => at(t, seed2 + Math.PI + t * 2.4));
    g.curve(t => at(t, seed2 + 1.6 - t * 2.4));
    g.curve(t => at(.5, t * tau14, 1.04));
    for (let j = 0; j < 9; j++) g.dot(at(.15 + .7 * j / 8, seed2 + j * golden6, 1.08), .4);
    return id;
  }
  function alderShoot(g, f, u, a, L, rise2) {
    const p2 = f(u), d = norm(add2(flat(a), [ 0, rise2, 0 ])), tip = add2(p2, mul(d, L)), c = sum(p2, mul(d, L * .5), [ 0, L * .14, 0 ]);
    g.bow(p2, c, tip);
    return {
      tip: tip,
      d: norm(sub(tip, c)),
      a: a
    };
  }
  function alderEnd(g, e, kind, j, i, level2, sites2) {
    if (kind === 2 && j !== 1) {
      const n = 2 + (i + j) % 3;
      for (let c = 0; c < n; c++) {
        const sway = e.a + (c - (n - 1) / 2) * 1.1 + .4 * noise(c, i + j), top = add2(e.tip, flat(sway, .014, -.01));
        g.bow(e.tip, add2(e.tip, flat(sway, .01, .003)), top);
        sites2.cat.push(catkin(g, top, sway, .12 + .08 * noise(c, i * 3 + j), .0105, i * 5 + j * 2 + c));
      }
      if (j === 0) for (const o of [ -1, 1 ]) bell(g, sub(e.tip, mul(e.d, .035 + .012 * o)), add2(UP, flat(e.a + o * 1.2, .5)), .022, .006, {
        ribs: 4,
        closed: true,
        rings: [ .5 ],
        stamens: 0,
        seed: i + o
      });
      return;
    }
    if (kind === 1) {
      if (j % 2) return;
      const n = 2 + (i + j) % 2;
      for (let c = 0; c < n; c++) {
        const sway = e.a + (c - (n - 1) / 2) * 1.4, top = add2(e.tip, flat(sway, .022, -.03));
        g.bow(e.tip, add2(e.tip, flat(sway, .016, -.004)), top);
        sites2.cone.push(alderCone(g, top, add2(flat(sway, .35), [ 0, -1, 0 ]), .036 + .01 * noise(c, i + j), c + i));
      }
      return;
    }
    sites2.leaf.push(alderLeaf(g, e.tip, add2(e.d, [ 0, .2, 0 ]), (level2 === 2 ? .13 : .11) + .03 * noise(i, j), {
      roll: j % 2 ? .35 : -.35,
      veins: level2 === 2 ? 6 : 4
    }).mid);
  }
  var wetlandForms = {
    "alder-catkins": sculpture("Alder catkins", [ "Two rounded leaves open on a bent shoot.", "Branches fork above the short trunk.", "Long catkins hang in pairs at the branch tips." ], "https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/british-trees/a-z-of-british-trees/alder/", function alder(g, level2) {
      if (!level2) {
        const shoot = spline([ [ 0, 0, 0 ], [ -.025, .07, .01 ], [ .015, .15, 0 ], [ -.005, .23, -.01 ], [ .02, .29, -.015 ] ]);
        tube2(g, shoot, t => .007 * (1 - .4 * t), 3, {
          twist: .8
        });
        for (const t of [ .3, .62 ]) collar(g, shoot, t, .009, {
          wob: .1,
          lobes: 3
        });
        const a = alderLeaf(g, shoot(.62), [ -.8, .55, .25 ], .13, {
          roll: -.3,
          veins: 5
        });
        const b = alderLeaf(g, shoot(1), [ .7, .7, -.2 ], .15, {
          roll: .25,
          veins: 5
        });
        const bud = bell(g, add2(shoot(.3), [ .008, .003, 0 ]), [ .6, 1, .1 ], .03, .009, {
          ribs: 4,
          closed: true,
          rings: [ .5 ],
          stamens: 0,
          seed: 2
        });
        for (const id of [ b.mid, a.mid, bud.ribs[0] ]) g.site(id, .6);
        return;
      }
      const G = level2 === 1 ? scaled(g, .62) : g;
      const trunk = spline(alderTrunk), tr = t => .046 * (1 - .8 * t) + .022 * Math.pow(1 - t, 10);
      tube2(G, trunk, tr, level2 === 1 ? 4 : 6, {
        twist: 1.3
      });
      for (const t of [ .1, .22, .38, .5 ].slice(0, level2 + 2)) collar(G, trunk, t, tr(t) * 1.1, {
        wob: .1,
        lobes: 4,
        phase: t * 9
      });
      for (let i = 0; i < [ 0, 4, 7 ][level2]; i++) {
        const a = i * golden6 + .4, p2 = trunk(.06 + .06 * noise(i, 2)), foot2 = flat(a, .14 + .1 * noise(i, 3));
        const f = cubic(add2(p2, flat(a, tr(.05) * .8)), add2(p2, flat(a, .06, -.01)), add2(foot2, [ 0, .06, 0 ]), foot2);
        if (i < 3) tube2(G, f, t => .011 * (1 - .55 * t), 2, {
          twist: .5
        }); else G.curve(f);
        for (const o of [ -.5, .5 ]) G.bow(foot2, add2(foot2, flat(a + o, .02, .004)), add2(foot2, flat(a + o * 1.4, .045)));
      }
      if (level2 === 2) for (let i = 0; i < 24; i++) {
        const t = .08 + .55 * noise(i, 4);
        G.dot(around(trunk(t), tangent(trunk, t), tr(t) * 1.04, noise(i, 5) * tau14), .28);
      }
      const sites2 = {
        cat: [],
        cone: [],
        leaf: [],
        tip: []
      };
      (level2 === 1 ? [ 0, 1, 3, 5 ] : [ 0, 1, 2, 3, 4, 5 ]).forEach(i => {
        const [t, a, L0, rise2, kind0] = alderLimbs[i], L = L0 * (level2 === 1 ? .85 : 1), kind = level2 === 1 ? 0 : kind0;
        const p2 = trunk(t), d = flat(a);
        const f = spline([ p2, sum(p2, mul(d, L * .3), [ 0, L * rise2 * .32, 0 ]), sum(p2, mul(d, L * .66), [ 0, L * rise2 * .6, 0 ]), sum(p2, mul(d, L), [ 0, L * (rise2 * .72 - .07), 0 ]) ]);
        sites2.tip.push(tube2(G, f, u => tr(t) * .42 * (1 - .75 * u), i < 4 ? 3 : 2, {
          twist: .6
        })[0]);
        const ends = [ {
          tip: f(1),
          d: tangent(f, 1),
          a: a
        } ];
        (level2 === 1 ? [ .5, .85 ] : [ .42, .68, .9 ]).forEach((u, j) => ends.push(alderShoot(G, f, u, a + (j % 2 ? .85 : -.85) * (1 + .2 * noise(i, j)), L * (.34 - .07 * j), .25 + .15 * j)));
        ends.forEach((e, j) => alderEnd(G, e, kind, j, i, level2, sites2));
      });
      const top = trunk(1), Tt = tangent(trunk, 1);
      for (const o of [ -1, 1 ]) sites2.leaf.push(alderLeaf(G, top, add2(Tt, flat(o > 0 ? .8 : 3.9, .9)), .1, {
        roll: o * .4,
        veins: level2 === 2 ? 5 : 4
      }).mid);
      if (level2 === 2) for (let c = 0; c < 2; c++) {
        const sway = c * 2.6 + .3, tp = add2(top, flat(sway, .012, -.008));
        G.bow(top, add2(top, flat(sway, .009, .004)), tp);
        sites2.cat.push(catkin(G, tp, sway, .1 + .04 * c, .009, 40 + c));
      }
      for (const id of [ ...sites2.cat, ...sites2.cone, ...sites2.leaf ]) G.site(id, .62);
      for (const id of sites2.tip) G.site(id, .9);
    })
  };
  var TAU4 = Math.PI * 2;
  var clamp = t => Math.max(0, Math.min(1, t));
  function carrier(name, description, motion, {duration: duration, lift: lift}) {
    return {
      name: name,
      description: description,
      motion: motion,
      duration: duration,
      lift: lift,
      themes: [ "nature-forms" ]
    };
  }
  function pen2(ctx) {
    function path2(points, alpha = 1) {
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.stroke();
      ctx.restore();
    }
    return {
      path: path2,
      curve: function curve2(f, alpha, samples = 26) {
        path2(Array.from({
          length: samples + 1
        }, (_, i) => f(i / samples)), alpha);
      },
      oval: function oval5(x, y, rx, ry, angle2 = 0, alpha = 1) {
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, angle2, 0, TAU4);
        ctx.stroke();
        ctx.restore();
      },
      dot: function dot3(x, y, r = .73, alpha = 1) {
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU4);
        ctx.fill();
        ctx.restore();
      }
    };
  }
  function naturePath(A, B, t, form3) {
    if (form3.route) return form3.route(A, B, t, form3);
    if (t <= 0) return A.slice(0, 2);
    if (t >= 1) return B.slice(0, 2);
    const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy);
    const h = Math.max(-38, Math.min(64, d * form3.lift));
    return [ A[0] + dx * t, A[1] + dy * t - h * Math.sin(Math.PI * t) ];
  }
  function drawNatureCarrier(ctx, form3, {A: A, B: B, at: at, x: x, y: y, angle: angle2, time: time, phase: phase, progress: progress, reduced: reduced, ink: ink2}) {
    const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1;
    // Streams stay narrow, and narrower still between close neighbours.
    const slim = .45 * Math.max(.6, Math.min(1, d / 220));
    const offset4 = (t, across = 0) => {
      const [x2, y2] = at(clamp(t)), s = across * slim;
      return [ x2 - dy / d * s, y2 + dx / d * s ];
    };
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = ink2;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.lineWidth = 1;
    const edge2 = pen2(ctx);
    if (form3.showRouteGuide !== false) for (let i = 0; i <= 40; i++) {
      const [px, py] = at(i / 40);
      edge2.dot(px, py, .58, .33);
    }
    if (form3.motion === "edge") form3.draw({
      g: edge2,
      at: offset4,
      mark: (f, opacity) => edge2.curve(t => offset4(...f(t)), opacity),
      time: time,
      phase: phase,
      progress: progress,
      reduced: reduced,
      distance: d
    }); else {
      ctx.translate(x, y);
      ctx.rotate(angle2);
      const scale3 = Math.max(.68, Math.min(1.5, d / 150));
      ctx.scale(scale3, scale3);
      ctx.lineWidth = .84;
      form3.draw({
        g: pen2(ctx),
        time: time,
        phase: phase,
        progress: progress,
        reduced: reduced,
        distance: d,
        angle: angle2,
        facing: dx < 0 ? -1 : 1
      });
    }
    ctx.restore();
  }
  var natureConnectors = {
    "ebb-channel": carrier("Ebb channel", "Tidal channels divide around a bare sandbar and meet again downstream.", "edge", {
      duration: 6.3,
      lift: .09
    })
  };
  var {sin: sin9, cos: cos9, PI: PI9, abs: abs2, min: min2, max: max3, exp: exp, pow: pow2, floor: floor2, hypot: hypot, atan2: atan2} = Math;
  var TAU5 = 2 * PI9;
  var span = (u, a, b) => clamp((u - a) / (b - a));
  var smooth = t => t * t * (3 - 2 * t);
  var ease2 = (u, a, b) => smooth(span(u, a, b));
  var bell2 = (u, a, b) => sin9(PI9 * span(u, a, b));
  var lerp4 = (a, b, t) => a + (b - a) * t;
  var mix7 = (p2, q, t) => [ lerp4(p2[0], q[0], t), lerp4(p2[1], q[1], t) ];
  var frac = x => x - floor2(x);
  var travel = (a, b, curve2 = smooth) => u => u <= a ? 0 : u >= b ? 1 : curve2((u - a) / (b - a));
  var advance = (rest, shape) => (u, {reduced: reduced = false} = {}) => clamp(shape(clamp(reduced ? rest : u)));
  var pinned = f => (A, B, t, form3) => t <= 0 ? A.slice(0, 2) : t >= 1 ? B.slice(0, 2) : f(A, B, t, form3);
  function strip({at: at, phase: phase, progress: progress = 0, reduced: reduced = false}, rest, duration) {
    const u = reduced ? rest : clamp(phase ?? progress);
    const A = at(0), B = at(1);
    const dx = B[0] - A[0], dy = B[1] - A[1], d = hypot(dx, dy) || 1;
    const ex = dx / d, ey = dy / d, nx = -ey, ny = ex;
    return {
      u: u,
      p: progress,
      reduced: reduced,
      d: d,
      A: A,
      B: B,
      seconds: u * duration,
      down: ny >= 0 ? 1 : -1,
      dir: ex >= 0 ? 1 : -1,
      ang: atan2(ey, ex),
      P: (x, s = 0) => at(x / d, s),
      C: (x, s = 0) => [ A[0] + ex * x + nx * s, A[1] + ey * x + ny * s ]
    };
  }
  travel(.12, .8, t => t - .7 * sin9(TAU5 * 5 * t) / (TAU5 * 5));
  var ebbFront = travel(.16, .66);
  travel(0, .84, t => t * (1.3 - .3 * t));
  travel(.28, .7, t => 1 - pow2(1 - t, 1.45));
  travel(.08, .72, t => t * t * (1.6 - .6 * t));
  travel(.08, .9, t => {
    const x = t * 5, k = min2(4, floor2(x)), f = x - k;
    return (k + (1 - exp(-5 * f)) * smooth(min2(1, f / .12)) / (1 - exp(-5))) / 5;
  });
  travel(.2, .8, t => t);
  travel(.34, .84);
  travel(.16, .86);
  travel(.12, .8, t => t - .6 * sin9(4 * PI9 * t) / (4 * PI9));
  travel(.14, .86);
  travel(.18, .84);
  travel(.22, .86, t => t + .04 * sin9(TAU5 * t));
  pinned((A, B, t, form3) => {
    const dx = B[0] - A[0], dy = B[1] - A[1], d = hypot(dx, dy);
    const h = max3(-38, min2(64, d * (form3?.lift ?? .13)));
    return [ A[0] + dx * t, A[1] + dy * t - h * sin9(PI9 * t) + min2(16, d * .05) * sin9(3 * PI9 * t) * sin9(PI9 * t) ];
  });
  pinned((A, B, t) => {
    const dx = B[0] - A[0], dy = B[1] - A[1], d = hypot(dx, dy);
    return [ A[0] + dx * t, A[1] + dy * t + min2(46, d * .16) * sin9(PI9 * pow2(t, 1.35)) ];
  });
  var motionPass = {
    "ebb-channel": {
      draw: function ebbChannel(args) {
        const {g: g, at: at, mark: mark2} = args, S = strip(args, .62, 6.3), {u: u, seconds: seconds} = S, p2 = args.progress ?? ebbFront(u);
        const outer = t => 16 * sin9(PI9 * t) * (1 - .29 * cos9(6 * t));
        const bar = t => 5 * sin9(PI9 * t) * (.9 + .1 * cos9(PI9 * t));
        const clock = args.elapsed ?? u;
        const tail = ease2(clock, .68, .94);
        const level2 = ease2(clock, .1, .45);
        const flow = ease2(clock, .14, .3) * (1 - ease2(clock, .94, 1));
        const exposed = ease2(clock, .3, .6);
        const box = v => Math.min(1, Math.max(0, v));
        const open = t => box((p2 - t) / .18 + p2) * box((t - tail) / .18 + 1 - tail);
        const span3 = (f, alpha) => {
          if (p2 - tail > .004) mark2(v => f(tail + (p2 - tail) * v), alpha);
        };
        for (const s of [ -1, 1 ]) {
          span3(t => [ t, s * outer(t) * open(t) ], .75);
          span3(t => [ t, s * (outer(t) - (outer(t) - bar(t)) * .45 * level2) * open(t) ], .3 * level2);
          span3(t => [ t, s * bar(t) * lerp4(.35, 1, exposed) * open(t) ], .22 + .53 * exposed);
          for (let i = 0; i < 5; i++) {
            const t = .18 + i * .145, f = sin9(PI9 * t) * open(t);
            if (f < .05) continue;
            const rill = [ at(t, s * 14 * f), at(t - .04, s * 24 * f), at(t - .05, s * 27 * f) ];
            g.path(rill, .43 * open(t));
            const q = frac(u * 1.5 + i * .23), seep = level2 * (1 - q) * .8 * open(t);
            if (seep > .05) g.dot(...mix7(rill[2], rill[1], q), .55, seep);
          }
          for (const lane2 of [ .35, .65 ]) {
            const center = t => s * (bar(t) + (outer(t) - bar(t)) * lane2) * open(t);
            for (let k = 0; k < 6; k++) {
              const t = frac(k / 6 + u * 2.2 + lane2 * .37);
              if (t > p2 || t < tail || flow < .02) continue;
              const len = .02 + .025 * (1 - sin9(PI9 * t));
              g.path([ at(t - len, center(t - len)), at(t - len / 2, center(t - len / 2)), at(t, center(t)) ], flow * .75 * pow2(sin9(PI9 * t), .3));
            }
          }
          const head = flow * (.6 + .4 * sin9(seconds * 9 + s)) * (1 - ease2(tail, .02, .1));
          g.path([ at(.08, s * .5), at(.13, s * 4), at(.15, s * 7) ], .6 * head * ease2(p2, .08, .16));
          const merge = ease2(p2, .85, .95) * flow * (.6 + .4 * ease2(tail, .4, .85)), [ex, ey] = at(.9, s * 3), spin = s * seconds * 5;
          if (merge > .02) g.curve(v => [ ex + 2.2 * cos9(spin + v * 1.6 * PI9), ey + 2.2 * sin9(spin + v * 1.6 * PI9) ], .6 * merge, 12);
        }
        if (exposed > .4) for (let t = .3; t < .71; t += .08) {
          const w = bar(t) * .7 * open(t);
          if (w > .3) g.path([ at(t, -w), at(t + .01, 0), at(t, w) ], .35 * ease2(exposed, .4, .9) * open(t));
        }
      },
      advance: advance(.62, ebbFront)
    }
  };
  var {PI: PI10, sin: sin10, cos: cos10, sqrt: sqrt2, abs: abs3, min: min3, max: max4, hypot: hypot2, exp: exp2, floor: floor3} = Math;
  var TAU6 = PI10 * 2;
  var mix8 = (a, b, t) => a + (b - a) * t;
  var smooth2 = t => t * t * (3 - 2 * t);
  var span2 = (u, a, b) => clamp((u - a) / (b - a));
  var ease3 = (u, a, b) => smooth2(span2(u, a, b));
  var swell = t => max4(0, sin10(PI10 * t));
  var frac2 = t => t - floor3(t);
  var jitter = i => frac2(sin10(i * 81.39 + 32.17) * 48611.73);
  function plane({g: g, at: at, distance: distance}) {
    const a = at(0), b = at(1);
    const scale3 = max4(.48, min3(1.25, distance / 165));
    const sign = b[0] >= a[0] ? 1 : -1;
    const P = (t, y = 0) => at(clamp(t), y * scale3 * sign);
    const curve2 = (f, alpha = 1, n = 32) => g.curve(t => P(...f(t)), clamp(alpha), n);
    return {
      P: P,
      line: (points, alpha = 1) => g.path(points.map(point2 => P(...point2)), clamp(alpha)),
      curve: curve2,
      point: (t, y, radius = .7, alpha = 1) => g.dot(...P(t, y), radius * scale3, clamp(alpha)),
      ellipse: (t, y, rx, ry, alpha = 1, start = 0, end = TAU6) => curve2(q => {
        const a2 = mix8(start, end, q);
        return [ t + rx * cos10(a2), y + ry * sin10(a2) ];
      }, alpha, 24),
      trace: (from, to, f, alpha, n = 26) => {
        if (to > from + .001) curve2(q => {
          const x = mix8(from, to, q);
          return [ x, f(x, q) ];
        }, alpha, n);
      }
    };
  }
  var processExpansion = {
    "process-braided-meltwater": function process(name, description, duration, rest, draw, lift = 0, customRoute) {
      const advance2 = (u, {reduced: reduced = false} = {}) => ease3(reduced ? rest : u, .06, .94);
      return {
        name: name,
        description: description,
        motion: "edge",
        duration: duration,
        lift: lift,
        themes: [ "nature-forms", "expanded-connectors" ],
        advance: advance2,
        route: customRoute,
        draw(args) {
          const u = args.reduced ? rest : clamp(args.phase ?? args.progress ?? rest);
          draw({
            ...plane(args),
            u: u,
            p: advance2(u)
          });
        }
      };
    }("Braided Meltwater", "Meltwater leaves the source, braids around gravel bars and drains into the far end.", 9, .5, function braided({trace: trace4, line: line, point: point, ellipse: ellipse, u: u}) {
      const front = ease3(u, .03, .4), tail = ease3(u, .5, .88);
      const melt = 1 - .6 * ease3(u, .06, .55) + .6 * ease3(u, .88, 1);
      const open = x => clamp((front - x) / .22) * clamp((x - tail) / .22 + 1 - tail);
      const bank = (x, s, i) => s * open(x) * (swell(x) * (13 + 4 * sin10(x * 18)) * (i / 3) + 2.5 * swell(x * 1.7 % 1));
      const ice = Array.from({
        length: 7
      }, (_, i) => {
        const a = i * TAU6 / 6, r = .75 + .25 * jitter(i + 3);
        return [ .04 + .034 * melt * r * cos10(a), 10 * melt * r * sin10(a) ];
      });
      line(ice, .8);
      line([ ice[0], ice[2], ice[4] ], .35);
      if (tail < .999) for (const s of [ -1, 1 ]) for (let i = 1; i <= 3; i++) trace4(tail, front, x => bank(x, s, i), .85 - .11 * i);
      for (const [c, width] of [ [ .31, .15 ], [ .52, .21 ], [ .76, .12 ] ]) {
        const bar = ease3(front, c + width / 2, c + width / 2 + .12) * (1 - ease3(tail, c - width / 2, c + width / 2));
        if (!bar) continue;
        for (const s of [ -1, 1 ]) trace4(c - width / 2, c + width / 2, (x, q) => 3 * sin10(x * 16) + s * 4.7 * swell(q) * bar, .65 * bar);
        line([ [ c - width * .38, 3 * sin10((c - width * .38) * 16) ], [ c + width * .2, 3 * sin10((c + width * .2) * 16) ] ], .28 * bar);
      }
      const drops = 28, crossing = .32;
      for (let i = 0; i < drops; i++) {
        const release = .05 + .42 * i / drops, age = u - release;
        if (age < 0) continue;
        const travelled = age / crossing, lane = (.25 + .6 * jitter(i)) * (i % 2 ? 1 : -1);
        if (travelled < 1) {
          const x = front < 1 ? Math.min(travelled, front - .012 * (1 + jitter(i + 9))) : travelled;
          if (x > tail + .01) point(x, bank(x, 1, 3) * lane, .62 + .25 * (i % 3), .95);
          continue;
        }
        const settle = (age - crossing) / .12;
        if (i % 2 || settle > 1) continue;
        ellipse(1, 0, .012 + .028 * settle, 2 + 7 * settle, .6 * (1 - settle), PI10 / 2, PI10 * 1.5);
      }
      const drain = ease3(u, .72, .92);
      if (drain > 0 && drain < 1) for (let k = 0; k < 2; k++) {
        const t = (drain * 2 + k * .5) % 1;
        ellipse(1, 0, .015 + .045 * t, 3 + 11 * t, .55 * (1 - t) * swell(drain), PI10 / 2, PI10 * 1.5);
      }
    }, .04)
  };
  var {sin: sin11, cos: cos11, PI: PI11, abs: abs4, min: min4, max: max5, exp: exp3, pow: pow3, floor: floor4, hypot: hypot3, atan2: atan22, acos: acos, round: round2} = Math;
  var TAU7 = 2 * PI11;
  var span3 = (u, a, b) => clamp((u - a) / (b - a));
  var smooth3 = t => t * t * (3 - 2 * t);
  var frac3 = x => x - floor4(x);
  var travel2 = (a, b, curve2 = smooth3) => u => u <= a ? 0 : u >= b ? 1 : curve2((u - a) / (b - a));
  function strides(n, a, b, duty, curve2 = smooth3) {
    return u => {
      const x = span3(u, a, b) * n, k = min4(n - 1, floor4(x)), f = x - k, q = min4(1, f / duty);
      return {
        p: (k + curve2(q)) / n,
        k: k,
        f: f,
        q: q,
        moving: u > a && u < b && f < duty
      };
    };
  }
  var pinned2 = f => (A, B, t, form3) => t <= 0 ? A.slice(0, 2) : t >= 1 ? B.slice(0, 2) : f(A, B, t, form3);
  var chord = (A, B) => {
    const dx = B[0] - A[0], dy = B[1] - A[1];
    return {
      dx: dx,
      dy: dy,
      d: hypot3(dx, dy)
    };
  };
  Array.from({
    length: 65
  }, (_, i) => {
    const a = 2.3 * i / 64;
    let s = 0;
    for (let j = 0; j < 32; j++) s += cos11(a * cos11(PI11 * (j + .5) / 32));
    return [ a, s / 32 ];
  });
  strides(5, .14, .86, 1, f => f < .5 ? .5 * smooth3(f / .5) : .5 + .5 * smooth3((f - .5) / .5));
  strides(4, .14, .84, .6);
  strides(5, .16, .84, .45, f => 1 - pow3(1 - f, 2.6));
  pinned2((A, B, t) => {
    const {dx: dx, dy: dy, d: d} = chord(A, B), h = min4(26, d * .11), hop = min4(9, d * .045);
    return [ A[0] + dx * t, A[1] + dy * t - h * sin11(PI11 * t) - hop * abs4(sin11(5 * PI11 * t)) ];
  });
  travel2(.2, .82, t => t * (.6 + .4 * t));
  strides(5, .12, .58, .5);
  travel2(.64, .78, t => t);
  pinned2((A, B, t) => {
    const {dx: dx, dy: dy, d: d} = chord(A, B), h = min4(44, d * .2);
    return [ A[0] + dx * t, A[1] + dy * t - h * pow3(max5(0, sin11(PI11 * span3(t, .2, .9))), .75) ];
  });
  pinned2((A, B, t) => {
    const {dx: dx, dy: dy, d: d} = chord(A, B), f = frac3(3 * t), h = min4(24, d * .1), dip = min4(9, d * .04);
    return [ A[0] + dx * t, A[1] + dy * t + (f < .5 ? dip : h) * sin11(TAU7 * f) ];
  });
  strides(6, .14, .86, .62, t => t);
  pinned2((A, B, t) => {
    const {dx: dx, dy: dy, d: d} = chord(A, B), h = min4(16, d * .07);
    return [ A[0] + dx * t, A[1] + dy * t - h * .4 * sin11(PI11 * t) - h * abs4(sin11(6 * PI11 * t)) ];
  });
  strides(4, .14, .78, .32, f => (1 - exp3(-5 * f)) / (1 - exp3(-5)));
  pinned2((A, B, t) => {
    const {dx: dx, dy: dy, d: d} = chord(A, B), f = frac3(3 * t), h = min4(28, d * .12), b = min4(10, d * .05);
    const rise2 = f < .7 ? smooth3(f / .7) : 1 - smooth3((f - .7) / .3);
    return [ A[0] + dx * t, A[1] + dy * t - h * sin11(PI11 * t) - b * rise2 ];
  });
  travel2(.14, .84, t => t - .9 * sin11(TAU7 * 6 * t) / (TAU7 * 6));
  strides(3, .16, .8, .5);
  var {sin: sin12, cos: cos12, PI: PI12, abs: abs5} = Math;
  var golden7 = 2.399963;
  function axis(g, points, radius, strands = 9, furrows = 0) {
    const f = spline(points);
    const r = t => radius * (.094 + .65 * (1 - t) ** .83 + .256 * (1 - t) ** 9);
    const ids2 = tube2(g, f, r, strands, {
      twist: .27
    });
    if (furrows) {
      const frame3 = frames(f);
      for (let j = 0; j < furrows; j++) {
        const a = j * golden7, start = .59 * noise(j, 8), length = .14 + .27 * noise(j, 11);
        g.curve(u => {
          const t = start + length * u, [n, b] = frame3(t), theta = a + .15 * Math.sin(t * 13 + j) + u * .12;
          return sum(f(t), mul(n, r(t) * 1.01 * Math.cos(theta)), mul(b, r(t) * 1.01 * Math.sin(theta)));
        });
      }
    }
    return {
      f: f,
      r: r,
      ids: ids2
    };
  }
  function bough2(g, points, r, ribs = 4) {
    const f = spline(points);
    const ids2 = tube2(g, f, t => r * (.08 + .92 * (1 - t) ** 1.2), ribs, {
      twist: .34
    });
    g.site(ids2[0], .78);
    return f;
  }
  function limb2(g, p2, a, L, rise2, dip = 0, r = .085, ribs = 4) {
    return bough2(g, [ p2, add2(p2, flat(a, L * .27, rise2 * .26 - dip)), add2(p2, flat(a - .12, L * .68, rise2 * .7 - dip * .55)), add2(p2, flat(a + .07, L, rise2)) ], r, ribs);
  }
  function roots(g, f, n, spread2, radius, twist = 0) {
    for (let i = 0; i < n; i++) {
      const a = twist + i * golden7, L = spread2 * (.61 + .47 * noise(i, 10));
      const p2 = add2(f(.035 + .025 * noise(i, 5)), flat(a, radius * .7));
      const toe = flat(a + .15, L, .008);
      limb2(g, p2, a, L * .89, -p2[1] + .016, 0, radius * (.31 + .12 * noise(i, 7)), 3);
      for (const s of [ -1, 1 ]) g.bow(flat(a, L * .62, .035), flat(a + s * .16, L * .84, .036), add2(toe, flat(a + s * 1.3, L * .24)));
    }
  }
  function needles(g, p2, a, L, count = 9, rise2 = .12, rake = .24) {
    const d = flat(a, L, rise2), q = add2(p2, d), middle2 = g.bow(p2, add2(p2, mul(d, .52)), q);
    for (let i = 1; i <= count; i++) {
      const t = i / (count + 1), start = lerp3(p2, q, t);
      const width = L * rake * (.33 + .67 * Math.sin(Math.PI * t)) * (1 - .38 * t);
      for (const s of [ -1, 1 ]) {
        const tip = add2(start, flat(a + s * .98, width, width * (.16 + .26 * t)));
        g.bow(start, lerp3(start, tip, .55), tip);
      }
    }
    g.site(middle2, .84);
  }
  function seedling(g, direction, flavor = "needle") {
    const f = spline([ [ 0, 0, 0 ], flat(direction - .3, .025, .22), flat(direction, .1, .52) ]);
    tube2(g, f, t => .018 * (1 - .7 * t), 3);
    for (const [t, a] of [ [ .44, direction - 1.3 ], [ .67, direction + 1.2 ], [ .89, direction - .7 ] ]) if (flavor === "needle") needles(g, f(t), a, .16, 4, .045); else g.site(g.leaf(f(t), add2(f(t), flat(a, .19, .06)), .067, .038, .021), .74);
  }
  function fan2(g, p2, a, size, length) {
    const d = flat(a, length, .11 * length), off = flat(a + Math.PI / 2, size), q = add2(p2, d);
    const at = t => sum(q, mul(off, Math.sin((t - .5) * 2.52)), add2(mul(d, (Math.cos((t - .5) * 2.52) - .74) * 1.08), [ 0, .032 * Math.cos(4 * t), 0 ]));
    g.path([ p2, lerp3(p2, q, .55), q ]);
    g.site(g.curve(t => at(t)), .76);
    for (let i = 0; i < 5; i++) g.bow(p2, lerp3(p2, at(i / 4), .53), at(i / 4));
  }
  var groveExpansion = {
    "grove-lebanon-terraces": sculpture("Cedar of Lebanon terraces", [ "A short shoot lifts two open sprays.", "Four long limbs flatten into distinct layers.", "Wide needle fans overlap on separated terraces below a flat crown." ], null, function lebanonCedar(g, level2) {
      if (!level2) return seedling(g, 1.52);
      const H = level2 === 2 ? 2.84 : 1.38, R = level2 === 2 ? .29 : .1;
      const trunk = axis(g, [ [ 0, 0, 0 ], [ -.09, H * .3, .06 ], [ .12, H * .66, -.06 ], [ .42, H * .92, -.16 ], [ .81, H, -.24 ] ], R, 13, level2 === 2 ? 26 : 9);
      roots(g, trunk.f, level2 === 2 ? 8 : 4, R * 5.1, R, 1.76);
      for (const [i, [t, a, L]] of [ [ .28, 2.88, 1.66 ], [ .39, 5.8, 1.19 ], [ .49, .6, 1.54 ], [ .6, 3.48, 1.36 ], [ .66, 4.84, .98 ], [ .76, .85, 1.19 ], [ .86, 2.1, .87 ], [ .94, 5.54, .62 ] ].entries()) {
        if (level2 === 1 && i > 3) break;
        const l = L * (level2 === 2 ? 1 : .5), p2 = trunk.f(t);
        const f = limb2(g, p2, a, l, i < 2 ? .02 : .17, .12, R * (.32 - .022 * i), 5);
        for (const [k, s] of [ [ .37, -1 ], [ .56, 1 ], [ .79, -1 ], [ 1, 1 ] ]) {
          const q = f(k), b = a + .62 * s;
          needles(g, q, b, (.45 - .18 * k) * l, level2 === 2 ? 6 : 4, .024, .61);
          if (level2 === 2 && k > .7) needles(g, add2(q, flat(b, .18 * l, .051)), b + .45 * s, .27 * l, 3, .033, .53);
        }
      }
    }),
    "grove-ginkgo-fall": sculpture("Ginkgo fan fall", [ "Two veined fans open on a curved stalk.", "Short side shoots form the first separated fans.", "Fan leaves crowd the branch tips and scatter around the roots." ], "https://www.kew.org/plants/ginkgo-tree", function ginkgo(g, level2) {
      if (!level2) {
        const p2 = [ .05, .46, .03 ];
        g.bow([ 0, 0, 0 ], [ .07, .22, 0 ], p2);
        fan2(g, p2, .65, .11, .12);
        fan2(g, [ .0515, .27, .0107 ], 2.8, .105, .105);
        return;
      }
      const H = level2 === 2 ? 3.37 : 1.58, R = level2 === 2 ? .21 : .088;
      const trunk = axis(g, [ [ 0, 0, 0 ], [ -.09, .38 * H, .02 ], [ .03, .68 * H, -.05 ], [ .19, .91 * H, .01 ], [ .12, H, .12 ] ], R, level2 === 2 ? 12 : 7, level2 === 2 ? 35 : 9);
      roots(g, trunk.f, level2 === 2 ? 8 : 4, R * 4.5, R);
      for (let i = 0; i < (level2 === 2 ? 13 : 6); i++) {
        const t = .26 + i * (level2 === 2 ? .049 : .108), a = i * golden7 + .1, L = (.83 - .31 * t) * (level2 === 2 ? 1 : .54) * (.78 + .47 * noise(i, 4));
        const q = trunk.f(t), f = limb2(g, q, a, L, .29 + .35 * noise(i, 2), .056, R * .29, 4);
        for (const [u, s] of [ [ .28, 1 ], [ .53, -1 ], [ .71, 1 ], [ .91, -1 ], [ 1, 1 ] ]) {
          if (level2 === 1 && u < .6) continue;
          const p2 = f(u), a2 = a + .7 * s, v = add2(p2, flat(a2, L * .35, .13));
          g.bow(p2, lerp3(p2, v, .52), v);
          fan2(g, v, a2 + .15, .075 + .045 * noise(i, u), .13 + .068 * noise(i, u * 6));
          if (level2 === 2 && u > .65) fan2(g, lerp3(p2, v, .55), a2 + s, .096, .13);
        }
      }
      if (level2 === 2) for (let i = 0; i < 33; i++) {
        const a = i * golden7, r = .38 + 1.1 * noise(i, 6);
        g.dot(flat(a, r, .015 + .065 * noise(i, 4)), .51 + .53 * noise(i, 2));
        if (i % 5 === 1) fan2(g, flat(a, r, .03), a + 1, .073, .075);
      }
    }),
    "grove-moss-curtain": sculpture("Cedar moss curtain", [ "A narrow shoot opens loose needle sprays.", "Long, separated branches develop flat fans.", "Thin pendants hang from shaded branches like curtains below an open crown." ], {
      sequoia: "https://www.nps.gov/seki/learn/nature/bigtrees.htm",
      redwood: "https://www.nps.gov/articles/000/coast-redwood.htm",
      spruce: "https://www.nps.gov/redw/learn/nature/plants.htm",
      araucaria: "https://www.kew.org/sites/default/files/2019-02/CITES%20and%20Timber_Second%20Edition.pdf#page=23"
    }.spruce, function mossCedar(g, level2) {
      if (!level2) return seedling(g, 1.8);
      const H = level2 === 2 ? 3.83 : 1.54, R = level2 === 2 ? .34 : .13;
      const trunk = axis(g, [ [ 0, 0, 0 ], [ .05, H * .23, -.04 ], [ .31, H * .42, .09 ], [ .23, H * .68, .17 ], [ .1, H, -.02 ] ], R, level2 === 2 ? 14 : 8, level2 === 2 ? 46 : 13);
      roots(g, trunk.f, level2 === 2 ? 11 : 5, R * 5.3, R, 1.2);
      for (const [i, [t, a, L, dy]] of [ [ .33, 2.59, 1.42, .35 ], [ .47, 4.96, 1.43, .21 ], [ .57, .7, 1.48, .35 ], [ .69, 3.22, 1.24, .38 ], [ .81, 4.72, .89, .32 ], [ .89, 1.85, .69, .25 ] ].entries()) {
        if (level2 === 1 && i > 2) break;
        const l = L * (level2 === 2 ? 1 : .56), f = limb2(g, trunk.f(t), a, l, dy, -.08, R * .31, 5);
        for (const [u, s] of [ [ .38, -1 ], [ .55, 1 ], [ .71, -1 ], [ .87, 1 ], [ 1, -1 ] ]) {
          const b = limb2(g, f(u), a + .9 * s, l * (.39 - .24 * u), .12, .08, R * .11, 4);
          for (const v of u > .65 ? [ .64, 1 ] : [ 1 ]) needles(g, b(v), a + .78 * s, l * .27, 4, -.08, .62);
          if (level2 === 2 && u < .9) for (let j = 0; j < 5; j++) {
            const p2 = b(.21 + .12 * j), A = a + j * .52, D = (.23 + .33 * noise(j, i + u)) * (1 + .18 * (i % 3));
            const trail = t2 => add2(p2, flat(A + .42 * Math.sin(6 * t2 + j), .07 * Math.sin(Math.PI * t2) + .1 * t2, -D * t2));
            g.site(g.curve(trail), .71);
            if (j % 2 === 0) for (const v of [ .36, .6, .78 ]) g.bow(trail(v), add2(trail(v), flat(A, -.057, -.035)), add2(trail(v + .19), flat(A, .05)));
          }
        }
      }
    })
  };
  var {sin: sin13, cos: cos13, PI: PI13, max: max6} = Math;
  var signs = [ -1, 1 ];
  var p = (x, y, z = 0) => [ x, y, z ];
  var pos = ([x, y, z], dx = 0, dy = 0, dz = 0) => [ x + dx, y + dy, z + dz ];
  function creature(name, growth, draw) {
    return {
      ...sculpture(name, growth, null, draw),
      themes: [ "fantasy-specimens" ]
    };
  }
  function oval3(g, center, u, v, w = 0) {
    return g.curve(t => {
      const a = t * TAU3, d = 1 + w * sin13(3 * a + .3);
      return add2(center, add2(mul(u, d * cos13(a)), mul(v, d * sin13(a))));
    });
  }
  function body(g, stations, ribs = 9, hoops = 5, wrinkles = 0) {
    const centers = spline(stations.map(([x, y, z]) => p(x, y, z)));
    const radii = spline(stations.map(([, , , width, height]) => p(width, height)));
    const frame3 = frames(centers);
    const at = (t, a) => {
      const [u, v] = frame3(t);
      const [w, h] = radii(t);
      const ripple4 = 1 + wrinkles * sin13(5 * a + t * 17) * sin13(t * PI13);
      return add2(centers(t), add2(mul(u, max6(.003, w) * cos13(a) * ripple4), mul(v, max6(.003, h) * sin13(a) * ripple4)));
    };
    for (let i = 0; i < ribs; i++) g.curve(t => at(t, i * TAU3 / ribs));
    for (let i = 1; i <= hoops; i++) g.curve(t => at(i / (hoops + 1), t * TAU3));
    return at;
  }
  function eyes2(g, center, radius, spacing = 1.6, ink2 = 1) {
    for (const s of signs) {
      const c = pos(center, .15 * radius, 0, s * radius * spacing);
      const lid = oval3(g, c, p(radius, 0, s * .24 * radius), p(0, .73 * radius, 0));
      g.dot(pos(c, radius * .23, .025 * radius, s * .13 * radius), ink2);
      g.site(lid, .22);
    }
  }
  function membrane(g, a, b, ribs = 7, arch3 = .13, mesh3 = true) {
    const leading = spline(a), trailing = spline(b);
    const at = (t, u) => {
      const point = lerp3(leading(t), trailing(t), u);
      return pos(point, 0, arch3 * sin13(PI13 * t) * sin13(PI13 * u));
    };
    g.curve(leading);
    const edge2 = g.curve(trailing);
    if (mesh3) for (const u of [ .3, .65 ]) g.curve(t => at(t, u));
    for (let i = 1; i <= ribs; i++) {
      const t = i / (ribs + 1);
      g.curve(u => at(t, u));
    }
    g.site(edge2, .74);
    return at;
  }
  function ribbons(g, spine, width, side2 = .5) {
    const at = (t, k) => pos(spine(t), 0, k * width * sin13(PI13 * t) * side2, k * width * sin13(PI13 * t));
    const id = g.curve(spine);
    for (const k of signs) g.curve(t => at(t, k));
    return id;
  }
  function limb3(g, points, width, claws = 0) {
    const f = spline(points);
    const [a, b] = points.slice(-2);
    const ends = norm(sub(b, a));
    const [side2] = basis(ends);
    const ids2 = tube2(g, f, t => width * (.95 - .68 * t), 4);
    const mark2 = g.curve(f);
    for (let i = 0; i < claws; i++) {
      const base2 = add2(b, mul(side2, (i - (claws - 1) / 2) * width * .63));
      g.bow(base2, add2(base2, p(ends[0] * width * .85, .04 + ends[1] * width * .6, ends[2] * width * .85)), add2(base2, p(ends[0] * width * 1.5, .025, ends[2] * width * 1.5)));
    }
    g.site(ids2[0], .88);
    return mark2;
  }
  function scales(g, at, rows, columns, length = .1, spread2 = .21) {
    for (let row = 0; row < rows; row++) {
      const t = .17 + row * .67 / max6(1, rows - 1);
      for (let i = 0; i < columns; i++) {
        const a = (i + row % 2 * .5) * TAU3 / columns;
        g.curve(u => at(t + length * sin13(u * PI13), a + spread2 * (u * 2 - 1)));
      }
    }
  }
  function pebble(g, x, z, r, seed2 = 0) {
    const point = (i, d = 1, h = 0) => add2(p(x, h, z), flat(i * TAU3 / 6, d * r * (.82 + .25 * noise(i, seed2))));
    const lower = Array.from({
      length: 7
    }, (_, i) => point(i % 6, 1, .012));
    const top = Array.from({
      length: 7
    }, (_, i) => pos(point(i % 6, .72, r * (.46 + .11 * noise(i, seed2))), r * .15));
    g.path(lower);
    g.path(top);
    for (let i = 0; i < 6; i += 2) g.path([ lower[i], top[i] ]);
  }
  function surf2(g, x, z, rx, rz, rows = 3) {
    for (let j = 0; j < rows; j++) {
      const r = .55 + .24 * j;
      g.curve(t => {
        const a = TAU3 * (.04 + .93 * t) + j * .28, ripple4 = 1 + .065 * sin13(a * 7 + j);
        return p(x + rx * r * ripple4 * cos13(a), .012 + j * .006, z + rz * r * ripple4 * sin13(a));
      });
    }
  }
  var creatureExpansion = {
    "creature-tide-ray": creature("Lantern tide ray", [ "Two tight wing curls frame the young ray.", "Long fins open around its rounded body.", "Luminous fin rims spread across a wake of ripples." ], function tideRay(g, l) {
      const y = [ .3, .76, 1.36 ][l], w = [ .25, .91, 1.76 ][l], b = [ .24, .44, .74 ][l];
      const torso = body(g, [ [ -b, y, 0, .035, .025 ], [ -b * .49, y, .02, b * .35, b * .2 ], [ b * .25, y - .03, 0, b * .4, b * .23 ], [ b * .66, y - .11, 0, .02, .025 ] ], 7 + l * 2, 3 + l);
      eyes2(g, p(b * .46, y - .026), .037 + .013 * l, 2);
      for (const s of signs) {
        const tip = p(-b * .48, y + w * (s > 0 ? .23 : -.2), w * s);
        const at = membrane(g, [ p(b * .48, y, 0), p(b * .61, y + .13, w * .49 * s), tip ], [ p(-b * .75, y - .07, 0), p(-b * .66, y - .035, w * .58 * s), tip ], 4 + l * 5, .16, l > 0);
        if (l === 2) for (let i = 1; i < 17; i++) g.dot(at(.13 + i * .045, .71), .45 + noise(i, s) * .55);
      }
      const end = p(-b * (l === 2 ? 2.55 : 1.4), y * .61, .3 * l);
      const f = cubic(p(-b, y, 0), p(-b * 1.5, y - .04, .03), pos(end, .19, -.06, .24), end);
      g.site(ribbons(g, f, .047));
      if (l === 2) {
        scales(g, torso, 4, 7, .075, .25);
        surf2(g, -.1, .1, 1.55, .95);
        g.particles(p(-1.08, .46, .2), .65, .26, .49, 30);
      }
    }),
    "creature-bell-jelly": creature("Lace bell jelly", [ "A small hood trails three fine threads.", "The bell opens and its longer threads begin to coil.", "Scalloped ribs hang above a curtain of beaded tentacles." ], function bellJelly(g, l) {
      const h = [ .44, .9, 1.99 ][l], w = [ .22, .48, .84 ][l];
      const scallop2 = (a, t) => 1 + .09 * sin13(a * 7 + t * 1.7) + .04 * cos13(a * 3);
      const cap = (t, a) => {
        const r = w * sin13(PI13 * t * .55) * scallop2(a, t);
        return p(r * cos13(a) + .18 * t * t, h - w * .72 * t * t + .13 * r * sin13(a), r * .8 * sin13(a));
      };
      for (let i = 0; i < 8 + l * 5; i++) {
        const id = g.curve(t => cap(t, TAU3 * i / (8 + l * 5)));
        if (i % 3 === 0) g.site(id, .93);
      }
      for (const t of l === 0 ? [ .47, .98 ] : [ .25, .48, .72, .88, 1 ]) g.curve(u => cap(t, u * TAU3));
      eyes2(g, p(.15, h - w * .53, w * .53), w * .07, 1.2);
      for (let i = 0; i < [ 3, 7, 14 ][l]; i++) {
        const a = i * TAU3 / [ 3, 7, 14 ][l], start = cap(.9, a), length = w * (.8 + .57 * noise(i, 44));
        const strand2 = g.curve(t => pos(start, .17 * sin13(t * 8 + a) * t, -length * t, .16 * cos13(a + t * 5) * t));
        if (l === 2 && i % 2 === 0) for (let j = 1; j < 7; j++) {
          const t = j / 7, q = pos(start, .17 * sin13(t * 8 + a) * t, -length * t, .16 * cos13(a + t * 5) * t);
          oval3(g, q, p(.044, 0, 0), p(0, .022, .012));
        }
        g.site(strand2, .75);
      }
      if (l === 2) {
        const f = cubic(p(.1, h - .36), p(.4, h * .58, .07), p(-.31, .67, .31), p(.29, .29, .64));
        ribbons(g, f, .12);
        g.particles(p(.09, .67, .31), .54, .35, .44, 46);
      }
    }),
    "creature-kettle-crab": creature("Kettle crab", [ "Eye stalks and short legs rise from a smooth shell.", "Two claws open as the shell broadens.", "Uneven claws reach over a plated shell and scattered pebbles." ], function kettleCrab(g, l) {
      const w = [ .24, .53, .83 ][l], y = [ .29, .52, .85 ][l];
      const carapace = body(g, [ [ -w * .75, y, 0, .035, .055 ], [ -w * .52, y + .12, 0, w * .69, w * .32 ], [ w * .27, y + .085, .04, w * .8, w * .34 ], [ w * .58, y, 0, .035, .06 ] ], 8 + l * 2, 4 + l, .1);
      for (const s of signs) {
        const stalk2 = p(w * .52, y + w * (.48 + s * .16), s * w * .34);
        limb3(g, [ p(w * .39, y, s * w * .25), pos(stalk2, -.11, -.08), stalk2 ], w * .052);
        oval3(g, stalk2, p(w * .072, 0, 0), p(0, w * .078, s * w * .02));
        g.dot(pos(stalk2, w * .06, w * .015, s * w * .04), 1);
        for (let i = 0; i < [ 2, 3, 4 ][l]; i++) {
          const x = w * (.34 - i * .33), reach = w * (.89 + i * .19);
          limb3(g, [ p(x, y - .086, s * w * .5), p(x - .13, y + .1, s * reach), p(x - .26, .09, s * (reach + .22)) ], w * (.09 - .009 * i), 2);
        }
        if (l > 0) {
          const claw = p(w * (s > 0 ? 1.48 : 1.09), y + w * (s > 0 ? .58 : .2), s * w * (s > 0 ? .88 : 1.04));
          limb3(g, [ p(w * .32, y, s * w * .48), pos(claw, -w * .48, -w * .21, s * .07), claw ], w * .15);
          const scallop2 = (turn6, bend) => cubic(claw, pos(claw, w * .24, turn6 * w * .28, s * .07), pos(claw, w * .52, turn6 * w * .21, s * .1), pos(claw, w * .66, turn6 * w * bend, s * .03));
          for (const t of signs) for (const k of [ 0, .024, -.032 ]) g.curve(u => pos(scallop2(t, .092)(u), 0, 0, k * sin13(PI13 * u)));
          g.site(g.curve(scallop2(s, .092)), .9);
        }
      }
      if (l === 2) {
        scales(g, carapace, 4, 8, .07, .22);
        for (let i = 0; i < 9; i++) pebble(g, -.91 + 1.75 * noise(i, 7), -.58 + 1.6 * noise(i, 8), .06 + .07 * noise(i, 9), i);
      }
    }),
    "creature-reef-loom": creature("Reef loom octopus", [ "Three arms gather under the curved mantle.", "Longer arms reach in several directions.", "Eight arms weave around the reef, with rows of suckers underneath." ], function reefLoom(g, l) {
      const y = [ .43, .84, 1.46 ][l], w = [ .22, .46, .74 ][l];
      const cap = body(g, [ [ 0, y * 1.47, 0, .013, .012 ], [ -.09, y * 1.29, 0, w * .43, w * .36 ], [ -.11, y, .02, w * .46, w * .4 ], [ .05, y * .64, .02, w * .32, w * .27 ], [ .17, y * .6, .02, .12, .08 ] ], 8 + l * 3, 4 + l);
      eyes2(g, p(.17, y * .78), .05 + .019 * l, 2);
      for (let i = 0; i < [ 3, 6, 8 ][l]; i++) {
        const a = i * TAU3 / 8 - .1, len = w * (1.35 + 1 * noise(i, 6)), tilt = l === 2 && i === 4 ? 1.46 : 0;
        const init = flat(a, w * .29, y * .62), tip = flat(a + .46, len, .1 + tilt);
        const path2 = cubic(init, flat(a - .54, len * .55, y * .25), pos(tip, .2, .58, .28), tip);
        for (const id of tube2(g, path2, t => w * .137 * (1 - .9 * t), l > 0 ? 4 : 3, {
          twist: .65
        })) g.site(id, .68);
        if (l === 2) for (let j = 0; j < 9; j++) {
          const t = .17 + j * .076, q = pos(path2(t), 0, -w * .056), size = w * .081 * (1 - .57 * t);
          oval3(g, q, p(size, 0, 0), p(0, .028, size * .65));
        }
      }
      if (l === 2) {
        scales(g, cap, 4, 8, .076, .24);
        for (let i = 0; i < 6; i++) pebble(g, -1.2 + noise(i, 11) * 2.31, -.84 + noise(i, 12) * 1.63, .074 + noise(i, 13) * .12, i);
        g.particles(p(.13, .34, .12), 1.21, .27, .89, 22);
      }
    }),
    "creature-button-snail": creature("Button shell snail", [ "A single turn shelters the little snail.", "The shell coils outward and the eye stalks stretch.", "A broad ridged spiral rides above ripple rings and a pearl-studded lip." ], function buttonSnail(g, l) {
      const w = [ .24, .52, .82 ][l], y = [ .22, .46, .62 ][l], face = .12 + w * .79;
      const base2 = body(g, [ [ -w * 1.28, .095, 0, .03, .026 ], [ -w * .82, .14, 0, w * .44, w * .13 ], [ w * .15, .16, 0, w * .46, w * .15 ], [ face, y * .61, .02, w * .24, w * .22 ], [ face + w * .36, y * .69, .04, .037, .057 ] ], 7 + l, 4 + l);
      const seat = base2(.52, PI13 / 2), lipAngle = -PI13 * .38;
      const turns = [ 1.45, 2.23, 3.08 ][l], swirl = t => {
        const a = lipAngle + turns * TAU3 * (t - 1), r = w * (.075 + .94 * t * t);
        return pos(seat, r * cos13(a) - w * 1.015 * cos13(lipAngle), r * sin13(a) - w * 1.015 * sin13(lipAngle) + w * .1, w * .32 * (t - 1));
      };
      const frame3 = frames(swirl);
      for (let i = 0; i < 7 + l * 2; i++) g.curve(t => {
        const [u, v] = frame3(t), r = w * (.033 + .27 * t * t), a = i * TAU3 / (7 + l * 2) + t * 1.7;
        return add2(swirl(t), add2(mul(u, r * cos13(a)), mul(v, r * sin13(a))));
      });
      for (let i = 1; i < 7 + l * 7; i++) {
        const t = i / (7 + l * 7), [u, v] = frame3(t), r = w * (.032 + .27 * t * t);
        g.site(oval3(g, swirl(t), mul(u, r), mul(v, r), .13), .47);
      }
      for (const s of signs) {
        const end = p(face + w * (.48 + .36 * l), y + w * (.32 + s * .1), s * w * .26);
        limb3(g, [ p(face, y * .67, s * w * .12), pos(end, -w * .18, -w * .25), end ], w * .045);
        g.dot(end, 1.15);
      }
      if (l === 2) {
        scales(g, base2, 4, 7, .08, .32);
        const q = swirl(1), [u, v] = frame3(1);
        for (let i = 0; i < 14; i++) {
          const a = i * TAU3 / 14;
          g.dot(add2(q, add2(mul(u, w * .303 * cos13(a)), mul(v, w * .303 * sin13(a)))), .46 + noise(i, 14) * .4);
        }
        surf2(g, -.28, .16, 1.35, .62);
      }
    })
  };
  var {sin: sin14, cos: cos14, PI: PI14, max: max7} = Math;
  var {cos: cos15, sin: sin15, PI: PI15, pow: pow4, exp: exp4, sqrt: sqrt3} = Math;
  var {sin: sin16, cos: cos16, PI: PI16} = Math;
  var {sin: sin17, cos: cos17, PI: PI17, sqrt: sqrt4, max: max8, abs: abs6} = Math;
  var {cos: cos18, sin: sin18, PI: PI18, pow: pow5, sqrt: sqrt5} = Math;
  Math.PI;
  var {sin: sin19, cos: cos19, PI: PI20} = Math;
  var {PI: PI21, cos: cos20, sin: sin20, sqrt: sqrt6} = Math;
  var flowers = new Set([ "tideland-flowering-rush", "tideland-water-hawthorn", "tideland-bogbean" ]);
  var expansion = (families, themes) => Object.fromEntries(Object.entries(families).map(([id, form3]) => [ id, {
    ...form3,
    themes: [ "expanded-forms", ...themes, ...flowers.has(id) ? [ "expanded-flowers" ] : [] ]
  } ]));
  var featuredGroves = new Set([ "grove-moss-curtain" ]);
  var groves = Object.fromEntries(Object.entries(groveExpansion).map(([id, form3]) => [ id, {
    ...form3,
    themes: featuredGroves.has(id) ? [ "expanded-forms", "nature-forms", "expanded-nature", "expanded-groves" ] : [ "grove-studies" ]
  } ]));
  var landscapeConnectors = {
    ...function withMotion(connectors) {
      return Object.fromEntries(Object.entries(connectors).map(([id, form3]) => [ id, motionPass[id] ? {
        ...form3,
        ...motionPass[id]
      } : form3 ]));
    }({
      ...natureConnectors
    }),
    ...expansion(processExpansion, [ "nature-forms", "expanded-connectors" ]),
    ...expansion({}, [ "nature-forms", "expanded-connectors" ]),
    ...expansion({}, [ "nature-forms", "expanded-connectors" ])
  };
  var connectorFamilies = {
    ...aquaticFamilies,
    ...landscapeConnectors
  };
  var redesignedFamilies = {};
  var rootedFamilies = {
    ...habitatFamilies,
    ...redesignedFamilies,
    ...fictionForms,
    ...fieldForms,
    ...landmarkForms,
    ...wetlandForms,
    ...groves,
    ...expansion({}, [ "nature-forms", "expanded-nature", "expanded-ice" ]),
    ...expansion({}, [ "nature-forms", "expanded-nature", "expanded-minerals" ]),
    ...expansion({}, [ "nature-forms", "expanded-nature", "expanded-living" ]),
    ...expansion({}, [ "nature-forms", "expanded-nature", "expanded-botany" ]),
    ...expansion({}, [ "nature-forms", "expanded-nature", "expanded-landforms" ]),
    ...expansion({}, [ "nature-forms", "expanded-nature", "expanded-botany", "expanded-flowers" ]),
    ...expansion({}, [ "nature-forms", "expanded-nature", "expanded-tidelands" ]),
    ...expansion(creatureExpansion, [ "fantasy-specimens" ]),
    ...expansion({}, [ "fantasy-specimens" ])
  };
  var forms = new Map;
  for (const [role, families] of [ [ "connector", connectorFamilies ], [ "rooted", rootedFamilies ] ]) for (const [id, form3] of Object.entries(families)) {
    const studies = /^[NX]\d{3}$/.test(id) ? [ id, ...form3.studies || [] ] : form3.studies || [];
    forms.set(id, {
      ...form3,
      role: role,
      id: id,
      studies: studies,
      redesigned: Object.hasOwn(redesignedFamilies, id)
    });
  }
  var flying = new Set([]);
  var walking = new Set([]);
  function connectionDuration(id) {
    return (aquaticFamilies[id]?.aquatic?.swim?.duration ?? landscapeConnectors[id]?.duration ?? 5.6) * 1e3;
  }
  function connectionProgress(progress, id, seconds, reduced) {
    const nature = landscapeConnectors[id];
    if (nature) return nature.advance(progress, {
      seconds: seconds,
      reduced: reduced
    });
    const form3 = aquaticFamilies[id]?.aquatic;
    if (!form3) return progress;
    if (!form3.swim) return .5;
    return reduced ? 0 : cruisePhase(progress, seconds, form3.swim);
  }
  function aquaticEdge(A, B, t) {
    const lift = Math.min(52, Math.hypot(B[0] - A[0], B[1] - A[1]) * .18);
    return [ A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - lift * Math.sin(Math.PI * t) ];
  }
  function connectionPath({A: A, B: B, t: t, side: side2, seed: seed2, connector: connector2}) {
    if (Object.hasOwn(landscapeConnectors, connector2)) return naturePath(A, B, t, landscapeConnectors[connector2]);
    const x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t;
    const distance = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const envelope2 = Math.sin(Math.PI * t);
    const aquatic = aquaticFamilies[connector2]?.aquatic;
    if (aquatic) return aquatic.swim ? swimCircuit(A, B, t, aquatic.swim) : aquaticEdge(A, B, t);
    if (walking.has(connector2)) return [ x, y - 4 - envelope2 * Math.min(5, distance * .025) ];
    if (flying.has(connector2)) return [ x, y - envelope2 * Math.min(92, distance * .3) ];
    const wave2 = Math.sin(2 * Math.PI * t + seed2) * side2;
    return [ x, y - envelope2 * Math.min(32, distance * .13) * (1 + .36 * wave2) ];
  }
  function drawConnector({ctx: ctx, A: A, B: B, x: x, y: y, angle: angle2, time: time, at: at, elapsed: elapsed, seconds: seconds, reduced: reduced, progress: progress, connector: connector2, palette: palette2}) {
    const form3 = connectorFamilies[connector2];
    if (!form3) return;
    if (Object.hasOwn(landscapeConnectors, connector2)) {
      drawNatureCarrier(ctx, form3, {
        A: A,
        B: B,
        at: at,
        x: x,
        y: y,
        angle: angle2,
        time: time,
        phase: elapsed,
        progress: progress,
        reduced: reduced,
        ink: "rgb(" + palette2.fauna + ")"
      });
      return;
    }
    const distance = Math.hypot(A[0] - B[0], A[1] - B[1]);
    if (form3.aquatic) {
      const {swim: swim, model: model3} = form3.aquatic;
      const giant = model3.id === "koi";
      const width = Math.min(giant ? 228 : 188, Math.max(64, distance * (giant ? .72 : .62)));
      const height = Math.min(156, width * .86);
      const clock2 = reduced ? 0 : elapsed * seconds;
      const pose = swim && swimPose(at, progress, swim.axis);
      paintAquaticTrail(ctx, t => aquaticEdge(A, B, t), distance);
      if (swim && !reduced) paintAquaticWake(ctx, at, clock2, swim, model3.id === "lions-mane-jellyfish" ? height : width);
      paintAquatic(ctx, form3.aquatic, {
        x: x,
        y: y,
        time: clock2,
        width: width,
        height: height,
        pose: pose
      });
      return;
    }
    const steps = Math.min(72, Math.ceil(distance / 5));
    ctx.fillStyle = "rgba(" + palette2.wake + ",.35)";
    for (let i = 0; i < steps && i / steps <= progress; i++) {
      const [px, py] = at(i / steps);
      ctx.fillRect(px - .65, py - .65, 1.3, 1.3);
    }
    ctx.translate(x, y);
    const left = Math.cos(angle2) < 0;
    const pitch2 = Math.asin(Math.sin(angle2));
    ctx.rotate((left ? -1 : 1) * Math.max(-.58, Math.min(.58, pitch2)));
    if (left) ctx.scale(-1, 1);
    form3.draw({
      ctx: ctx,
      time: time,
      phase: progress,
      ink: "rgb(" + palette2.fauna + ")"
    });
  }
  var approvedForms = [ "filter-fungus", "forest-birch", "bristlecone-snag", "ebb-channel", "process-braided-meltwater", "creature-button-snail", "grove-moss-curtain", "grove-lebanon-terraces", "grove-ginkgo-fall", "creature-tide-ray", "creature-kettle-crab", "creature-bell-jelly", "mono-tufa-spring", "creature-reef-loom", "alder-catkins" ].map(id => {
    const form3 = forms.get(id);
    if (!form3) throw new Error("Missing approved form " + id);
    return form3;
  });
  var palette = {
    fauna: "211, 205, 237",
    wake: "170, 164, 207"
  };
  function connectorTiming(id, A, B, time) {
    const seconds = connectionDuration(id) / 1e3;
    const elapsed = (time / seconds % 1 + 1) % 1;
    const progress = connectionProgress(elapsed, id, seconds, false);
    return {
      seconds: seconds,
      elapsed: elapsed,
      progress: progress,
      at: connectionPath({
        A: A,
        B: B,
        t: progress,
        connector: id,
        side: 1,
        seed: 0
      })
    };
  }
  function drawOriginalConnector(ctx, id, A, B, time, colors = palette) {
    const seconds = connectionDuration(id) / 1e3;
    const elapsed = (time / seconds % 1 + 1) % 1;
    const progress = connectionProgress(elapsed, id, seconds, false);
    const at = t => connectionPath({
      A: A,
      B: B,
      t: t,
      connector: id,
      side: 1,
      seed: 0
    });
    const [x, y] = at(progress);
    const [x0, y0] = at(Math.max(0, progress - .003));
    const [x1, y1] = at(Math.min(1, progress + .003));
    const angle2 = Math.atan2(y1 - y0, x1 - x0);
    ctx.save();
    drawConnector({
      ctx: ctx,
      A: A,
      B: B,
      x: x,
      y: y,
      angle: angle2,
      time: time,
      at: at,
      elapsed: elapsed,
      seconds: seconds,
      reduced: false,
      progress: progress,
      connector: id,
      palette: colors
    });
    ctx.restore();
  }
  return (mod => __copyProps(__defProp({}, "__esModule", {
    value: true
  }), mod))(kg_approved_registry_exports);
})();

function singularTreeStages(tools) {
  const {strand: strand, petal: petal, quad: quad, add: add, mul: mul, norm: norm, sideOf: sideOf, flat: flat, TAU: TAU, UP: UP} = tools;
  const shift = (p, a, d, h = 0) => add(p, [ d * Math.cos(a), h, d * Math.sin(a) ]);
  const bow = (S, p, b, q) => {
    const f = quad(p, b, q);
    strand(S, f);
    return f;
  };
  function section(S, f, r, n, twist = 0) {
    for (let i = 0; i < n; i++) strand(S, t => {
      const d = norm(add(f(Math.min(1, t + .001)), mul(f(Math.max(0, t - .001)), -1)));
      const u = sideOf(d), v = [ d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0] ];
      const a = i * TAU / n + twist * t;
      return add(f(t), mul(add(mul(u, Math.cos(a)), mul(v, Math.sin(a))), r(t)));
    });
    return f;
  }
  function limb(S, p, a, l, h, arch, w) {
    return section(S, quad(p, shift(p, a + .09, l * .48, arch), shift(p, a, l, h)), t => w * (1 - .93 * t), 3);
  }
  function roots(S, p, r) {
    for (let i = 0; i < 5; i++) {
      const a = .62 + i * 2.4, q = shift(p, a, r * (.72 + .23 * Math.sin(3 * i)), .015);
      section(S, quad(shift(p, a, .065, .22), shift(p, a, r * .32, .013), q), t => .062 * (1 - t) ** 2, 3);
    }
  }
  return {
    "forest-birch": {
      landmark: function birch(S) {
        const axis = t => [ .04 + .26 * t - .36 * Math.sin(1.44 * Math.PI * t) * t, 3.55 * t, -.12 * t + .09 * Math.sin(4 * t) ];
        const radius = t => .018 + .155 * (1 - t) ** .8 + .104 * (1 - t) ** 10;
        for (const a of [ .12, 1.84, 3.41, 5.19 ]) strand(S, t => shift(axis(t), a + .14 * t, radius(t)));
        roots(S, axis(0), .72);
        for (let j = 0; j < 36; j++) {
          const u = .06 + .82 * (j * .61803 % 1), a = j * 2.4, span = .47 + .79 * (.5 + .5 * Math.cos(j * 7));
          const bark = (t, h = 0) => shift(axis(u), a + span * t, radius(u) * 1.015, h + .012 * Math.sin(4 * t + j));
          strand(S, t => bark(t));
          if (j % 4 === 0) {
            const edge = (t, s) => shift(bark(t), a + span * t, .085 * Math.sin(Math.PI * t) + .03 * t, (.058 + .049 * Math.sin(j)) * t + s * .036 * Math.sin(Math.PI * t) - .04 * Math.sin(TAU * t));
            for (const s of [ 0, 1 ]) strand(S, t => edge(t, s));
          }
        }
        for (const [i, [u, a, l, h]] of [ [ .35, 3.28, 1.12, .5 ], [ .49, .1, 1.16, .73 ], [ .61, 1.62, .7, .65 ], [ .69, 3.54, .94, .68 ], [ .77, 5.63, .68, .62 ], [ .86, 2.69, .7, .49 ], [ .95, .6, .49, .39 ] ].entries()) {
          const arm = limb(S, axis(u), a, l, h, .1, .074 * (1 - .07 * i));
          for (let k = 0; k < 4; k++) {
            const p = arm(.39 + .19 * k), b = a + (k % 2 ? -.72 : .81), v = .31 + .08 * Math.sin(i + k);
            const leafy = [ 1, 2, 4, 6 ].includes(i);
            const twig = bow(S, p, shift(p, b, v * .54, .21), shift(p, b, v, .18 + .11 * Math.sin(k)));
            if (leafy || k % 2 === 0) {
              const c = b + (k % 2 ? -.68 : .7), tip = twig(.66);
              const fork = bow(S, tip, shift(tip, c, .105, .074), shift(tip, c, .18, .085));
              if (leafy) for (const [j, origin] of [ fork(1), twig(1) ].entries()) {
                if (j === 0 && k === 0) continue;
                const angle = c + (j ? -.6 : .65), length = .25 + .055 * Math.sin(i + 2 * k + j);
                const dir = norm(shift([ 0, 0, 0 ], angle, .83, -.49 + .2 * Math.sin(k + j)));
                const side = norm(add(mul(sideOf(dir), .8), mul(UP, .43)));
                strand(S, t => {
                  const along = t < .5 ? 2 * t : 2 - 2 * t;
                  const broad = along < .33 ? along / .33 : (1 - along) / .67;
                  const teeth = 1 - .14 * (along * 7 % 1);
                  return add(add(origin, mul(dir, length * along)), mul(side, (t < .5 ? 1 : -1) * length * .36 * broad ** .78 * teeth));
                });
              }
            }
          }
        }
      }
    },
    "grove-lebanon-terraces": {
      landmark: function cedar(S) {
        const spine = t => [ -.16 * Math.sin(5 * t) + .45 * t * t, 2.61 * t, .16 * Math.sin(3.9 * t) ];
        section(S, spine, t => .037 + .14 * (1 - t) + .11 * (1 - t) ** 7, 7, .82);
        roots(S, spine(0), .92);
        for (const [u, a, l, h] of [ [ .36, 3.24, 1.53, .16 ], [ .52, 6.05, 1.39, .09 ], [ .7, 2.29, 1.14, .17 ], [ .84, .35, 1.06, .19 ], [ .97, 3.74, .72, .12 ] ]) {
          const arm = limb(S, spine(u), a, l, h, -.12, .094 * (1.25 - .55 * u));
          for (let j = 0; j < 7; j++) {
            const b = a + (j % 2 ? -.96 : 1.04), p = arm(.3 + .105 * j), size = l * (.41 - .02 * j);
            const fan = bow(S, p, shift(p, b, size * .45, .17), shift(p, b, size, .14));
            for (let k = 0; k < 5; k++) {
              const q = fan(.26 + .18 * k), c = b + (k % 2 ? -.79 : .72), reach = size * (.65 - .082 * k);
              const shoot = bow(S, q, shift(q, c, reach * .58, .03), shift(q, c, reach, .045));
              for (const s of [ -1, 1 ]) {
                const x = shoot(.61);
                bow(S, x, shift(x, c + s * .68, .063, .015), shift(x, c + s * .77, .108, .043));
              }
            }
          }
        }
      }
    },
    "grove-ginkgo-fall": {
      specimen: function ginkgo(S) {
        const f = quad([ 0, 0, 0 ], [ -.16, 1.36, .04 ], [ .22, 2.62, -.04 ]);
        section(S, f, t => .013 + .096 * (1 - t), 5, .18);
        roots(S, [ 0, 0, 0 ], .44);
        for (let i = 0; i < 8; i++) {
          const u = .29 + .091 * i, a = .28 + i * 2.4, l = .82 - .036 * i;
          const arm = limb(S, f(u), a, l, .36, .095, .042);
          for (let j = 0; j < 4; j++) {
            const b = a + (j % 2 ? .68 : -.82), p = arm(.34 + j * .21), q = shift(p, b, .11, .075);
            bow(S, p, shift(p, b, .07, .03), q);
            const side = flat(b + Math.PI / 2);
            const rim = t => add(shift(q, b, .08 + .085 * Math.sin(Math.PI * t), .11 + .058 * Math.sin(Math.PI * t) - .036 * Math.exp(-120 * (t - .5) ** 2)), mul(side, (2 * t - 1) * .107));
            strand(S, rim);
            for (const v of [ 0, .35, .68, 1 ]) bow(S, q, shift(add(q, mul(side, (2 * v - 1) * .037)), b, .054, .066), rim(v));
          }
        }
      },
      landmark(S, D, r, base) {
        base();
      }
    }
  };
}

function tidalLandmarkStages({strand: strand, TAU: TAU}) {
  const {sin: sin, cos: cos, PI: PI, abs: abs, max: max, min: min, hypot: hypot} = Math;
  const clamp = v => min(1, max(0, v));
  const JELLY = {
    size: [ .16, .34, .62 ],
    lift: [ .42, .82, 1.66 ]
  };
  function jelly(S, D, detail) {
    const R = JELLY.size[detail], lift = JELLY.lift[detail], H = R * [ .85, .7, .66 ][detail];
    const ribs = [ 6, 12, 16 ][detail], lobes = [ 0, 8, 16 ][detail];
    const bell = (a, t, inset = 1) => {
      const phi = PI / 2 * t, lappet = lobes ? .045 * t ** 6 * abs(cos(lobes * a / 2)) : 0;
      const r = R * sin(phi) * (1 + .07 * t ** 3 + lappet) * inset;
      return [ r * cos(a), lift + H * cos(phi) ** .85 - .05 * R * t ** 4, r * sin(a) ];
    };
    for (let i = 0; i < ribs; i++) strand(S, t => bell(i * TAU / ribs, t));
    for (const t of [ [ .55, 1 ], [ .42, .76, 1 ], [ .3, .55, .78, .92, 1 ] ][detail]) strand(S, u => bell(u * TAU, t));
    if (detail === 2) {
      for (let i = 0; i < 4; i++) {
        const ca = i * TAU / 4 + PI / 4;
        for (const k of [ 1, .62 ]) strand(S, u => {
          const th = PI * .3 + TAU * .82 * u;
          return bell(ca + .44 * k * cos(th), .48 + .2 * k * sin(th), .9);
        });
      }
      for (let i = 0; i < lobes; i++) {
        const [x, y, z] = bell((i + .5) * TAU / lobes, 1);
        D.push([ x, y, z, 1.05, 0 ]);
      }
    }
    const arms = [ 0, 2, 4 ][detail], armLength = [ 0, .7, 1.75 ][detail] * R;
    for (let i = 0; i < arms; i++) {
      const a = i * TAU / arms + .3, out = [ cos(a), 0, sin(a) ], side = [ -sin(a), 0, cos(a) ];
      const spine = t => [ out[0] * R * (.08 + .16 * sin(PI * t)) + .05 * R * sin(5 * t + i), lift - .05 * R - armLength * t, out[2] * R * (.08 + .16 * sin(PI * t)) + .05 * R * cos(5 * t + i) ];
      strand(S, spine);
      for (const s of detail === 2 ? [ -.4, .4 ] : [ 0 ]) {
        const top = bell(a + s, detail === 2 ? .55 : .42), end = spine(0);
        strand(S, t => {
          const c = [ top[0] * .3, lift + .3 * H, top[2] * .3 ];
          return top.map((v, k) => (1 - t) ** 2 * v + 2 * t * (1 - t) * c[k] + t * t * end[k]);
        });
      }
      if (detail === 2) for (const s of [ -1, 1 ]) strand(S, t => {
        const p = spine(t), w = R * .13 * sin(PI * min(1, t * 1.15)) * (1 + .45 * sin(26 * t + s));
        return [ p[0] + s * side[0] * w + out[0] * w * .4, p[1], p[2] + s * side[2] * w + out[2] * w * .4 ];
      });
    }
    const count = [ 4, 8, 16 ][detail], reach = [ .9, 1.45, 2.25 ][detail] * R;
    for (let i = 0; i < count; i++) {
      const a = (i + .5) * TAU / count, root = bell(a, .995), length = reach * (.82 + .3 * (i * 7 % 5) / 4);
      strand(S, t => [ root[0] * (1 - .16 * t) + .05 * R * sin(7 * t + i) * t, root[1] - length * t, root[2] * (1 - .16 * t) + .05 * R * cos(6 * t + i) * t ]);
    }
  }
  function motes(D) {
    const R = JELLY.size[2];
    for (let i = 0; i < 22; i++) {
      const a = i * 2.39996, r = R * (.18 + .5 * (i * 7 % 11) / 10);
      D.push([ r * cos(a), JELLY.lift[2] - .04, r * sin(a), 1.25, 100 + i ]);
    }
  }
  return {
    "creature-bell-jelly": {
      new: S => jelly(S, [], 0),
      regular: S => jelly(S, [], 1),
      specimen: (S, D) => jelly(S, D, 2),
      landmark: (S, D) => {
        jelly(S, D, 2);
        motes(D);
      },
      motion: function jellyMotion(x, y, z, time, out, phase) {
        const lift = JELLY.lift[2], H = JELLY.size[2] * .66;
        const a = TAU * time / 5.6, squeeze = .5 + .5 * cos(a);
        if (phase >= 100) {
          const i = phase - 100, u = (time / 7 + i * .618) % 1, born = u * 7;
          const emit = time - born, b = TAU * emit / 5.6;
          const fall = 1.25 * u + .12 * u * u, spread = 1 + 1.1 * u;
          out[0] = x * spread + .05 * sin(2.3 * time + i) * u;
          out[1] = lift - .04 + .16 * sin(b) - fall;
          out[2] = z * spread + .05 * cos(1.9 * time + i) * u;
          const life = sin(PI * min(1, u * 1.1)) ** .7;
          out[3] = life * (.65 + .35 * sin(5 * time + i));
          out[4] = life;
          return out;
        }
        const depth = max(0, lift - y), above = clamp((y - lift) / H);
        const rim = y >= lift ? 1 - above : Math.exp(-2.4 * depth);
        const scale = 1 - .1 * squeeze * rim;
        const bob = .16 * sin(a - 1.1 * depth);
        const sway = .07 * depth * sin(a - 2.1 * depth);
        out[0] = x * scale + sway;
        out[1] = (y >= lift ? lift + (y - lift) * (1 + .08 * squeeze) : y) + bob;
        out[2] = z * scale + .8 * .07 * depth * cos(a - 1.8 * depth);
        if (phase !== void 0) out[4] = .35 + .65 * squeeze;
        return out;
      }
    },
    "creature-tide-ray": {
      landmark: (S, D, r, base) => base(),
      motion: function rayMotion(x, y, z, time, out, phase) {
        out[0] = x;
        out[1] = y;
        out[2] = z;
        if (y < .12) return out;
        const a = TAU * time / 4.4, pivot = .12, side = z < 0 ? -1 : 1;
        if (phase !== void 0 && y > 1) out[4] = .45 + .35 * sin(a + abs(z));
        const r = abs(z) - pivot, span = clamp(r / 1.65);
        const angle = .34 * span * sin(a - 1.5 * span + .45 * x);
        const dy = y - 1.36;
        if (r > 0) {
          out[2] = side * (pivot + r * cos(angle) - dy * sin(angle));
          out[1] = 1.36 + r * sin(angle) + dy * cos(angle);
        }
        const tail = clamp((-x - .74) / 1.15);
        out[1] += .05 * sin(a + .4) + .05 * tail * sin(a - 2.2 * tail);
        out[2] += .14 * tail * tail * sin(a - 3 * tail);
        return out;
      }
    }
  };
}

function snailLandmarkStage() {
  const {sin: sin, cos: cos, max: max, min: min} = Math;
  const smooth = (a, b, v) => {
    const t = min(1, max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const rotate = (out, cx, cy, a) => {
    const px = out[0] - cx, py = out[1] - cy;
    out[0] = cx + px * cos(a) - py * sin(a);
    out[1] = cy + px * sin(a) + py * cos(a);
  };
  return {
    landmark: function landmark(S, D, r, base) {
      base();
      const n = S.length;
      S.groups = S.map((_, k) => k >= n - 3 ? -1 : k >= 15 && k <= 45 ? 1 : k >= 46 && k <= 55 ? 2 : 0);
    },
    motion: function motion(x, y, z, time, out, phase, group) {
      out[0] = x;
      out[1] = y;
      out[2] = z;
      if (group === -1) return out;
      if (group === void 0) group = x > .95 && y > .5 ? 2 : y > .6 && x < .5 ? 1 : 0;
      const c = time * 2 * Math.PI / 6.5, stretch = .5 - .5 * cos(c);
      const reach = v => .24 * stretch * smooth(-1.05, 1.07, v);
      if (group === 1) {
        out[0] += reach(-.3) + .03 * sin(c - 1.2);
        out[1] += .025 * (.5 - .5 * cos(2 * c));
        rotate(out, -.3 + reach(-.3), .3, .1 * sin(c + .6));
        return out;
      }
      if (group === 2) {
        const a = .2 * sin(.9 * time + (z > 0 ? 0 : 1.7)) - .08 * stretch;
        rotate(out, .77, .42, a * smooth(.77, 1.3, x));
        out[2] += .08 * sin(.7 * time + (z > 0 ? 0 : 2.3)) * smooth(.77, 1.76, x);
        out[0] += reach(.77);
        return out;
      }
      out[0] += reach(x);
      const foot = 1 - smooth(.08, .3, y);
      out[1] += foot * .02 * max(0, sin(5 * x - 2 * c));
      out[1] += smooth(.4, 1.07, x) * .04 * sin(c - .5);
      return out;
    }
  };
}

function approvedGroves(tools) {
  const {strand: strand, petal: petal, loop: loop, quad: quad, flat: flat, add: add, mul: mul, norm: norm, sideOf: sideOf, TAU: TAU, line: line, polyline: polyline, UP: UP} = tools;
  const origin = [ 0, 0, 0 ], golden = 2.39996;
  const offset = (p, a, r, h = 0) => add(p, [ r * Math.cos(a), h, r * Math.sin(a) ]);
  const arch = (S, p, b, q) => {
    const f = quad(p, b, q);
    strand(S, f);
    return f;
  };
  function wood(S, p, b, q, width) {
    const f = quad(p, b, q), side = sideOf(add(q, mul(p, -1)));
    for (const s of [ -1, 1 ]) strand(S, t => add(f(t), mul(side, s * width * (1 - .86 * t))));
    return f;
  }
  function stem(S, top, width, lean = .15) {
    const f = quad(origin, [ lean, .47 * top[1], -.07 ], top);
    for (let j = 0; j < 6; j++) strand(S, t => offset(f(t), j * TAU / 6 + .5 * t, width * (.7 - .57 * t + .8 * (1 - t) ** 8)));
    return f;
  }
  function leaves(S, p, a, len = .31, n = 5) {
    for (let j = 0; j < n; j++) {
      const dir = norm(offset(origin, a + (j - (n - 1) / 2) * .62, 1, .2 + .4 * Math.sin(j + 1)));
      petal(S, p, dir, sideOf(dir), len * (.83 + .17 * Math.cos(j)), len * .15, UP, -.05);
    }
  }
  function needles(S, p, a, l) {
    const f = arch(S, p, offset(p, a, l * .55, .05), offset(p, a, l, .04));
    for (let j = 1; j < 7; j++) for (const s of [ -1, 1 ]) {
      const q = f(j / 8), size = l * (.35 - .032 * j);
      arch(S, q, offset(q, a + s * .8, size * .6, .05), offset(q, a + s * .95, size, .015));
    }
  }
  const out = {};
  out["bristlecone-snag"] = (draw => ({
    specimen(S, D, r, base) {
      base("regular");
      const parentHeight = Math.max(...S.map(path => Math.max(...path.map(p => p[1]))));
      const growth = [];
      draw(growth);
      const growthHeight = Math.max(...growth.map(path => Math.max(...path.map(p => p[1]))));
      const ratio = parentHeight / growthHeight;
      for (const path of growth) S.push(path.map(([x, y, z]) => [ ratio * x, ratio * y, ratio * z ]));
    },
    landmark(S, D, r, base) {
      base();
    }
  }))(S => {
    const axis = t => [ .19 * Math.sin(t * 4.5), 1.52 * t, .09 * Math.sin(t * 5) ];
    for (let i = 0; i < 9; i++) strand(S, t => offset(axis(t), i * TAU / 9 + 1.9 * t, (.19 - .13 * t + .12 * (1 - t) ** 7) * (1 + .12 * Math.cos(t * 8 + i))));
    for (const [u, a, l, h] of [ [ .38, .2, .64, .33 ], [ .63, 3.1, .42, .52 ], [ .8, 5, .28, .39 ] ]) {
      const p = axis(u), q = offset(p, a, l, h);
      wood(S, p, offset(p, a, l * .89, .03), q, .07);
      if (u < .5) for (const s of [ -1, 1 ]) needles(S, q, a + .65 * s, .26); else polyline(S, [ q, offset(q, a + .5, .1, .2), offset(q, a, .06, .29) ]);
    }
  });
  out["grove-moss-curtain"] = S => {
    const f = stem(S, [ -.18, 2.73, .12 ], .16);
    for (let i = 0; i < 6; i++) {
      const a = .2 + i * golden, p = f(.33 + .115 * i), l = 1.34 - .11 * i;
      const arm = wood(S, p, offset(p, a, l * .58, -.16), offset(p, a, l, .3), .06);
      for (let j = 0; j < 6; j++) {
        const b = a + (j % 2 ? 1 : -1) * .85, c = arm(.29 + .14 * j);
        needles(S, c, b, .39);
        const start = offset(c, b, .22, .045), len = .28 + .48 * (.5 + .5 * Math.sin(i * 8 + j * .7));
        strand(S, t => offset(start, b, .05 * Math.sin(TAU * t + j) * t, -len * t));
        if (j % 2 === 0) strand(S, t => offset(start, b + .9, .08 * Math.sin(t * 4), -len * .68 * t));
      }
    }
  };
  const alderTree = S => {
    for (const [i, [a, l, h]] of [ [ .18, .79, 1.86 ], [ 3.05, .71, 2.23 ], [ 4.8, .5, 1.98 ] ].entries()) {
      const foot = offset(origin, a, .1), top = offset(foot, a, l, h), f = wood(S, foot, offset(foot, a, l * .32, h * .62), top, .072);
      for (let j = 0; j < 4; j++) {
        const b = a + j * golden, p = f(.39 + .17 * j), end = offset(p, b, .43, .28);
        const twig = arch(S, p, offset(p, b, .27, .12), end);
        leaves(S, twig(.68), b + .5, .19, 3);
        for (let k = 0; k < 2; k++) {
          const c = twig(.8 + .2 * k), d = b + k * 1.6, len = .25 + .08 * ((i + j + k) % 3);
          const pendant = t => offset(c, d, .088 * t, -len * t);
          strand(S, pendant);
          for (const s of [ -1, 1 ]) strand(S, t => offset(pendant(t), d + 1.57, s * .025 * Math.sin(Math.PI * t) * (.85 + .15 * Math.cos(TAU * 7 * t))));
        }
      }
    }
  };
  out["alder-catkins"] = {
    specimen: S => alderTree(S),
    landmark: (S, D, r, base) => base("specimen")
  };
  for (const [id, shift, angle, scale] of []) {
    const daughter = out[id];
    out[id] = (S, D, r, base) => {
      base();
      const parentHeight = Math.max(...S.map(path => Math.max(...path.map(p => p[1]))));
      const growth = [];
      daughter(growth, D, r);
      const height = Math.max(...growth.map(path => Math.max(...path.map(p => p[1]))));
      const ratio = parentHeight * scale / height;
      const foot = offset(origin, angle, parentHeight * shift);
      const shoulder = offset(origin, angle, parentHeight * shift * .72, parentHeight * scale * .64);
      wood(S, [ 0, parentHeight * .44, 0 ], offset(shoulder, angle, -.12 * parentHeight, .19 * parentHeight), shoulder, .028 * parentHeight);
      for (const path of growth) S.push(path.map(([x, y, z]) => add(foot, [ x * ratio, y * ratio, z * ratio ])));
    };
  }
  return out;
}

function approvedShore(tools) {
  const {strand: strand, quad: quad, loop: loop, polyline: polyline, add: add, mul: mul, flat: flat, TAU: TAU} = tools;
  const {sin: sin, cos: cos, PI: PI, pow: pow, abs: abs} = Math;
  const X = [ 1, 0, 0 ], Z = [ 0, 0, 1 ];
  function contours(S, at, heights, ribs) {
    for (const h of heights) strand(S, t => at(t * TAU, h));
    for (let i = 0; i < ribs; i++) strand(S, t => at(TAU * i / ribs, t));
  }
  function kelp(S, x, z, height, lean) {
    const stem = t => [ x + lean * t * t, height * t, z + .1 * sin(t * 4) ];
    strand(S, stem);
    for (let i = 1; i <= 7; i++) {
      const t = .1 + i * .1, s = i % 2 ? 1 : -1, p = stem(t);
      const len = (.57 - .33 * t) * height;
      strand(S, u => {
        const a = u * TAU, v = (1 - cos(a)) * .5;
        return add(p, [ s * len * v, len * (.27 * v + .67 * v * v) + .07 * sin(a) * (1 - .45 * v), .1 * sin(4 * v) * s + .045 * sin(a) ]);
      });
    }
  }
  function crabGroup(k) {
    if (k < 18) return 1;
    if (k < 24) return 2;
    if (k < 52) return 10 + Math.floor((k - 24) / 7);
    if (k < 57) return 20;
    if (k < 64) return k >= 60 && k < 63 ? 22 : 21;
    if (k < 70) return 3;
    if (k < 98) return 14 + Math.floor((k - 70) / 7);
    if (k < 103) return 23;
    if (k < 110) return k >= 106 ? 25 : 24;
    if (k < 142) return 1;
    return -1;
  }
  const turn = (o, cx, cy, a) => {
    const px = o[0] - cx, py = o[1] - cy;
    o[0] = cx + px * cos(a) - py * sin(a);
    o[1] = cy + px * sin(a) + py * cos(a);
  };
  function crabMotion(x, y, z, time, o, phase, group) {
    o[0] = x;
    o[1] = y;
    o[2] = z;
    let g = group;
    if (g === void 0) g = y > 1.05 && x > .3 && x < .56 && Math.abs(z) < .4 ? z > 0 ? 3 : 2 : y > .5 && x < .75 && x > -.75 ? 1 : -1;
    if (g === -1) return o;
    const bob = .045 * sin(1.5 * time), drift = .03 * sin(.75 * time);
    if (g === 30) {
      const h = Math.max(0, Math.min(1, y / 1.3));
      o[0] += .09 * h * h * sin(.8 * time + 1.5 * y);
      o[2] += .04 * h * h * cos(.7 * time + y);
      return o;
    }
    if (g >= 10 && g < 18) {
      const side = g >= 14 ? 1 : 0, i = (g - 10) % 4, ph = 1.5 * time + i * PI / 2 + side * PI;
      const f = Math.max(0, Math.min(1, 1 - (y - .09) / .9));
      o[1] += .16 * Math.max(0, sin(ph)) * f * f + bob * (1 - f);
      o[0] += .1 * cos(ph) * f + drift * (1 - f);
      return o;
    }
    o[0] += drift;
    if (g === 2 || g === 3) {
      const s = g === 3 ? 1 : -1, h = Math.max(0, Math.min(1, (y - .85) / .55));
      o[0] += .1 * h * sin(1.9 * time + s);
      o[2] += .07 * h * cos(1.3 * time + 2 * s);
      o[1] += bob;
      return o;
    }
    if (g >= 20 && g < 26) {
      const s = g >= 23 ? 1 : 0, part = (g - 20) % 3, hinge = s ? [ 1.23, 1.33 ] : [ .9, 1.02 ];
      const open = .38 * Math.max(0, sin(1.8 * time + 3 * s));
      if (part === 1) turn(o, hinge[0], hinge[1], -open);
      if (part === 2) turn(o, hinge[0], hinge[1], open);
      turn(o, .3, .85, .26 * sin(.9 * time + 2 * s));
    }
    o[1] += bob;
    return o;
  }
  function octopusMotion(x, y, z, time, out, phase, group) {
    out[0] = x;
    out[1] = y;
    out[2] = z;
    if (group !== 0) return out;
    const cx = .03, dx = x - cx, rho = Math.hypot(dx, z), th = Math.atan2(z, dx);
    const reach = Math.min(1, Math.max(0, (rho - .24) / 1.35));
    const sweep = .2 * reach * sin(.62 * time + 2 * th - 2.4 * reach);
    const curl = .2 * reach * reach * (.5 + .5 * sin(.85 * time + 3 * th - 3.2 * reach));
    const mantle = Math.min(1, Math.max(0, (y - .95) / .5)) * (1 - reach);
    const breathe = 1 + .05 * sin(1.15 * time) * mantle;
    out[0] = cx + (dx * cos(sweep) - z * sin(sweep)) * breathe + .06 * mantle * (y - .95) * sin(.5 * time);
    out[2] = (dx * sin(sweep) + z * cos(sweep)) * breathe;
    out[1] = y + curl;
    return out;
  }
  return {
    "filter-fungus": {
      specimen: (S, D, r, base) => base("lite"),
      landmark: (S, D, r, base) => base("specimen")
    },
    "creature-kettle-crab": function crab(S, D, r, base) {
      base();
      const plain = S.length === 187;
      if (plain) {
        S.groups = S.map((_, k) => crabGroup(k));
        S.motion = crabMotion;
      }
      for (const [x, y, z, h, w] of [ [ -.29, 1.13, -.21, .44, .15 ], [ -.12, 1.18, -.31, .29, .12 ], [ -.37, 1.1, .05, .3, .14 ] ]) {
        const sponge = (a, t) => [ x + w * cos(a) * (.64 + .5 * t) + .1 * t * t, y + h * t, z + w * sin(a) * (.64 + .5 * t) ];
        contours(S, sponge, [ .18, .53, .92, 1 ], 7);
        loop(S, [ x + .1, y + h, z ], X, Z, w * .7, w * .7);
      }
      if (plain) for (let k = 187; k < S.length; k++) S.groups[k] = 1;
      const kelpFrom = S.length;
      kelp(S, -1.22, -.47, 1.29, -.19);
      if (plain) for (let k = kelpFrom; k < S.length; k++) S.groups[k] = 30;
      for (let i = 0; i < 3; i++) strand(S, t => [ -1.63 + 2.4 * t, .018, -.63 - .12 * i + .16 * sin(4 * t + i * .28) ]);
    },
    "mono-tufa-spring": function tufa(S) {
      for (const [x, z, h, w, lean] of [ [ -.47, -.12, 2.18, .4, -.12 ], [ .02, -.19, 1.63, .4, .14 ], [ -.86, -.24, 1.38, .28, -.21 ], [ .57, -.23, 1.04, .32, .19 ], [ -.25, .31, .68, .25, .07 ], [ .86, .23, .49, .23, .1 ] ]) {
        const vent = (a, t) => {
          const d = w * (1 - .6 * t + .17 * cos(7 * t + a) * t + .13 * cos(6 * a) + .09 * sin(3 * a + 4 * t));
          return [ x + lean * t + d * cos(a), .035 + h * t * (1 + .045 * sin(3 * a)), z + d * sin(a) ];
        };
        contours(S, vent, [ 0, .15, .29, .41, .59, .72, .83, .94, 1 ], 10);
        strand(S, t => {
          const a = t * TAU;
          const p = vent(a, 1);
          return [ x + lean + .67 * (p[0] - x - lean), p[1] - .035, z + .67 * (p[2] - z) ];
        });
      }
      for (let i = 0; i < 5; i++) strand(S, t => {
        const a = t * TAU, k = 1 + .082 * sin(3 * a) + .055 * sin(7 * a);
        return [ -.09 + (1 + .12 * i) * k * cos(a), .115 - .022 * i, (.62 + .08 * i) * k * sin(a) ];
      });
    },
    "creature-reef-loom": function octopus(S, D, r, base) {
      base();
      const pebbles = 30;
      S.groups = S.map((_, k) => k < S.length - pebbles ? 0 : -1);
      S.motion = octopusMotion;
      for (let i = 0; i < 4; i++) strand(S, t => {
        const a = t * TAU, k = 1 + .07 * sin(3 * a + i) + .045 * sin(7 * a + 2 * i);
        return [ .03 + (1.3 + .24 * i) * k * cos(a), .012, (1.05 + .2 * i) * k * sin(a) ];
      });
    }
  };
}

function revisedNativeStages({strand: strand, line: line, quad: quad, petal: petal, loop: loop, flat: flat, sideOf: sideOf, add: add, mul: mul, norm: norm, TAU: TAU, UP: UP}) {
  const PI = Math.PI, golden = PI * (3 - Math.sqrt(5));
  const origin = [ 0, 0, 0 ];
  flat(0), flat(PI / 2);
  const polar = (p, a, w, h = 0) => add(p, [ w * Math.cos(a), h, w * Math.sin(a) ]);
  const lift = (p, y) => add(p, [ 0, y, 0 ]);
  function arch(S, a, b, c) {
    const path = quad(a, b, c);
    strand(S, path);
    return path;
  }
  function leaf(S, p, a, length, rise, width, bow) {
    const d = norm(polar(origin, a, length, rise));
    petal(S, p, d, sideOf(flat(a)), Math.hypot(length, rise), width, UP, bow);
    strand(S, t => polar(p, a, length * t, rise * t + bow * t * t));
  }
  return {
    crownSpecimen: function crownSpecimen(S, D, r) {
      const stem = arch(S, origin, [ -.12, .69, .07 ], [ .06, 1.25, 0 ]);
      for (const side of [ -1, 1 ]) strand(S, t => polar(stem(t), side * PI / 2, .02 * (1 - .75 * t)));
      for (let i = 0; i < 6; i++) leaf(S, stem(.1 + i * .051), i * golden, .48 - i * .032, .2, .045, -.13);
      for (let i = 0; i < 5; i++) leaf(S, stem(1), i * TAU / 5 + .25, .16 + .035 * (i % 2), .23 - .026 * i, .02, -.04);
      for (let i = 0; i < 3; i++) {
        const a = i * TAU / 3 - .27, hub = stem(.97 - i * .035);
        const calyx = polar(hub, a, .22 - .04 * i, -.084);
        arch(S, hub, polar(hub, a, .1, .065), calyx);
        const len = [ .34, .29, .2 ][i], width = [ .14, .11, .05 ][i];
        const surface = (t, b) => polar(polar(calyx, a, .09 * t, -len * t), b, width * (.15 + .73 * Math.sin(PI * t / 2) + .12 * Math.cos(3 * b) * t ** 4), .02 * Math.sin(b) * t);
        for (let j = 0; j < 7; j++) strand(S, t => surface(t, j * TAU / 7));
        strand(S, t => surface(1, t * TAU));
        if (!i) for (let j = 0; j < 3; j++) {
          const tip = polar(calyx, j * TAU / 3, .056, -len - .015);
          arch(S, calyx, lift(tip, .12), tip);
          D.push([ ...tip, 1.15, r() * TAU ]);
        }
      }
    },
    passionflower: function passionflower(S, D, r) {
      const root = t => [ .42 * Math.sin(TAU * 1.08 * t) + .41 * t, 2.02 * t, -.36 * Math.sin(4.3 * t) ];
      for (let j = 0; j < 4; j++) strand(S, t => polar(root(t), j * TAU / 4 + t * 3.1, .052 * (1 - .55 * t)));
      for (const [t, a, h] of [ [ .23, 3.1, .32 ], [ .49, .15, .2 ], [ .74, 2.8, .21 ] ]) {
        const p = root(t), q = polar(p, a, .42, h);
        arch(S, p, polar(p, a, .19, h + .025), q);
        for (const side of [ -.68, 0, .68 ]) leaf(S, q, a + side, .41 - .1 * Math.abs(side), .16, .057, -.04);
        const tendril = polar(p, a + .21, .28, .18);
        arch(S, p, polar(p, a, .22, .24), tendril);
        strand(S, u => {
          const phase = u * TAU * 1.54;
          return polar(tendril, a, .13 * (1 - Math.cos(phase) * (1 - u)), .14 * Math.sin(phase) * (1 - u));
        });
      }
      const p = root(1), u = [ 1, 0, 0 ], v = [ 0, .9, -.436 ], n = [ 0, .436, .9 ];
      const face = (a, rad, depth) => add(p, add(add(mul(u, rad * Math.cos(a)), mul(v, rad * Math.sin(a))), mul(n, depth)));
      for (let i = 0; i < 10; i++) {
        const a = i * TAU / 10, width = i % 2 ? .22 : .17, length = i % 2 ? 1.1 : 1.2;
        for (const side of [ -1, 0, 1 ]) strand(S, t => face(a + side * width * Math.sin(PI * t), length * t, -.16 * t + .28 * t ** 4));
      }
      for (let i = 0; i < 66; i++) {
        const a = i * TAU / 66, outer = i % 3 !== 1;
        strand(S, t => face(a + (.13 + i % 3 * .024) * t ** 3, .24 + (outer ? .73 : .47) * t, .12 + .16 * Math.sin(PI * t) + (outer ? .085 : .15) * t));
        if (i % 4 === 0) D.push([ ...face(a, .48, .24), .73, r() * TAU ]);
      }
      for (const radius of [ .19, .24, .31 ]) strand(S, t => face(t * TAU, radius, .13));
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5, q = face(a, .25, .42);
        arch(S, face(0, 0, .41), face(a, .16, .48), q);
        loop(S, q, u, v, .046, .029);
      }
      for (let i = 0; i < 3; i++) {
        const a = i * TAU / 3, q = face(a, .16, .67);
        arch(S, face(0, 0, .42), face(a, .05, .67), q);
        loop(S, q, u, v, .043, .031);
      }
      strand(S, t => face(0, .012, .69 * t));
    },
    redwood: function redwood(S, D, r) {
      const bole = t => [ -.13 + .17 * Math.sin(3.4 * t), 3.56 * t, .16 * t ];
      for (let i = 0; i < 12; i++) strand(S, t => polar(bole(t), i * TAU / 12 + .43 * t, .28 * (1 - .83 * t) + .19 * Math.exp(-12 * t)));
      for (let i = 0; i < 9; i++) {
        const a = i * golden, tip = polar(origin, a, .85 + .32 * r(), .028);
        for (const s of [ -1, 1 ]) arch(S, polar(bole(.17), a + s * .33, .22), polar(origin, a + s * .17, .48, .15), tip);
      }
      [ [ .55, -.92, .06, 3.04 ], [ .6, .94, .34, 2.74 ], [ .81, .62, -.5, 3.39 ], [ .89, -.41, -.21, 3.45 ] ].forEach(([t, x, z, h], index) => {
        const p = bole(t), q = [ x, h, z ], trunk = arch(S, p, [ x * .9, p[1] - .11, z * .83 ], q);
        for (const a of [ 0, 2.1, 4.2 ]) strand(S, u => polar(trunk(u), a, .085 * (1 - u)));
        for (let j = 0; j < 7; j++) {
          const t = .37 + j * .084, g = .58 - j * .045, a = j * golden + index * .38;
          const branch = arch(S, trunk(t), polar(trunk(t), a, g * .54, -.1), polar(trunk(t), a, g, .13));
          for (const side of [ -1, 1 ]) {
            const b = a + side * .8, twig = arch(S, branch(.56), polar(branch(.56), b, g * .3, .08), polar(branch(.65), b, g * .55, .072));
            for (let k = 1; k <= 3; k++) leaf(S, twig(k / 4), b + side * .62, g * (.42 - .085 * k), .08, .018, -.03);
          }
          if (j < 3 && index < 3) for (const v of [ .57, .72, .95 ]) {
            const p = branch(v), hang = .13 + r() * .21;
            strand(S, u => polar(p, a + .3 * u, .084 * u, -hang * u + .03 * Math.sin(u * PI)));
          }
        }
      });
      for (let i = 0; i < 12; i++) {
        const h = i < 4 ? 2.42 + i * .175 : .025, a = i * golden, p = polar(origin, a, i < 4 ? .22 : .82, h);
        const spine = arch(S, p, polar(p, a, .19, .3), polar(p, a, .37, .21));
        for (let j = 1; j <= 5; j++) {
          const t = j / 6;
          for (const s of [ -1, 1 ]) leaf(S, spine(t), a + s * 1.28, .13 * Math.sin(PI * t), .05, .012, -.024);
        }
      }
      for (let i = 0; i < 58; i++) D.push([ 2.4 * (r() - .5), .55 + 2.6 * r(), 1.6 * (r() - .5), .35 + .42 * r(), r() * TAU ]);
    }
  };
}

function botanicalModels({strand: strand, petal: petal, loop: loop, quad: quad, flat: flat, add: add, mul: mul, norm: norm, sideOf: sideOf, TAU: TAU, L: L}) {
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));
  const UP = [ 0, 1, 0 ], X = [ 1, 0, 0 ], Z = [ 0, 0, 1 ];
  const middle = Math.floor(L / 2);
  const tip = L - 1;
  const stalk = (base, angle, reach, height) => t => add(base, [ Math.cos(angle) * reach * t * t, height * t, Math.sin(angle) * reach * t * t ]);
  const anchors = (children, set, id, point, index) => {
    if (children[index]) set.set(children[index].id, [ id, point ]);
  };
  const groves = (children, size, grow) => {
    for (let start = 0; start < children.length; start += size) {
      const i = start / size;
      grow(children.slice(start, start + size), mul(flat(i * GOLDEN), .52 * Math.sqrt(i)), i * GOLDEN);
    }
  };
  return {
    redwood(S, kids, rng, A) {
      groves(kids, 7, (group, base, turn) => {
        const h = 1.24;
        for (const a of [ 0, 2.1, 4.2 ]) strand(S, t => add(base, add(mul(flat(a), .055 * (1 - t)), [ 0, h * t, 0 ])));
        group.forEach((_, i) => {
          const y = .4 + .67 * (i + 1) / group.length, at = add(base, [ 0, y, 0 ]), a = turn + i * GOLDEN, r = .4 * (1 - y / (h * 1.28));
          anchors(group, A, strand(S, quad(at, add(at, mul(flat(a), r * .52)), add(at, add(mul(flat(a), r), [ 0, .11, 0 ])))), tip, i);
          for (let j = 0; j < 6; j++) {
            const b = a + j * TAU / 6, point = add(at, mul(flat(b), r * .48));
            strand(S, quad(at, add(at, mul(flat(b), r * .26)), point));
            petal(S, point, norm(add(flat(b), [ 0, .42, 0 ])), sideOf(flat(b)), r * .78, r * .17);
          }
        });
      });
    },
    horsetail(S, kids, rng, A) {
      groves(kids, 7, (group, base, turn) => {
        const trunk = stalk(base, turn, .05, 1.08);
        strand(S, trunk);
        group.forEach((_, i) => {
          const t = .28 + .61 * (i + 1) / group.length, at = trunk(t), r = .34 * (1 - .63 * t);
          loop(S, at, X, Z, .034, .034);
          for (let j = 0; j < 9; j++) {
            const d = flat(turn + j * TAU / 9 + i * .31);
            const id = strand(S, quad(at, add(at, mul(d, .66 * r)), add(at, add(mul(d, r), [ 0, r * .56, 0 ]))));
            if (!j) anchors(group, A, id, tip, i);
          }
        });
      });
    },
    foxglove(S, kids, rng, A) {
      groves(kids, 6, (group, base, turn) => {
        const a = turn + rng() * TAU, spire = stalk(base, a, .085, 1.18);
        strand(S, spire);
        for (let i = 0; i < 4; i++) {
          const b = a + i * GOLDEN + .4, d = norm(add(flat(b), [ 0, .28, 0 ]));
          const at = spire(.05 + i * .035), length = .34 - i * .025;
          petal(S, at, d, sideOf(d), length, .082, UP, -.055);
        }
        const count = Math.max(4, group.length);
        for (let i = 0; i < count; i++) {
          const frac = i / Math.max(1, count - 1);
          const at = spire(.38 + frac * .54), angle = a + i * GOLDEN * .85, out = flat(angle);
          const calyx = add(at, add(mul(out, .075), [ 0, -.015, 0 ]));
          strand(S, quad(at, add(at, add(mul(out, .045), [ 0, .018, 0 ])), calyx));
          const bellLen = .145 - frac * .035, bellR = .056 - frac * .012;
          const axis = norm(add(mul(out, .52), [ 0, -.86, 0 ]));
          const u = sideOf(axis), v = norm(add(mul(out, .86), [ 0, .52, 0 ]));
          for (let j = 0; j < 4; j++) {
            const th = j * TAU / 4, rad = add(mul(u, Math.cos(th)), mul(v, Math.sin(th)));
            strand(S, t => add(add(calyx, mul(axis, bellLen * t)), mul(rad, bellR * (.24 + .76 * Math.pow(t, .72) + .16 * t * t))));
          }
          const mouth = add(calyx, mul(axis, bellLen));
          anchors(group, A, loop(S, mouth, u, v, bellR * 1.12, bellR * 1.04), middle, i);
        }
      });
    },
    artichoke(S, kids, rng, A) {
      groves(kids, 6, (group, base, turn) => {
        const a = turn + rng() * TAU;
        for (let i = 0; i < 5; i++) {
          const angle = a + i * GOLDEN, d = flat(angle), side = sideOf(d), at = add(base, [ 0, .035 + i * .012, 0 ]);
          const length = .39 + i % 3 * .043;
          const rib = t => add(add(at, mul(d, length * t)), [ 0, .68 * t - .6 * t * t, 0 ]);
          strand(S, rib);
          strand(S, t => {
            const b = t * TAU, s = (1 - Math.cos(b)) / 2;
            const w = .093 * Math.sin(b) * (1 - s * .46) * (.57 + .43 * Math.cos(s * TAU * 5));
            return add(rib(s), mul(side, w));
          });
        }
        for (let i = 0; i < 2; i++) {
          const angle = a + i * GOLDEN, stem = stalk(base, angle, i ? .28 : .07, i ? .7 : .93);
          const side = sideOf(flat(angle)), at = stem(1), r = i ? .126 : .162, h = i ? .22 : .28;
          for (const offset of [ -1, 0, 1 ]) strand(S, t => add(stem(t), mul(side, offset * (.028 - .015 * t))));
          for (let j = 0; j < 3; j++) {
            const n = j === 2 ? 4 : 5, low = j * .26, high = .53 + j * .235;
            for (let k = 0; k < n; k++) {
              const b = angle + j * GOLDEN + k * TAU / n;
              const id = strand(S, t => {
                const c = t * TAU, s = (1 - Math.cos(c)) / 2, y = low + (high - low) * s;
                const width = (j === 2 ? .88 : .77) * Math.sin(c) * (1 - s * .48);
                const radius = r * (.14 + .86 * Math.sin(y * Math.PI)) + .023 * s * s * (1 - y);
                return add(add(at, mul(flat(b + width), radius)), [ 0, h * y, 0 ]);
              });
              if (!k) anchors(group, A, id, middle, j * 2 + i);
            }
          }
        }
      });
    }
  };
}

function specimenModels({strand: strand, petal: petal, loop: loop, quad: quad, flat: flat, add: add, mul: mul, norm: norm, sideOf: sideOf, TAU: TAU, L: L}) {
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));
  const UP = [ 0, 1, 0 ], X = [ 1, 0, 0 ], Z = [ 0, 0, 1 ];
  const middle = Math.floor(L / 2);
  const tip = L - 1;
  const anchors = (children, set, id, point, index) => {
    if (children[index]) set.set(children[index].id, [ id, point ]);
  };
  const dot = (D, p, size = 1.2) => {
    if (D) D.push([ p[0], p[1], p[2], size, 0 ]);
  };
  const veinedBlade = (S, rib, s, hw, veins = true) => {
    strand(S, rib);
    for (const side of [ -1, 1 ]) {
      strand(S, t => add(rib(t), mul(s, side * hw * Math.sin(t * Math.PI) * (1 - .3 * t))));
      strand(S, t => add(rib(t), mul(s, side * hw * .48 * Math.sin(t * Math.PI) * (1 - .3 * t))));
    }
    if (veins) strand(S, t => {
      const seg = t * 10, side = Math.floor(seg) % 2 === 0 ? 1 : -1;
      const frac = seg - Math.floor(seg);
      const u = Math.min(.95, .08 + .84 * t);
      const w = hw * .82 * Math.sin(u * Math.PI) * (1 - .3 * u);
      return add(rib(u), mul(s, side * w * (frac < .5 ? frac * 2 : 2 - frac * 2)));
    });
  };
  return {
    crownImperial(S, kids, rng, A, D) {
      const turn = rng() * TAU;
      const spine = t => [ Math.sin(t * 2.2 + turn) * .026 * t, .96 * t, Math.cos(t * 2.2 + turn) * .02 * t ];
      for (let f = 0; f < 6; f++) {
        const a = turn + f * TAU / 6, fl = flat(a);
        strand(S, t => add(spine(t), mul(fl, .027 * (1 - .35 * t))));
      }
      for (let i = 0; i < 24; i++) {
        const a = i * TAU / 24 + rng() * .12;
        dot(D, [ Math.cos(a) * (.11 + i % 2 * .032), .012, Math.sin(a) * (.11 + i % 2 * .032) ], .85);
      }
      for (let i = 0; i < 8; i++) {
        const a = turn + i * GOLDEN + .25, d = flat(a), s = sideOf(d);
        const startY = .05 + i % 4 * .068, at = spine(startY / .96);
        const reach = .45 + i % 3 * .05, peak = .27 + i % 3 * .055;
        const rib = t => add(at, add(mul(d, reach * t), [ 0, peak * Math.sin(t * Math.PI * .88) - .15 * t * t, 0 ]));
        veinedBlade(S, rib, s, .048, true);
      }
      const summit = spine(1);
      for (let i = 0; i < 9; i++) {
        const a = turn + i * TAU / 9 + .18, d = flat(a), s = sideOf(d);
        const len = .19 + i % 2 * .055;
        const bract = t => add(summit, add(mul(d, len * t), [ 0, .145 * Math.sin(t * Math.PI * .72) + .04 * t, 0 ]));
        strand(S, bract);
        for (const side of [ -1, 1 ]) strand(S, t => add(bract(t), mul(s, side * .019 * Math.sin(t * Math.PI))));
      }
      const hub = spine(.95);
      const count = Math.max(5, Math.min(8, kids.length));
      for (let i = 0; i < count; i++) {
        const a = turn + i * TAU / count + .3, out = flat(a), side = sideOf(out);
        const reach = .165 + i % 2 * .045;
        const calyx = add(hub, add(mul(out, reach), [ 0, -.055 - i % 2 * .03, 0 ]));
        strand(S, quad(hub, add(hub, add(mul(out, reach * .65), [ 0, .075, 0 ])), calyx));
        const bellLen = .24, bellR = .092;
        const axis = norm(add(mul(out, .15), [ 0, -.99, 0 ]));
        const u = side, v = norm(add(mul(out, .99), [ 0, .15, 0 ]));
        for (let r = 0; r < 9; r++) {
          const th = r * TAU / 9, rad = add(mul(u, Math.cos(th)), mul(v, Math.sin(th)));
          strand(S, t => {
            const flare = .2 + .8 * Math.pow(t, .62) + .28 * Math.pow(t, 3.2);
            return add(add(calyx, mul(axis, bellLen * t)), mul(rad, bellR * flare));
          });
        }
        loop(S, add(calyx, mul(axis, bellLen * .56)), u, v, bellR * .78, bellR * .76, .012);
        const mouth = add(calyx, mul(axis, bellLen));
        const rim = loop(S, mouth, u, v, bellR * 1.24, bellR * 1.18, .018);
        anchors(kids, A, rim, middle, i);
        for (let st = 0; st < 3; st++) {
          const sa = st * TAU / 3 + a, sdir = add(mul(u, Math.cos(sa)), mul(v, Math.sin(sa)));
          strand(S, t => add(add(calyx, mul(axis, bellLen * .95 * t)), mul(sdir, bellR * .28 * t)));
        }
        for (let p = 0; p < 16; p++) {
          const pa = rng() * TAU, pr = rng() * .12, drop = .015 + rng() * .16;
          dot(D, add(mouth, add(mul(flat(pa), pr), [ 0, -drop, 0 ])), .8 + rng() * .75);
        }
      }
      for (let i = count; i < kids.length; i++) {
        const a = turn + i * GOLDEN, out = flat(a);
        const k = strand(S, quad(hub, add(hub, mul(out, .12)), add(hub, add(mul(out, .22), [ 0, -.18, 0 ]))));
        anchors(kids, A, k, tip, i);
      }
    },
    sporeFountain(S, kids, rng, A, D, lite) {
      const turn = rng() * TAU, dir = flat(turn), side = sideOf(dir), tall = lite ? .6 : .72;
      const stem = t => add(mul(dir, .075 * Math.sin(t * Math.PI * 1.35)), add(mul(side, .03 * Math.sin(t * Math.PI)), [ 0, tall * t, 0 ]));
      for (let f = 0; f < 5; f++) {
        const a = turn + f * TAU / 5;
        strand(S, t => add(stem(t), mul(flat(a + t * 2.4), .02 * (1 - .25 * t))));
      }
      const neck = stem(1);
      loop(S, neck, X, Z, .048, .048);
      for (let c = 0; c < (lite ? 0 : 10); c++) {
        const a = turn + c * TAU / 10, fl = flat(a);
        strand(S, t => add(neck, add(mul(fl, .045 + .035 * t), [ 0, -.018 * t, 0 ])));
      }
      const capH = lite ? .25 : .3, capR = lite ? .15 : .18, meridians = lite ? 9 : 14;
      for (let m = 0; m < meridians; m++) {
        const a = turn + m * TAU / meridians, fl = flat(a);
        strand(S, t => {
          const r = capR * (.2 + .8 * Math.sin(t * Math.PI * .88));
          return add(neck, add(mul(fl, r), [ 0, capH * t, 0 ]));
        });
      }
      if (!lite) loop(S, add(neck, [ 0, capH * .3, 0 ]), X, Z, capR * .84, capR * .84);
      loop(S, add(neck, [ 0, capH * .58, 0 ]), X, Z, capR * 1, capR * 1);
      loop(S, add(neck, [ 0, capH * .85, 0 ]), X, Z, capR * .74, capR * .74);
      const crown = add(neck, [ 0, capH, 0 ]);
      const lobes = lite ? 8 : Math.max(12, Math.min(16, kids.length + 4));
      for (let i = 0; i < lobes; i++) {
        const a = turn + i * TAU / lobes, d = norm(add(flat(a), [ 0, .44, 0 ])), sd = sideOf(flat(a));
        const k = petal(S, crown, d, sd, .145, .038, UP, .035);
        strand(S, t => add(crown, add(mul(d, .135 * t), [ 0, .035 * Math.sin(t * Math.PI), 0 ])));
        anchors(kids, A, k, middle, i);
      }
      for (let i = lobes; i < kids.length; i++) {
        const a = turn + i * GOLDEN, radius = .17 + .1 * (i % 5) / 4;
        const end = add(crown, add(mul(flat(a), radius), [ 0, -.028 * (i % 7), 0 ]));
        const filament = strand(S, quad(crown, add(crown, add(mul(flat(a), radius * .65), [ 0, .12, 0 ])), end));
        dot(D, end, 1.2);
        anchors(kids, A, filament, tip, i);
      }
      const streams = lite ? 10 : 22, steps = lite ? 6 : 11;
      for (let stream = 0; stream < streams; stream++) {
        const a = turn + stream * TAU / streams + (rng() - .5) * .22;
        const maxR = (lite ? .2 : .27) + rng() * .15;
        for (let step = 0; step < steps; step++) {
          const u = (step + rng() * .85) / steps;
          const r = .09 + (maxR - .09) * Math.pow(u, .5);
          const y = (neck[1] + capH) * (1 - u * u * .96) + .03 * Math.sin(u * Math.PI);
          const jitter = (rng() - .5) * .048;
          dot(D, [ Math.cos(a + jitter) * r, Math.max(.015, y), Math.sin(a + jitter) * r ], .9 + rng() * 1);
        }
      }
      for (let p = 0; p < (lite ? 24 : 150); p++) {
        const a = rng() * TAU;
        const r = .15 + Math.pow(rng(), .72) * .3;
        const y = .01 + rng() * .055 * (1 - Math.abs(r - .3) / .22);
        dot(D, [ Math.cos(a) * r, Math.max(.008, y), Math.sin(a) * r ], .95 + rng() * 1.15);
      }
    },
    passionflower(S, kids, rng, A, D, lite) {
      const turn = rng() * TAU;
      const h = lite ? .64 : .78, bloom = lite ? .8 : 1;
      const stem = (t, off = turn) => [ Math.cos(t * TAU * 1.5 + off) * (.032 * (1 - .3 * t)), h * t, Math.sin(t * TAU * 1.5 + off) * (.032 * (1 - .3 * t)) ];
      for (let f = 0; f < (lite ? 1 : 3); f++) strand(S, t => stem(t, turn + f * TAU / 3));
      for (let i = 0; i < (lite ? 2 : 4); i++) {
        const a = turn + i * TAU / 4 + .7, out = flat(a), s = sideOf(out);
        const start = stem((.22 + i * .14) / h);
        strand(S, t => {
          const coil = t * TAU * 2.8, w = .026 * Math.min(1, 6 * t);
          return add(start, add(mul(out, .25 * t + w * Math.cos(coil)), add(mul(s, w * Math.sin(coil)), [ 0, .06 * Math.sin(t * Math.PI), 0 ])));
        });
      }
      for (let i = 0; i < (lite ? 2 : 4); i++) {
        const a = turn + i * GOLDEN + .4, d = flat(a);
        const at = stem((.15 + i * .1) / h);
        const stemEnd = add(at, add(mul(d, .14), [ 0, .05, 0 ]));
        strand(S, quad(at, add(at, mul(d, .08)), stemEnd));
        for (const off of [ -.85, 0, .85 ]) {
          const ld = flat(a + off), ls = sideOf(ld);
          const len = off === 0 ? .18 : .135;
          const rib = t => add(stemEnd, add(mul(ld, len * t), [ 0, .035 * Math.sin(t * Math.PI) - .02 * t * t, 0 ]));
          veinedBlade(S, rib, ls, off === 0 ? .044 : .034, true);
        }
      }
      const center = [ 0, h + .04, 0 ];
      const tilt = flat(turn + .3);
      const normal = norm(add(mul(tilt, .42), [ 0, .91, 0 ]));
      const u = sideOf(tilt), v = norm(add(mul(tilt, -.91), [ 0, .42, 0 ]));
      const inPlane = (th, r) => add(mul(u, Math.cos(th) * r), mul(v, Math.sin(th) * r));
      const totalPetals = Math.max(10, kids.length);
      for (let i = 0; i < 10; i++) {
        const th = i * TAU / 10, dir = inPlane(th, 1), side = inPlane(th + Math.PI / 2, 1);
        const len = bloom * (i % 2 === 0 ? .35 : .31), w = bloom * (i % 2 === 0 ? .072 : .058);
        const pdir = norm(add(dir, mul(normal, -.14)));
        const k = petal(S, center, pdir, side, len, w, normal, .05);
        strand(S, t => add(center, add(mul(pdir, len * t), mul(normal, .05 * Math.sin(t * Math.PI)))));
        for (const sv of [ -.38, .38 ]) strand(S, t => add(center, add(mul(pdir, len * t), add(mul(side, sv * w * Math.sin(t * Math.PI)), mul(normal, .045 * Math.sin(t * Math.PI))))));
        anchors(kids, A, k, middle, i);
      }
      const filaments = lite ? 16 : 32;
      for (let i = 0; i < filaments; i++) {
        const th = i * TAU / filaments, dir = inPlane(th, 1), side = inPlane(th + Math.PI / 2, 1);
        const len = bloom * (i % 2 === 0 ? .22 : .16);
        strand(S, t => add(center, add(mul(dir, .045 + len * t), add(mul(side, .008 * Math.sin(t * TAU * 1.5)), mul(normal, .048 * Math.sin(t * Math.PI * .85) + .02 * t)))));
      }
      loop(S, add(center, mul(normal, .05)), u, v, .25 * bloom, .25 * bloom);
      if (!lite) loop(S, add(center, mul(normal, .046)), u, v, .14, .14);
      const spireTop = add(center, mul(normal, .23));
      strand(S, t => add(center, mul(normal, .23 * t)));
      for (let i = 0; i < 5; i++) {
        const th = i * TAU / 5 + .2, dir = inPlane(th, 1), side = inPlane(th + Math.PI / 2, 1);
        const anther = add(spireTop, add(mul(dir, .115), mul(normal, -.02)));
        const k = strand(S, quad(spireTop, add(spireTop, add(mul(dir, .06), mul(normal, .03))), anther));
        loop(S, anther, dir, side, .022, .011);
        if (10 + i < totalPetals) anchors(kids, A, k, tip, 10 + i);
      }
      for (let i = 15; i < kids.length; i++) {
        const a = i * GOLDEN, radius = .17 + .046 * (i % 4);
        const start = add(center, inPlane(a, .045));
        const end = add(center, add(inPlane(a + .13, radius), mul(normal, .032 * (1 + i % 3))));
        const filament = strand(S, quad(start, add(center, add(inPlane(a, radius * .7), mul(normal, .075))), end));
        anchors(kids, A, filament, tip, i);
      }
      for (let i = 0; i < 3; i++) {
        const th = i * TAU / 3 + .5, dir = inPlane(th, 1), side = inPlane(th + Math.PI / 2, 1);
        const stigma = add(spireTop, add(mul(dir, .07), mul(normal, .09)));
        strand(S, quad(spireTop, add(spireTop, mul(normal, .08)), stigma));
        loop(S, stigma, dir, side, .016, .016);
      }
      for (let p = 0; p < (lite ? 0 : 80); p++) {
        const th = rng() * TAU, r = .13 + rng() * .23, lift = (rng() - .35) * .16;
        dot(D, add(center, add(inPlane(th, r), mul(normal, lift))), .8 + rng() * .8);
      }
    }
  };
}

function canopyGrowth({strand: strand, petal: petal, loop: loop, quad: quad, flat: flat, add: add, mul: mul, norm: norm, sideOf: sideOf, TAU: TAU, line: line, UP: UP}) {
  const origin = [ 0, 0, 0 ], golden = 2.399963229728653;
  const radial = (p, a, d, h = 0) => add(p, [ Math.cos(a) * d, h, Math.sin(a) * d ]);
  const arc = (S, p, a, reach, rise, bow = 0) => {
    const path = quad(p, radial(p, a, reach * .4, rise * .55 + bow), radial(p, a, reach, rise));
    strand(S, path);
    return path;
  };
  const leaf = (S, p, a, reach, rise, width, curl = 0) => {
    const d = radial(origin, a, reach, rise);
    petal(S, p, norm(d), sideOf(flat(a)), Math.hypot(reach, rise), width, UP, curl);
  };
  const dot = (D, p, r) => D.push([ ...p, .75 + r() * .45, r() * TAU ]);
  const shoot = (S, a, h, reach = .035) => arc(S, origin, a, reach, h);
  const circle = (S, p, radius) => loop(S, p, flat(0), flat(Math.PI / 2), radius, radius);
  function umbel(S, D, p, a, radius, count, r) {
    for (let i = 0; i < count; i++) {
      const b = a + TAU * i / count, tip = arc(S, p, b, radius, radius * .62)(1);
      for (let j = 0; j < 4; j++) {
        const end = radial(tip, j * TAU / 4 + b, radius * .19, radius * .15);
        line(S, tip, end);
        dot(D, end, r);
      }
    }
  }
  function lilyCup(S, p, a, size, open) {
    for (let j = 0; j < 6; j++) {
      const b = a + j * TAU / 6;
      leaf(S, p, b, size * open, size, size * .23, -size * open * .52);
    }
  }
  function feather(S, p, a, w, rise, pairs) {
    const spine = arc(S, p, a, w, rise, w * .52);
    for (let j = 1; j <= pairs; j++) {
      const t = j / (pairs + 1), spread = w * (.09 + .22 * Math.sin(t * Math.PI));
      for (const sign of [ -1, 1 ]) leaf(S, spine(t), a + sign, spread, -spread * .3, spread * .11);
    }
  }
  function boughs(S, trunk, layers, reach, count) {
    for (let i = 0; i < layers; i++) {
      const q = i / layers, w = reach * (1 - .83 * q);
      for (let j = 0; j < count; j++) {
        const a = i * golden + j * TAU / count, branch = arc(S, trunk(.26 + q * .7), a, w, .035, -w * .29);
        for (const sign of [ -1, 1 ]) leaf(S, branch(.43), a + sign * .59, w * .52, w * .05, w * .1);
      }
    }
  }
  function fiddle(S, a, h) {
    const stem = arc(S, origin, a, h * .26, h);
    strand(S, t => {
      const b = Math.PI + t * TAU * 1.14, w = h * .28 * (1 - t * .85);
      return radial(stem(1), a, h * .28 + w * Math.cos(b), -w * Math.sin(b));
    });
  }
  function culm(S, p, a, h, reach, w, joints) {
    const stalk = arc(S, p, a, reach, h);
    for (const sign of [ -1, 1 ]) strand(S, t => radial(stalk(t), a + Math.PI / 2, sign * w * (1 - t * .65)));
    for (let i = 1; i <= joints; i++) circle(S, stalk(i / (joints + 1)), w * (1 - i / (joints + 1) * .6));
    return stalk;
  }
  return {
    hogweed: {
      sprout(S, A, D, r) {
        const stem = shoot(S, .5, .28);
        for (let i = 0; i < 3; i++) leaf(S, stem(i * .22), i * golden, .17, .08, .058);
        umbel(S, D, stem(1), .5, .064, 4, r);
      },
      specimen(S, A, D, r, base) {
        base();
        const stem = shoot(S, 1.1, 1.04);
        for (let j = 0; j < 7; j++) {
          const a = j * golden, branch = arc(S, stem(.65 + .045 * j), a, .23 + .045 * (j % 3), .26, -.045);
          umbel(S, D, branch(1), a, .12 + .024 * (j % 2), 6, r);
        }
      }
    },
    lily: {
      sprout(S) {
        const stalk = shoot(S, 1.2, .26);
        leaf(S, origin, 0, .12, .23, .042);
        leaf(S, origin, 3.7, .16, .15, .044);
        lilyCup(S, stalk(1), 0, .087, .25);
      },
      specimen(S, A, D, r, base) {
        base();
        const stem = shoot(S, .5, .93);
        for (let i = 0; i < 5; i++) {
          const a = i * golden, p = arc(S, stem(.4 + .13 * i), a, .27, .18, .1)(1);
          lilyCup(S, p, a, .22, 1.13);
          for (let j = 0; j < 3; j++) dot(D, arc(S, p, a + j * TAU / 3, .048, .15)(1), r);
        }
      }
    },
    palm: {
      sprout(S) {
        const stem = shoot(S, .8, .1);
        for (let i = 0; i < 3; i++) leaf(S, stem(1), i * golden, .16, .21 - i * .042, .027, -.04);
      },
      specimen(S, A, D, r, base) {
        base();
        const top = culm(S, origin, .55, 1.03, .23, .048, 9)(1);
        for (let j = 0; j < 9; j++) feather(S, top, j * TAU / 9, .49 + .065 * (j % 3), -.11 - .04 * (j % 2), 6);
      }
    },
    fern: {
      sprout(S) {
        fiddle(S, .3, .25);
        fiddle(S, 3.1, .17);
      },
      specimen(S, A, D, r, base) {
        base();
        for (let j = 0; j < 9; j++) {
          const a = j * golden, stem = arc(S, origin, a, .56 - .04 * (j % 3), .58 + .1 * (j % 4), .31);
          for (let k = 1; k <= 10; k++) {
            const t = k / 11, size = .19 * Math.sin(Math.PI * t) + .022;
            for (const sign of [ -1, 1 ]) leaf(S, stem(t), a + sign * 1, size, size * .42, size * .16);
          }
        }
        fiddle(S, .4, .52);
      }
    },
    dandelion: {
      sprout(S) {
        for (let i = 0; i < 5; i++) leaf(S, origin, i * golden, .16, .043 + i * .008, .037);
        const bud = shoot(S, .3, .15)(1);
        lilyCup(S, bud, 0, .052, .35);
      },
      specimen(S, A, D, r, base) {
        base();
        const head = shoot(S, .3, .92, .14)(1);
        for (let j = 0; j < 48; j++) {
          const y = 1 - 2 * (j + .5) / 48, a = j * golden, d = radial(origin, a, Math.sqrt(1 - y * y), y);
          const seed = add(head, mul(d, .28)), tangent = sideOf(d);
          line(S, head, seed);
          for (const sign of [ -1, 1 ]) line(S, seed, add(add(seed, mul(d, .046)), mul(tangent, sign * .035)));
          dot(D, seed, r);
        }
      }
    },
    bamboo: {
      sprout(S) {
        const stem = culm(S, origin, .8, .3, .045, .04, 3);
        for (let i = 0; i < 3; i++) leaf(S, stem(.13 + i * .24), i * golden, .043, .105, .03);
      },
      specimen(S, A, D, r, base) {
        base();
        for (let j = 0; j < 5; j++) {
          const a = j * golden, stem = culm(S, radial(origin, a, .085 + .025 * j), a, .89 + .1 * (j % 4), .17, .029, 7);
          for (let k = 0; k < 3; k++) {
            const b = a + (k % 2 ? -1 : 1), twig = arc(S, stem(.5 + k * .125), b, .2, .13);
            for (let n = 0; n < 4; n++) leaf(S, twig(.31 + n * .21), b + (n % 2 ? -.5 : .7), .15, .018, .018, -.082);
          }
        }
      }
    },
    redwood: {
      sprout(S) {
        const twig = shoot(S, .8, .35, .01);
        for (let k = 0; k < 5; k++) {
          const a = k * golden, branch = arc(S, twig(.24 + k * .13), a, .097 - k * .011, .026);
          for (const sign of [ -1, 1 ]) leaf(S, branch(.39), a + sign * .71, .04, .021, .011);
        }
      },
      specimen(S, A, D, r, base) {
        base();
        const stem = shoot(S, .75, 1.41, .018);
        for (let k = 0; k < 10; k++) {
          const a = k * TAU / 10, width = .14 + .09 * (k % 2);
          strand(S, t => radial(stem(t), a + t * .24, width * Math.exp(-12 * t) + .048 * (1 - t)));
        }
        boughs(S, t => stem(.25 + t * .75), 5, .36, 6);
      }
    }
  };
}

function flowerGrowth({strand: strand, loop: loop, quad: quad, add: add, mul: mul, flat: flat, TAU: TAU, UP: UP}) {
  const root = [ 0, 0, 0 ], golden = Math.PI * (3 - Math.sqrt(5));
  const polar = (p, a, reach, rise) => add(p, [ reach * Math.cos(a), rise, reach * Math.sin(a) ]);
  const lift = (p, h) => add(p, mul(UP, h));
  function stem(S, p, a, reach, h, bend = 0) {
    const end = polar(p, a, reach, h);
    strand(S, quad(p, polar(p, a, reach * .32, h * .57 + bend), end));
    return end;
  }
  function blade(S, p, a, reach, h, width, arch = 0, lobes = 0) {
    const spine = t => polar(p, a, reach * t, h * t + arch * Math.sin(Math.PI * t));
    strand(S, spine);
    strand(S, t => {
      const u = (1 - Math.cos(t * TAU)) / 2;
      const edge = width * Math.sin(t * TAU) * (lobes ? .75 - .25 * Math.cos(u * TAU * lobes) : 1);
      return polar(spine(u), a + Math.PI / 2, edge, Math.abs(edge) * .25);
    });
  }
  function rosette(S, p, n, reach, h, width, arch = 0, lobes = 0, start = 0) {
    for (let i = 0; i < n; i++) blade(S, p, start + i * TAU / n, reach, h, width, arch, lobes);
  }
  function bud(S, p, a, radius, height) {
    for (let i = 0; i < 5; i++) strand(S, t => polar(polar(p, a, height * .12 * t, height * t), a + i * TAU / 5, radius * Math.sin(t * Math.PI), 0));
  }
  function dust(D, p, radius, n) {
    for (let i = 0; i < n; i++) D.push([ ...polar(p, i * golden, radius * Math.sqrt((i + .5) / n), .025 * Math.cos(i)), 1.1, 0 ]);
  }
  function bell(S, p, a, h, width) {
    const surface = (t, b) => polar(polar(p, a, .8 * h * t, -h * t * t), b, width * (.16 + .84 * t), .3 * width * Math.cos(b - a) * t);
    for (let j = 0; j < 5; j++) strand(S, t => surface(t, j * TAU / 5));
    strand(S, t => surface(1, t * TAU));
  }
  const stages = (sprout, crown) => ({
    sprout: sprout,
    specimen(S, A, D, r, base) {
      base();
      crown(S, D, r);
    }
  });
  return {
    chrysanthemum: stages(S => {
      const p = stem(S, root, 1, .035, .28);
      for (let i = 0; i < 4; i++) blade(S, mul(p, .22 + .2 * i), i * golden, .17 - i * .02, .08, .046, .03, 3);
      bud(S, p, 0, .034, .054);
    }, (S, D) => {
      const p = stem(S, root, 2.9, .21, 1.12);
      for (let i = 0; i < 4; i++) rosette(S, lift(p, i * .024), 19 - i * 3, .34 - i * .074, .035 + i * .043, .028, .09 - i * .034, 0, i * golden);
      dust(D, lift(p, .17), .042, 12);
    }),
    foxglove: stages(S => {
      rosette(S, root, 5, .22, .1, .064, .048, 4);
      blade(S, root, 1.4, .08, .22, .037, .022);
    }, S => {
      const p = stem(S, root, 2.9, .3, 1.52);
      for (let i = 0; i < 10; i++) {
        const f = .48 + .053 * i, a = .4 + (i % 3 - 1) * .82;
        const stalk = stem(S, polar(root, 2.9, .3 * (.64 * f + .36 * f * f), p[1] * (1.14 * f - .14 * f * f)), a, .12 - i * .006, .025);
        bell(S, stalk, a, .21 - i * .012, .083 - i * .005);
      }
      bud(S, p, 0, .034, .09);
    }),
    artichoke: stages(S => {
      rosette(S, root, 4, .24, .12, .037, .035, 4);
      bud(S, root, .4, .056, .15);
    }, (S, D) => {
      const p = stem(S, root, 2.7, .16, .8);
      for (let i = 0; i < 5; i++) {
        const rad = .225 * Math.sin((i + .4) * Math.PI / 6);
        for (let j = 0; j < 9; j++) {
          const a = j * TAU / 9 + i * .37;
          blade(S, polar(p, a, rad, i * .075), a, (2.6 - i) * .042, .17, .065, -.03);
        }
      }
      dust(D, lift(p, .425), .13, 32);
      for (let i = 0; i < 5; i++) blade(S, lift(root, i * .09), i * golden, .48, .21, .1, .09, 5);
    })
  };
}

function oddityGrowth({strand: strand, petal: petal, loop: loop, quad: quad, flat: flat, add: add, mul: mul, norm: norm, sideOf: sideOf, TAU: TAU, L: L, line: line, polyline: polyline, UP: UP}) {
  const O = [ 0, 0, 0 ], X = flat(0), Z = flat(Math.PI / 2), golden = 2.399963;
  const polar = (p, a, radius, y) => add(p, add(mul(flat(a), radius), [ 0, y, 0 ]));
  const stem = (S, p, a, reach, height) => {
    const path = quad(p, polar(p, a, reach * .16, height * .68), polar(p, a, reach, height));
    strand(S, path);
    return path;
  };
  const blade = (S, p, a, reach, height, width) => {
    const axis = add(mul(flat(a), reach), [ 0, height, 0 ]);
    return petal(S, p, norm(axis), sideOf(flat(a)), Math.hypot(reach, height), width, UP, -reach * .16);
  };
  const ring = (S, p, radius) => loop(S, p, X, Z, radius, radius);
  const dot = (D, p, r, size = 1.25) => D.push([ ...p, size, r() * TAU ]);
  const capsule = (S, p, radius, height, ribs) => {
    for (let i = 0; i < ribs; i++) strand(S, t => polar(p, i * TAU / ribs, radius * Math.sin(Math.PI * t), height * t));
    ring(S, add(p, [ 0, height / 2, 0 ]), radius);
  };
  const mature = grow => (S, A, D, r, base) => {
    base();
    grow(S, D, r);
  };
  const cap = (S, p, h, R, ribs) => {
    const top = stem(S, p, .8, h * .14, h)(1);
    const profile = (a, t) => polar(top, a, R * t, R * (.45 - .59 * t * t + .04 * Math.cos(7 * a) * t));
    for (let i = 0; i < ribs; i++) {
      const a = i * TAU / ribs;
      strand(S, t => profile(a, t));
      strand(S, quad(profile(a, 1), polar(top, a, R * .55, -R * .2), add(top, [ 0, -.07 * h, 0 ])));
    }
    strand(S, t => profile(TAU * t, 1));
  };
  const crownShoot = (S, a, h, tiers) => {
    const axis = stem(S, O, a, h * .12, h);
    for (let i = 0; i < tiers; i++) {
      const t = (i + 1) / (tiers + 1), p = axis(t), reach = h * .26 * (1 - t * .64);
      let q;
      for (let j = 0; j < 7; j++) q = stem(S, p, a + j * TAU / 7 + i, reach, reach * .75)(.2);
      ring(S, [ p[0], q[1], p[2] ], Math.hypot(q[0] - p[0], q[2] - p[2]));
    }
    capsule(S, axis(1), h * .055, h * .17, 5);
  };
  const heads = (kids, size, draw) => {
    for (let i = 0; i < Math.max(kids.length, 1); i += size) {
      const n = i / size;
      draw(kids.slice(i, i + size), mul(flat(n * golden), .68 * Math.sqrt(n)), n * golden);
    }
  };
  const anchor = (A, kid, id, at = L - 1) => {
    if (kid) A.set(kid.id, [ id, at ]);
  };
  return {
    mushroom: {
      sprout(S) {
        cap(S, O, .14, .085, 5);
      },
      specimen: mature((S, D, r) => {
        cap(S, O, .79, .47, 25);
        const top = polar(O, .8, .79 * .14, .79);
        const axis = quad(O, polar(O, .8, .79 * .14 * .16, .79 * .68), top);
        const girth = t => .075 + .07 * (1 - t) ** 4 - .015 * t;
        for (let i = 0; i < 8; i++) strand(S, t => polar(axis(t * .93), i * TAU / 8 + .3 * t, girth(t * .93), 0));
        for (const t of [ .04, .6 ]) strand(S, u => polar(axis(t), u * TAU, girth(t) * (t > .5 ? 1.5 : 1.08), 0));
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8 + .3 * .66;
          strand(S, quad(polar(axis(.66), a, girth(.66), 0), polar(axis(.64), a, girth(.6) * 1.4, 0), polar(axis(.6), a, girth(.6) * 1.5, 0)));
        }
        for (let i = 0; i < 7; i++) {
          const a = i * golden;
          strand(S, quad(polar(O, a, .1, .03), polar(O, a + .2, .2, .004), polar(O, a + .3, .3 + .06 * (i % 3), .005)));
        }
        for (let i = 0; i < 35; i++) {
          const t = Math.sqrt((i + .5) / 35) * .96, a = i * golden;
          dot(D, polar(top, a, .47 * t, .47 * (.45 - .59 * t * t + .04 * Math.cos(7 * a) * t)), r, 1.8);
        }
      })
    },
    horsetail: {
      sprout(S) {
        crownShoot(S, .7, .2, 2);
      },
      specimen: mature(S => {
        crownShoot(S, .4, 1.26, 9);
      })
    },
    crownImperial: {
      sprout(S) {
        for (let i = 0; i < 4; i++) blade(S, O, i * golden, .084, .18 + i * .021, .026);
      },
      medium(S, A, D, r, base, kids) {
        heads(kids, 6, (group, p, a) => {
          const axis = stem(S, p, a, .035, .73), crown = axis(1);
          for (let j = 0; j < 6; j++) {
            blade(S, crown, a + j * golden, .11, .14, .023);
            blade(S, axis(.18 + j * .07), a + j * golden, .18, .1, .028);
          }
          const n = Math.max(3, group.length);
          for (let j = 0; j < n; j++) {
            const b = a + j * TAU / n, neck = stem(S, crown, b, .19, -.062)(1);
            for (let k = 0; k < 6; k++) strand(S, t => polar(neck, k * TAU / 6, .014 + .05 * Math.sin(t * 1.35), -.13 * t));
            const mouth = add(neck, [ 0, -.13, 0 ]);
            anchor(A, group[j], ring(S, mouth, .063), 0);
          }
        });
      }
    },
    sporeFountain: {
      sprout(S) {
        capsule(S, stem(S, O, .6, .041, .16)(1), .039, .1, 5);
      },
      medium(S, A, D, r, base, kids) {
        heads(kids, 8, (group, p, a) => {
          const neck = stem(S, p, a, .048, .48)(1);
          capsule(S, neck, .11, .19, 8);
          const mouth = add(neck, [ 0, .19, 0 ]), n = Math.max(3, group.length);
          for (let i = 0; i < n; i++) {
            const b = a + i * TAU / n, end = polar(mouth, b, .16 + .02 * (i % 3), .09);
            const id = strand(S, quad(mouth, polar(mouth, b, .09, .25), end));
            dot(D, end, r, 1.75);
            anchor(A, group[i], id);
          }
        });
      }
    },
    passionflower: {
      sprout(S) {
        const axis = stem(S, O, .5, .045, .19);
        for (const a of [ .25, 1.2, 2.1 ]) blade(S, axis(.64), a, .083, .046, .021);
        strand(S, t => polar(axis(1), t * TAU * 1.2, .033 * t, .051 * t));
      },
      medium(S, A, D, r, base, kids) {
        heads(kids, 9, (group, p, a) => {
          const axis = stem(S, p, a, .055, .6), flower = axis(1), n = Math.max(5, group.length);
          for (let i = 0; i < 3; i++) {
            const b = a + i * golden, leaf = axis(.21 + i * .19);
            for (const off of [ -.68, 0, .68 ]) blade(S, leaf, b + off, .15, .072, .029);
          }
          for (let i = 0; i < n; i++) {
            const b = a + i * TAU / n;
            anchor(A, group[i], blade(S, flower, b, .235, .051, .049), Math.floor(L / 2));
            for (let j = 0; j < 3; j++) {
              const angle = b + j * TAU / (3 * n);
              strand(S, t => polar(flower, angle + t * .22, .14 * t, .046 * Math.sin(t * 4.6) + .065 * t));
            }
          }
          const column = stem(S, flower, a, 0, .096)(1);
          for (let j = 0; j < 3; j++) blade(S, column, a + j * TAU / 3, .056, .018, .014);
        });
      }
    }
  };
}

export function createGarden(KG) {
  const L = 40;
  const TAU = Math.PI * 2, GOLDEN = Math.PI * (3 - Math.sqrt(5)), FLOOR = -1.06;
  const hash = s => {
    let h = 2166136261;
    for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
  };
  const rng = seed => {
    let s = seed >>> 0 || 1;
    return () => (s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296;
  };
  const add = (a, b) => [ a[0] + b[0], a[1] + b[1], a[2] + b[2] ];
  const mul = (a, s) => [ a[0] * s, a[1] * s, a[2] * s ];
  const norm = a => {
    const n = Math.hypot(a[0], a[1], a[2]) || 1;
    return [ a[0] / n, a[1] / n, a[2] / n ];
  };
  const cross3 = (a, b) => [ a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0] ];
  function strand(S, f) {
    const s = [];
    for (let i = 0; i < L; i++) s.push(f(i / (L - 1)));
    S.push(s);
    return S.length - 1;
  }
  const quad = (a, b, c) => t => add(add(mul(a, (1 - t) * (1 - t)), mul(b, 2 * t * (1 - t))), mul(c, t * t));
  const line = (S, a, b) => strand(S, t => add(a, mul(add(b, mul(a, -1)), t)));
  const UP = [ 0, 1, 0 ];
  const flat = a => [ Math.cos(a), 0, Math.sin(a) ];
  const sideOf = d => {
    const c = cross3(d, UP);
    return Math.hypot(...c) < 1e-6 ? [ 1, 0, 0 ] : norm(c);
  };
  const loop = (S, c, u, v, ru, rv, wob = 0) => strand(S, t => {
    const a = t * TAU;
    const k = 1 + wob * Math.sin(a * 5);
    return add(c, add(mul(u, Math.cos(a) * ru * k), mul(v, Math.sin(a) * rv * k)));
  });
  const petal = (S, base, dir, side, len, wid, bend = UP, curl = 0) => strand(S, t => {
    const th = t * TAU, s = (1 - Math.cos(th)) / 2;
    return add(add(add(base, mul(dir, len * s)), mul(side, wid * Math.sin(th) * (1 - s * .35))), mul(bend, curl * s * s));
  });
  const zigzag = (S, f, side, w, teeth = 9) => strand(S, t => add(f(t), mul(side, w * Math.sin(t * Math.PI * 2 * teeth) * Math.sin(Math.PI * t))));
  const lerp = (a, b, t) => add(a, mul(add(b, mul(a, -1)), t));
  const clump = (j, D) => j ? mul(flat(j * GOLDEN), D * Math.sqrt(j)) : [ 0, 0, 0 ];
  const chunks = (a, k) => {
    const o = [];
    for (let i = 0; i < a.length; i += k) o.push(a.slice(i, i + k));
    return o;
  };
  function umbelHead(S, at, size) {
    let first = null;
    for (let j = 0; j < 6; j++) {
      const a = j / 6 * TAU, out = mul(flat(a), size * .5);
      const id = strand(S, t => {
        if (t < .8) {
          const u = t / .8;
          return add(at, [ out[0] * u, size * .2 * Math.sin(u * Math.PI * .6), out[2] * u ]);
        }
        const u = (t - .8) / .2, f = size * .07 * u;
        return add(add(at, [ out[0], size * .2 * Math.sin(Math.PI * .6), out[2] ]), [ Math.cos(u * TAU * 2) * f, 0, Math.sin(u * TAU * 2) * f ]);
      });
      if (first == null) first = id;
    }
    return [ first, L - 1 ];
  }
  function frond(S, at, dir, len, droop = .5, curlTip = false) {
    const side = sideOf(dir);
    const f = t => {
      const p = add(add(at, mul(dir, len * t)), [ 0, len * (.35 * t - droop * t * t), 0 ]);
      if (!curlTip || t < .82) return p;
      const u = (t - .82) / .18, r = len * .06;
      return add(p, add(mul(dir, -r * Math.sin(u * TAU)), [ 0, r * (1 - Math.cos(u * TAU)), 0 ]));
    };
    const mid = strand(S, f);
    zigzag(S, t => f(t * .88), side, len * .2, 17);
    zigzag(S, t => f(.04 + t * .8), side, len * .13, 13);
    return [ mid, Math.floor(L * .55) ];
  }
  function lilyFlower(S, at, dir, size) {
    const d = norm(add(dir, [ 0, .6, 0 ])), u = sideOf(d), v = norm(cross3(u, d));
    let first = null;
    for (let j = 0; j < 6; j++) {
      const a = j / 6 * TAU, out = norm(add(mul(d, .8), add(mul(u, Math.cos(a) * .6), mul(v, Math.sin(a) * .6))));
      const id = petal(S, at, out, sideOf(out), size, size * .22, norm(add(mul(out, .3), [ 0, -1, 0 ])), size * .35);
      if (first == null) first = id;
    }
    return [ first, Math.floor(L / 2) ];
  }
  function clock(S, at, size) {
    let first = null;
    for (const off of [ 0, .37 ]) {
      const id = strand(S, t => {
        const i = Math.min(19, Math.floor(t * 20)), y = 1 - 2 * (i + .5) / 20, r = Math.sqrt(1 - y * y), th = i * GOLDEN + off;
        const out = t * 20 % 1 < .5;
        return out ? add(at, [ Math.cos(th) * r * size, y * size, Math.sin(th) * r * size ]) : at;
      });
      if (first == null) first = id;
    }
    return [ first, 0 ];
  }
  const CAP = {
    hogweed: 5,
    lily: 5,
    palm: 6,
    fern: 6,
    dandelion: 5,
    bamboo: 5,
    mushroom: 6,
    chrysanthemum: 6
  };
  const per = (kids, sp) => chunks(kids, CAP[sp]);
  const along = (i, n, a, b) => n === 1 ? b : a + (b - a) * i / (n - 1);
  const ringAngle = (i, n, a0) => a0 + (i - 1) / Math.max(1, n - 1) * TAU;
  const SPECIES = {
    hogweed(S, kids, r, A) {
      per(kids, "hogweed").forEach((g, j, all) => {
        const base = clump(j, .42), h = .5 + .18 * all.length + .05 * g.length - .1 * (j % 3) + r() * .08, out = j * GOLDEN;
        const top = add(base, [ (r() - .5) * .1, h, (r() - .5) * .1 ]);
        for (const o of [ -1, 1 ]) strand(S, t => add(add(base, mul(add(top, mul(base, -1)), t)), [ o * .01, 0, 0 ]));
        g.forEach((c, i) => {
          if (i === 0) return A.set(c.id, umbelHead(S, top, .3));
          const p = add(base, mul(add(top, mul(base, -1)), .8 - (i - 1) * .13)), a = out + (i % 2 ? 1.3 : -1.3) + (i - 1) * .45;
          const end = add(p, [ Math.cos(a) * .2, .08, Math.sin(a) * .2 ]);
          line(S, p, end);
          A.set(c.id, umbelHead(S, end, .2 - .015 * (i - 1)));
        });
      });
    },
    lily(S, kids, r, A) {
      per(kids, "lily").forEach((g, j) => {
        const a0 = j * GOLDEN, base = clump(j, .36), h = .7 + .1 * g.length - .1 * (j % 3) + r() * .1;
        const lean = mul(flat(a0 + 1), .12), stalk = quad(base, add(base, [ 0, h * .6, 0 ]), add(add(base, lean), [ 0, h, 0 ]));
        strand(S, stalk);
        for (const sg of [ -1, 1 ]) petal(S, base, norm(add(flat(a0 + sg * 1.4), [ 0, 3, 0 ])), flat(a0), .4, .035, flat(a0 + sg * 1.4), .12);
        g.forEach((c, i) => {
          const p = stalk(along(i, g.length, Math.max(.5, 1 - .13 * (g.length - 1)), 1)), a = a0 + i * 2.4, end = add(p, add(mul(flat(a), .14), [ 0, .05, 0 ]));
          line(S, p, end);
          A.set(c.id, lilyFlower(S, end, flat(a), .16 - .008 * i));
        });
      });
    },
    palm(S, kids, r, A) {
      per(kids, "palm").forEach((g, j, all) => {
        const a = j * GOLDEN + .3, base = clump(j, .32), h = .8 + .12 * all.length - .14 * (j % 3) + r() * .1;
        const lean = mul(flat(a), .12 + .08 * j), trunk = quad(base, add(base, [ 0, h * .5, 0 ]), add(add(base, lean), [ 0, h, 0 ]));
        strand(S, trunk);
        strand(S, t => add(trunk(t), [ .018 + .008 * Math.abs(Math.sin(t * Math.PI * 9)), 0, 0 ]));
        const crown = trunk(1);
        g.forEach((c, i) => A.set(c.id, frond(S, crown, flat(a + i / g.length * TAU + .4), .42 - .05 * (i % 2), .75 + .15 * (i % 2))));
      });
    },
    fern(S, kids, r, A) {
      per(kids, "fern").forEach((g, j) => {
        const base = clump(j, .3);
        g.forEach((c, i) => {
          const a = j * 1.3 + i / Math.max(1, g.length) * TAU, d = norm(add(flat(a), [ 0, 1.4, 0 ]));
          A.set(c.id, frond(S, base, d, .55 + r() * .15, .55, true));
        });
      });
    },
    dandelion(S, kids, r, A) {
      per(kids, "dandelion").forEach((g, j) => {
        const base = clump(j, .55);
        for (let k = 0; k < 3; k++) {
          const a = k * 2.1 + j;
          zigzag(S, t => add(base, add(mul(flat(a), .2 * t), [ 0, .01, 0 ])), flat(a + Math.PI / 2), .03, 4);
        }
        g.forEach((c, i) => {
          const a = ringAngle(i, g.length, j), top = add(base, add(mul(flat(a), i ? .24 : 0), [ 0, .48 + .13 * ((i + 1) % 3) + r() * .06, 0 ]));
          strand(S, quad(base, add(base, [ 0, .25, 0 ]), top));
          A.set(c.id, clock(S, top, .09));
        });
      });
    },
    bamboo(S, kids, r, A) {
      per(kids, "bamboo").forEach((g, j, all) => {
        const base = clump(j, .22), h = .8 + .1 * all.length + r() * .12, lean = .06 + .04 * j, a0 = j * GOLDEN;
        const culm = t => add(base, add(mul(flat(a0), lean * t * t), [ 0, h * t, 0 ]));
        for (const o of [ -1, 1 ]) strand(S, t => add(culm(t), mul(sideOf(flat(a0)), o * .012)));
        strand(S, t => {
          const k = Math.min(4, Math.floor(t * 5)), u = t * 5 % 1;
          return add(culm((k + 1) / 6), [ Math.cos(u * TAU) * .022, 0, Math.sin(u * TAU) * .022 ]);
        });
        g.forEach((c, i) => {
          const at = culm((5 - i) / 6), a = a0 + 1 + i * 2.2;
          const id = petal(S, at, norm(add(flat(a - .35), [ 0, .15, 0 ])), sideOf(flat(a - .35)), .24, .022, [ 0, -1, 0 ], .07);
          petal(S, at, norm(add(flat(a + .35), [ 0, .3, 0 ])), sideOf(flat(a + .35)), .2, .02, [ 0, -1, 0 ], .05);
          A.set(c.id, [ id, Math.floor(L / 2) ]);
        });
      });
    },
    mushroom(S, kids, r, A) {
      per(kids, "mushroom").forEach((g, j) => {
        const cc = clump(j, .75);
        g.forEach((c, i) => {
          const a = ringAngle(i, g.length, j), p = add(cc, mul(flat(a), i ? .26 : 0)), h = (i ? .25 - .05 * (i % 2) : .32) + r() * .05, R = i ? .1 - .015 * (i % 2) : .13;
          const top = add(p, [ Math.cos(a) * .02, h, Math.sin(a) * .02 ]);
          for (const o of [ -1, 1 ]) strand(S, t => add(quad(p, add(p, [ 0, h * .5, 0 ]), top)(t), mul(sideOf(flat(a)), o * .012 * (1 + .6 * (1 - t)))));
          const cap = strand(S, t => {
            const ph = t * Math.PI * .5, th = t * TAU * 5;
            return add(top, [ Math.cos(th) * Math.sin(ph) * R, Math.cos(ph) * R * .55 - .01, Math.sin(th) * Math.sin(ph) * R ]);
          });
          for (let k = 0; k < 6; k++) strand(S, t => {
            const ph = t * Math.PI * .5, th = k * TAU / 6;
            return add(top, [ Math.cos(th) * Math.sin(ph) * R, Math.cos(ph) * R * .55 - .01, Math.sin(th) * Math.sin(ph) * R ]);
          });
          loop(S, add(top, [ 0, -.012, 0 ]), [ 1, 0, 0 ], [ 0, 0, 1 ], R, R, .04);
          strand(S, t => {
            const k = Math.min(11, Math.floor(t * 12)), u = t * 12 % 1, w = u < .5 ? u * 2 : 2 - u * 2;
            return add(top, add(mul(flat(k / 12 * TAU), .012 + (R * .97 - .012) * w), [ 0, -.016 * w, 0 ]));
          });
          A.set(c.id, [ cap, 0 ]);
        });
      });
    },
    chrysanthemum(S, kids, r, A) {
      per(kids, "chrysanthemum").forEach((g, j) => {
        const cc = clump(j, .65);
        for (let k = 0; k < 6; k++) {
          const a = k * 1.05 + j, d = norm(add(flat(a), [ 0, .9, 0 ]));
          zigzag(S, t => add(cc, mul(d, .3 * t)), sideOf(flat(a)), .04, 5);
        }
        g.forEach((c, i) => {
          const a = j + i * GOLDEN, rad = i ? .12 + .05 * Math.sqrt(i) : 0, top = add(cc, add(mul(flat(a), rad), [ 0, .46 - 1.4 * rad * rad + r() * .04, 0 ])), sz = .07;
          strand(S, quad(add(cc, mul(flat(a), rad * .3)), add(cc, add(mul(flat(a), rad * .5), [ 0, .25, 0 ])), top));
          const ball = strand(S, t => {
            const m = Math.min(23, Math.floor(t * 24)), u = t * 24 % 1, y = 1 - (m + .5) / 24, rr = Math.sqrt(1 - y * y), th = m * GOLDEN + a;
            const w = u < .5 ? u * 2 : 2 - u * 2, dir = [ Math.cos(th) * rr, y * .8 + .1, Math.sin(th) * rr ];
            return add(top, add(mul(dir, sz * w), [ 0, sz * .25 * w * w, 0 ]));
          });
          strand(S, t => {
            const m = Math.min(17, Math.floor(t * 18)), u = t * 18 % 1, w = u < .5 ? u * 2 : 2 - u * 2, th = m / 18 * TAU + a;
            return add(top, add(mul(flat(th), sz * 1.35 * w), [ 0, -.03 * w * w, 0 ]));
          });
          A.set(c.id, [ ball, 0 ]);
        });
      });
    }
  };
  const tools = {
    strand: strand,
    petal: petal,
    loop: loop,
    quad: quad,
    flat: flat,
    add: add,
    mul: mul,
    norm: norm,
    sideOf: sideOf,
    TAU: TAU,
    L: L,
    line: line,
    polyline: function polyline(S, V) {
      const n = V.length - 1, len = [], at = [ 0 ];
      for (let k = 0; k < n; k++) len.push(Math.hypot(...add(V[k + 1], mul(V[k], -1))) + 1e-6);
      const tot = len.reduce((a, b) => a + b, 0);
      const c = len.map(l => Math.max(1, Math.floor((L - 1) * l / tot)));
      for (let k = 0, d = L - 1 - c.reduce((a, b) => a + b, 0); d !== 0; k = (k + 1) % n) if (d > 0) {
        c[k]++;
        d--;
      } else if (c[k] > 1) {
        c[k]--;
        d++;
      }
      const pts = [];
      for (let k = 0; k < n; k++) {
        for (let i = 0; i < c[k]; i++) pts.push(lerp(V[k], V[k + 1], i / c[k]));
        at.push(pts.length);
      }
      pts.push(V[n]);
      S.push(pts);
      return {
        id: S.length - 1,
        at: at
      };
    },
    UP: UP
  };
  const SPECIMENS = specimenModels(tools);
  Object.assign(SPECIES, botanicalModels(tools), SPECIMENS);
  const GROWTH = {
    ...canopyGrowth(tools),
    ...flowerGrowth(tools),
    ...oddityGrowth(tools)
  };
  const LANDMARKS = {
    ...landmarkCanopies(tools),
    ...landmarkFlowers(tools),
    ...landmarkOddities(tools),
    ...landmarkGround(tools),
    ...landmarkWater(tools),
    ...landmarkField(tools)
  };
  const revisions = revisedNativeStages(tools);
  const approvedRooted = new Map(ApprovedGallery.approvedForms.filter(form => form.role === "rooted").map(form => [ form.id, form ]));
  const revisedLandmarks = {
    ...singularTreeStages(tools),
    ...tidalLandmarkStages(tools),
    "creature-button-snail": snailLandmarkStage()
  };
  const approvedModels = {
    ...approvedGroves(tools),
    ...approvedShore(tools),
    ...revisedLandmarks
  };
  const SPECIES_ORDER = [ ...PLANT_PICKS.native.filter(id => Object.hasOwn(SPECIES, id)), ...PLANT_PICKS.forms.filter(id => approvedRooted.has(id)) ];
  const ADDED = PLANT_PICKS.drawn.filter(id => Object.hasOwn(DESIGNS, id));
  const planted = new Set([ ...SPECIES_ORDER, ...ADDED ]);
  const FORM_STAGE = {
    sprout: "new",
    medium: "regular",
    specimen: "specimen",
    landmark: "landmark"
  };
  const established = {
    umwixasws: "grove-moss-curtain",
    umwixb2wh: "crownImperial",
    umwj20i3k: "bamboo",
    "ufbda9578-0bcb-4f51-9a7a-a9682a95a7f6": "sporeFountain",
    "ufdf07e0b-ff08-49b9-8045-d7d66db48dc4": "palm",
    "ue9dd8646-fd55-46e1-ba19-c226c0477317": "creature-kettle-crab",
    umwlgt1md: "horsetail",
    umwlh6qe1: "redwood",
    umwljzeo4: "dandelion",
    "ua98b4874-87a2-48ed-b44d-e34e68eb76e5": "sunflower",
    "ubb4eb660-9f7e-41be-a223-ce6de10f8c2a": "anemone",
    "uff1a5bd3-4a0d-492c-aeb3-3631766b5514": "axolotl",
    "u8bf421aa-86cf-4ef3-865c-ee8bd4ef4108": "monstera"
  };
  const stageCache = new Map;
  function wordCount(node) {
    const text = (node.note || "").trim();
    return text ? text.split(/\s+/).length : 0;
  }
  function articleCount(node) {
    return KG.articleCount ? KG.articleCount(node.id) : (node.articles || []).length;
  }
  function linkCount(node) {
    return (node.links || []).length;
  }
  function meetsMedium(node) {
    if (!node) return false;
    const words = wordCount(node);
    const articles = articleCount(node);
    const links = linkCount(node);
    return words >= 100 || (words >= 50 && articles >= 1) || (words >= 50 && links >= 1) || (words >= 25 && articles >= 1 && links >= 1);
  }
  function stageOf(node) {
    if (!node) return "sprout";
    if (stageCache.has(node.id)) return stageCache.get(node.id);
    let stage;
    if (node.reviewStage) stage = {
      new: "sprout",
      regular: "medium",
      specimen: "specimen",
      landmark: "landmark"
    }[node.reviewStage];
    else if (node.landmark) stage = "landmark";
    else if (!meetsMedium(node)) stage = "sprout";
    else {
      let mediums = 0, specimens = 0;
      for (const c of node.children || []) {
        const cs = stageOf(c);
        if (cs === "medium" || cs === "specimen" || cs === "landmark") mediums++;
        if (cs === "specimen" || cs === "landmark") specimens++;
      }
      stage = node.parent && specimens >= 3 ? "landmark" : node.parent && mediums >= 3 ? "specimen" : "medium";
    }
    stageCache.set(node.id, stage);
    return stage;
  }
  function isSpecimen(node) {
    if (!node || !node.parent || !meetsMedium(node)) return false;
    let mediums = 0;
    for (const c of node.children || []) {
      const cs = stageOf(c);
      if (cs === "medium" || cs === "specimen" || cs === "landmark") mediums++;
    }
    return mediums >= 3;
  }
  function isLandmark(node) {
    if (!node || !node.parent || !meetsMedium(node)) return false;
    let specimens = 0;
    for (const c of node.children || []) {
      const cs = stageOf(c);
      if (cs === "specimen" || cs === "landmark") specimens++;
    }
    return specimens >= 3;
  }
  function assignedSpecies(node) {
    if (node.species && planted.has(node.species)) return node.species;
    if (!node.parent) return "redwood";
    if (Object.hasOwn(established, node.id)) return established[node.id];
    const parent = KG.byId[node.parent];
    const sibs = parent ? parent.children : [ node ];
    const used = new Set;
    const fixed = new Set;
    for (const s of sibs) {
      const explicit = s.species && planted.has(s.species) ? s.species : Object.hasOwn(established, s.id) ? established[s.id] : null;
      if (explicit) {
        fixed.add(s.id);
        used.add(explicit);
      }
    }
    const order = SPECIES_ORDER.slice();
    const r = rng(hash(node.parent + "species"));
    for (let j = order.length - 1; j > 0; j--) {
      const k = Math.floor(r() * (j + 1));
      [order[j], order[k]] = [ order[k], order[j] ];
    }
    let cursor = 0;
    for (const s of sibs) {
      if (fixed.has(s.id)) continue;
      if (used.size >= order.length) used.clear();
      while (used.has(order[cursor % order.length])) cursor++;
      const pick = order[cursor % order.length];
      cursor++;
      used.add(pick);
      if (s === node) return pick;
    }
    return order[0];
  }
  // Designs that are hard to tell apart. LOOKS holds at every size, SPROUT_LOOKS only for sprouts.
  const LOOKS = { "grove-lebanon-terraces": "grove-moss-curtain" }, SPROUT_LOOKS = { foxglove: "artichoke", palm: "crownImperial" };
  const family = species => LOOKS[species] ?? SPROUT_LOOKS[species] ?? species;
  const lookOf = node => {
    const species = speciesOf(node);
    return LOOKS[species] ?? (stageOf(node) === "sprout" ? SPROUT_LOOKS[species] : null) ?? species;
  };
  const settled = node => node.species && planted.has(node.species) || !node.parent || Object.hasOwn(established, node.id);
  // Concepts that share a screen avoid each other's designs, most strongly the ones drawn largest.
  // A few distant matches are accepted, so adding a concept leaves the others as they were.
  const CLOSENESS = [ 0, 0, 1e4, 300, 40, 6 ], ACCEPTED = 13;
  let chosen = null;
  function chooseSpecies() {
    chosen = new Map;
    // Work outwards from the root, so the result does not depend on the order concepts were added.
    const nodes = Object.values(KG.byId).filter(node => !node.parent || !KG.byId[node.parent]), lines = new Map;
    for (let i = 0; i < nodes.length; i++) nodes.push(...nodes[i].children);
    const line = node => {
      if (!lines.has(node.id)) lines.set(node.id, node.parent && KG.byId[node.parent] ? [ node, ...line(KG.byId[node.parent]) ] : [ node ]);
      return lines.get(node.id);
    };
    const under = new Map;
    const mark = (node, by) => line(node).forEach((above, distance) => {
      if (!distance) return;
      const key = above.id + "|" + distance + "|" + family(chosen.get(node.id));
      under.set(key, (under.get(key) || 0) + by);
    });
    const count = (above, distance, look) => under.get(above.id + "|" + distance + "|" + look) || 0;
    const cost = (node, species) => {
      const look = family(species), up = line(node);
      let sum = 0;
      for (let i = 1; i < up.length; i++) for (let j = 1; i + j < CLOSENESS.length; j++) sum += CLOSENESS[i + j] * count(up[i], j, look);
      return sum;
    };
    const place = node => {
      const first = assignedSpecies(node), start = hash(node.id + "design"), pool = [ ...SPECIES_ORDER, ...ADDED ];
      let best = first, least = cost(node, first);
      for (let i = 0; i < pool.length && least > ACCEPTED; i++) {
        const species = pool[(start + i) % pool.length], now = cost(node, species) + .5;
        if (now < least) [best, least] = [ species, now ];
      }
      return best;
    };
    for (const node of nodes) if (settled(node)) {
      chosen.set(node.id, assignedSpecies(node));
      mark(node, 1);
    }
    const free = nodes.filter(node => !settled(node));
    for (const node of free) {
      chosen.set(node.id, place(node));
      mark(node, 1);
    }
    for (const node of free) {
      mark(node, -1);
      chosen.set(node.id, place(node));
      mark(node, 1);
    }
  }
  function speciesOf(node) {
    if (!chosen?.has(node.id)) chooseSpecies();
    return chosen.get(node.id) ?? assignedSpecies(node);
  }
  function grow(node) {
    const design = DESIGNS[speciesOf(node)]?.[stageOf(node)];
    if (design) return {
      ...drawDesign(speciesOf(node), stageOf(node), hash(node.id)),
      anchorsOut: new Map
    };
    const S = [], D = [], A = new Map;
    const form = approvedRooted.get(speciesOf(node));
    const growth = stageOf(node);
    if (form) {
      const stage = FORM_STAGE[growth];
      const seed = name => rng(hash(node.id + ":" + name));
      const original = (name = "specimen") => form.build({
        api: tools,
        S: S,
        D: D,
        A: A,
        rng: seed(name),
        kids: node.children,
        stage: name,
        move() {},
        tint() {}
      });
      const custom = approvedModels[form.id];
      const variant = typeof custom === "function" ? stage === "landmark" ? custom : null : custom[stage];
      if (variant) variant(S, D, seed(stage), original); else original(stage);
      return {
        S: S,
        D: D,
        anchorsOut: A,
        motion: stage === "landmark" ? S.motion || custom.motion : void 0,
        groups: S.groups
      };
    }
    const species = speciesOf(node), kids = node.children;
    const stage = growth === "landmark" ? "specimen" : growth;
    const base = lite => SPECIES[species](S, kids.length ? kids : [ node ], rng(hash(node.id + "grow")), A, D, lite);
    const sculptor = rng(hash(node.id + "landmark"));
    const promoted = species === "passionflower" || species === "sporeFountain";
    if (species === "lichen") {
      revisions.lichen(S, D, sculptor, growth);
      return {
        S: S,
        D: D,
        anchorsOut: A
      };
    }
    if (growth === "landmark") {
      if (species === "crownImperial" || promoted) base(); else (revisions[species] || LANDMARKS[species])(S, D, sculptor);
      return {
        S: S,
        D: D,
        anchorsOut: A,
        motion: S.motion,
        groups: S.groups
      };
    }
    if (stage === "specimen" && promoted) {
      base(true);
      return {
        S: S,
        D: D,
        anchorsOut: A
      };
    }
    if (stage === "specimen" && species === "crownImperial") {
      revisions.crownSpecimen(S, D, sculptor);
      return {
        S: S,
        D: D,
        anchorsOut: A
      };
    }
    if (stage === "specimen" && species === "redwood") {
      LANDMARKS.redwood(S, D, sculptor);
      return {
        S: S,
        D: D,
        anchorsOut: A
      };
    }
    const draw = GROWTH[species][stage];
    if (draw) draw(S, A, D, rng(hash(node.id + stage)), base, kids); else base();
    if (!kids.length) A.clear();
    return {
      S: S,
      D: D,
      anchorsOut: A
    };
  }
  const cache = new Map;
  function figure(node) {
    if (cache.has(node.id)) return cache.get(node.id);
    const {S: S, D: D, anchorsOut: anchorsOut, motion: motion, groups: groups} = grow(node);
    const a = new Float32Array(S.length * L * 3);
    let h = 0, top = 0, w = 0;
    // Seeds already blown clear of the plant are drawn, but do not count towards its size.
    const near = S.map(s => Math.min(...s.map(p => Math.hypot(p[0], p[2]))));
    const clear = Math.max(.1, 2 * [ ...near ].sort((p, q) => p - q)[Math.floor(.95 * (S.length - 1))]);
    const adrift = near.map(d => d > clear);
    S.forEach((s, k) => s.forEach((p, i) => {
      const j = (k * L + i) * 3;
      a[j] = p[0];
      a[j + 1] = p[1];
      a[j + 2] = p[2];
      if (adrift[k]) return;
      if (p[1] > h) {
        h = p[1];
        top = k * L + i;
      }
      w = Math.max(w, Math.hypot(p[0], p[2]));
    }));
    a.k = S.length;
    a.h = h;
    a.top = top;
    a.w = w;
    a.adrift = adrift;
    if (motion) a.motion = motion;
    if (motion && groups) a.groups = Int16Array.from({
      length: S.length
    }, (_, k) => groups[k] ?? -1);
    if (D.length) {
      const dots = new Float32Array(D.length * 5);
      for (let i = 0; i < D.length; i++) {
        const d = D[i], j = i * 5;
        dots[j] = d[0];
        dots[j + 1] = d[1];
        dots[j + 2] = d[2];
        dots[j + 3] = d[3];
        dots[j + 4] = d[4];
      }
      a.dots = dots;
      if (D.some(d => d.length > 5)) a.glow = Float32Array.from(D, d => d[5]);
    }
    a.anchors = new Map([ ...anchorsOut ].map(([id, [k, i]]) => [ id, k * L + i ]));
    const loose = node.children.filter(c => !a.anchors.has(c.id));
    if (loose.length && S.length) {
      const tips = [];
      for (let k = 0; k < S.length; k++) for (const i of [ L - 1, Math.floor(L / 2) ]) {
        const j = k * L + i;
        if (a[j * 3 + 1] > .35 * h) tips.push(j);
      }
      if (!tips.length) for (let k = 0; k < S.length; k++) tips.push(k * L + L - 1);
      tips.sort((p, q) => Math.atan2(a[p * 3 + 2], a[p * 3]) - Math.atan2(a[q * 3 + 2], a[q * 3]) || a[q * 3 + 1] - a[p * 3 + 1]);
      loose.forEach((c, n) => a.anchors.set(c.id, tips[Math.floor((n + .5) * tips.length / loose.length)]));
    }
    cache.set(node.id, a);
    return a;
  }
  const anchors = node => figure(node).anchors;
  const isGarden = n => n.children.some(c => c.children.length);
  // How large each growth stage stands, whatever the design. Size is the plant's average width over all directions,
  // so a wide crab and a tall tree at the same stage have the same presence. Rings lying on the ground do not count.
  const SIZE = { sprout: .62, medium: .95, specimen: 1.4, landmark: 1.95 };
  const CLOSE_UP = { sprout: 1.3, medium: 1.5, specimen: 1.7, landmark: 1.9 };
  const DIRECTIONS = Array.from({ length: 24 }, (_, i) => {
    const y = (i + .5) / 24, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    return [ r * Math.cos(a), y, r * Math.sin(a) ];
  });
  function spanOf(node) {
    const f = figure(node);
    if (f.span) return f.span;
    const low = DIRECTIONS.map(() => Infinity), high = DIRECTIONS.map(() => -Infinity);
    for (let k = 0; k < f.k; k++) {
      if (f.adrift[k]) continue;
      let top = 0;
      for (let i = 0; i < L; i++) top = Math.max(top, f[(k * L + i) * 3 + 1]);
      if (top < .06 * f.h) continue;
      for (let i = 0; i < L; i += 2) {
        const j = (k * L + i) * 3;
        DIRECTIONS.forEach((d, n) => {
          const v = f[j] * d[0] + f[j + 1] * d[1] + f[j + 2] * d[2];
          low[n] = Math.min(low[n], v);
          high[n] = Math.max(high[n], v);
        });
      }
    }
    return f.span = high.reduce((sum, v, n) => sum + v - low[n], 0) / DIRECTIONS.length || 1;
  }
  const sizeOf = n => SIZE[stageOf(n)];
  const closeUpScale = n => CLOSE_UP[stageOf(n)] / spanOf(n);
  const PLOT_K = .3, sceneCache = new Map;
  const nestedT = (P0, k) => q => add(P0, mul(add(q, [ 0, -FLOOR, 0 ]), k));
  // Each design appears once per screen. The small plants inside plots give way, and the plots take turns choosing.
  function withoutRepeats(plants) {
    const large = plants.filter(p => !p.nested), seen = new Set(large.map(p => lookOf(p.node))), kept = new Set(large);
    const plots = [ ...new Set(plants.map(p => p.top)) ].map(top => plants.filter(p => p.nested && p.top === top));
    for (let left = true; left; ) {
      left = false;
      for (const plot of plots) {
        const next = plot.findIndex(p => !seen.has(lookOf(p.node)));
        if (next < 0) continue;
        const [plant] = plot.splice(next, 1);
        seen.add(lookOf(plant.node));
        kept.add(plant);
        left = true;
      }
    }
    return plants.filter(p => kept.has(p));
  }
  function scene(node) {
    if (sceneCache.has(node.id)) return sceneCache.get(node.id);
    let out;
    if (!isGarden(node)) out = {
      plants: [ {
        node: node,
        pos: [ 0, FLOOR, 0 ],
        s: closeUpScale(node),
        crosses: true,
        top: node,
        nested: false
      } ],
      plots: []
    }; else {
      const kids = node.children, n = kids.length, r = rng(hash(node.id + "garden"));
      const nests = kids.some(isGarden), a0 = r() * TAU;
      const R = n === 1 ? 0 : nests ? Math.min(1.15, .9 + .05 * n) : Math.min(.95, .6 + .06 * n);
      // Everything here shares one zoom, so stages compare directly. A garden of young plants is seen from a little closer.
      const zoom = 1.1 * Math.max(...kids.map(sizeOf)) ** -.5 * (nests ? .55 : 1);
      const scaleOf = c => zoom * sizeOf(c) / spanOf(c);
      const reach = kids.map(c => Math.max(isGarden(c) ? 1.45 * PLOT_K : 0, figure(c).w * scaleOf(c)));
      let Rfit = R;
      if (n > 1) for (let i = 0; i < n; i++) Rfit = Math.max(Rfit, (reach[i] + reach[(i + 1) % n] + .12) / (2 * Math.sin(Math.PI / n)) / .92);
      out = {
        plants: [],
        plots: []
      };
      kids.forEach((c, i) => {
        const a = a0 + i / n * TAU + (r() - .5) * .15, d = Rfit * (.92 + r() * .12);
        const P0 = [ Math.cos(a) * d, FLOOR, Math.sin(a) * d ];
        if (isGarden(c)) {
          const T = nestedT(P0, PLOT_K), sub = scene(c);
          const small = sub.plants.filter(p => !p.representative);
          const k = Math.min(PLOT_K, Math.min(.24, .4 * zoom * sizeOf(c)) / Math.max(...small.map(p => p.s * spanOf(p.node))));
          for (const p of small) out.plants.push({
            node: p.node,
            pos: T(p.pos),
            s: p.s * k,
            crosses: false,
            top: c,
            nested: true
          });
          out.plants.push({
            node: c,
            pos: P0,
            s: scaleOf(c),
            crosses: false,
            top: c,
            nested: false,
            representative: true
          });
          for (const pl of sub.plots) out.plots.push({
            pos: T(pl.pos),
            r: pl.r * PLOT_K,
            node: pl.node,
            top: c,
            nested: true
          });
          out.plots.push({
            pos: P0,
            r: 1.45 * PLOT_K,
            node: c,
            top: c,
            nested: false
          });
        } else out.plants.push({
          node: c,
          pos: P0,
          s: scaleOf(c),
          crosses: false,
          top: c,
          nested: false
        });
      });
      out.plants = withoutRepeats(out.plants);
    }
    sceneCache.set(node.id, out);
    return out;
  }
  return {
    SPECIES_ORDER: [ ...SPECIES_ORDER, ...ADDED ],
    speciesOf: speciesOf,
    lookOf: lookOf,
    isSpecimen: isSpecimen,
    isLandmark: isLandmark,
    stageOf: stageOf,
    forget: () => {
      chosen = null;
      stageCache.clear();
      cache.clear();
      sceneCache.clear();
    },
    L: L,
    FLOOR: FLOOR,
    figure: figure,
    spanOf: spanOf,
    anchors: anchors,
    scene: scene,
    isGarden: isGarden,
    createView: function createView(opts = {}) {
      const smooth = (a, b, x) => {
        const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
      };
      const above = n => n.parent ? KG.byId[n.parent] : null;
      const route = (a, b) => {
        const ups = [ a ], downs = [ b ];
        for (let p = above(a); p; p = above(p)) ups.push(p);
        while (!ups.includes(downs[0])) downs.unshift(above(downs[0]));
        return [ ...ups.slice(0, ups.indexOf(downs[0])), ...downs ];
      };
      return {
        node: null,
        // While moving: the concepts passed through, how far along (x), and the pair on screen (u: 0 at outer, 1 at inner).
        path: null,
        x: 0,
        v: 0,
        rate: 0,
        left: 0,
        outer: null,
        inner: null,
        c: [ 0, 0, 0 ],
        s: 1,
        u: 0,
        fade: 0,
        yaw: .7,
        pitch: opts.pitch ?? .56,
        set(n) {
          this.node = n;
          this.path = this.outer = this.inner = null;
          this.x = this.v = this.left = 0;
        },
        locate(parent, child) {
          const F = [ 0, FLOOR, 0 ], sc = scene(parent);
          const plot = sc.plots.find(p => p.node === child && !p.nested);
          if (plot) return {
            c: add(plot.pos, mul(F, -PLOT_K)),
            s: PLOT_K
          };
          const pl = sc.plants.find(p => p.node === child && !p.nested);
          if (pl && !pl.crosses) {
            const s = pl.s / closeUpScale(child);
            return {
              c: add(pl.pos, mul(F, -s)),
              s: s
            };
          }
          const host = sc.plants[0], f = figure(host.node), i = anchors(host.node).get(child.id);
          const w = i == null ? host.pos : add(host.pos, mul([ f[i * 3], f[i * 3 + 1], f[i * 3 + 2] ], host.s));
          const s = .1;
          return {
            c: add(w, mul(F, -s)),
            s: s
          };
        },
        // Zooms straight up or down the tree, or changes course mid-way keeping its speed. False when too far.
        travel(n) {
          let path, x = 0, v = 0;
          if (this.path) {
            const j = Math.min(Math.floor(this.x), this.path.length - 2), down = this.path[j + 1] === this.inner;
            const inside = route(this.inner, n), onward = inside[1] !== this.outer;
            path = onward ? [ this.outer, ...inside ] : [ this.inner, ...route(this.outer, n) ];
            x = onward ? this.u : 1 - this.u;
            v = down === onward ? this.v : -this.v;
            if (path.length > 5) return false;
          } else {
            path = route(this.node, n);
            if (path.length > 4 || path.length - 1 !== Math.abs(n.depth - this.node.depth)) return false;
          }
          const hops = path.length - 1 - x;
          Object.assign(this, {
            node: n,
            path,
            x,
            v,
            fade: 0,
            rate: (n.depth > path[0].depth ? 7.4 : 9.5) / (1 + .3 * Math.max(0, hops - 1))
          });
          this.place();
          return true;
        },
        jump(n) {
          this.set(n);
          this.fade = performance.now();
        },
        place() {
          const j = Math.min(Math.floor(this.x), this.path.length - 2), f = this.x - j;
          const a = this.path[j], b = this.path[j + 1], down = b.parent === a.id;
          const outer = down ? a : b, inner = down ? b : a;
          if (outer !== this.outer || inner !== this.inner) Object.assign(this, this.locate(outer, inner), {
            outer,
            inner
          });
          this.u = down ? f : 1 - f;
          this.left = this.path.length - 1 - this.x;
        },
        // Starts quickly and settles gently, without overshooting.
        step(dt) {
          if (!this.path) return;
          const end = this.path.length - 1, w = this.rate, a = this.x - end, b = this.v + w * a, e = Math.exp(-w * dt);
          this.v = (this.v - w * b * dt) * e;
          this.x = Math.max(0, Math.min(end, end + (a + b * dt) * e));
          if (end - this.x < .001 && Math.abs(this.v) < .02) this.set(this.node); else this.place();
        },
        layers(now) {
          if (!this.path) {
            let sc = 1, a = 1;
            if (this.fade) {
              const p = Math.min(1, (now - this.fade) / 600);
              sc = .7 + .3 * (1 - Math.pow(1 - p, 3));
              a = p;
              if (p >= 1) this.fade = 0;
            }
            return [ {
              node: this.node,
              scale: sc,
              off: [ 0, 0, 0 ],
              alpha: a,
              labels: a
            } ];
          }
          // The inner concept moves in a straight line to the middle while everything spreads out around it.
          const u = this.u, z = Math.exp(-u * Math.log(this.s)), c = this.c;
          return [ {
            node: this.outer,
            scale: z,
            off: c.map(v => v * (1 - u - z)),
            alpha: 1 - smooth(.4, .88, u),
            labels: 1 - smooth(0, .3, u)
          }, {
            node: this.inner,
            scale: z * this.s,
            off: c.map(v => v * (1 - u)),
            alpha: smooth(.08, .6, u),
            labels: smooth(.72, .96, u)
          } ];
        }
      };
    },
    projector: function projector(view, cx, cy, S) {
      const cyw = Math.cos(view.yaw), syw = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
      return (x, y, z, out) => {
        const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
        out[0] = cx + x1 * S;
        out[1] = cy - (y * cp - z1 * sp) * S;
        out[2] = y * sp + z1 * cp;
        return out;
      };
    },
    hash: hash,
    landmarkRevisions: new Set(Object.keys(revisedLandmarks))
  };
}

function landmarkCanopies({strand: strand, petal: petal, loop: loop, quad: quad, flat: flat, add: add, mul: mul, norm: norm, sideOf: sideOf, TAU: TAU, L: L, line: line, polyline: polyline, UP: UP}) {
  const O = [ 0, 0, 0 ], golden = 2.399963, sin = Math.sin, cos = Math.cos, pi = Math.PI;
  const offset = (p, a, d, h = 0) => [ p[0] + cos(a) * d, p[1] + h, p[2] + sin(a) * d ];
  function arm(S, p, a, d, h, bow = 0) {
    const f = quad(p, offset(p, a, d * .44, h * .48 + bow), offset(p, a, d, h));
    strand(S, f);
    return f;
  }
  function flutes(S, f, radius, count, twist = 0) {
    for (let i = 0; i < count; i++) strand(S, t => offset(f(t), TAU * i / count + twist * t, radius(t)));
  }
  function roots(S, f, radius, count) {
    for (let i = 0; i < count; i++) {
      const a = golden * i, start = f(.13 + .04 * (i % 3)), reach = radius * (.74 + .13 * (i % 3));
      const end = offset(O, a + .21, reach, .018);
      for (const side of [ -1, 1 ]) strand(S, quad(offset(start, a + side * .45, reach * .15), offset(O, a + side * .22, reach * .47, .04), end));
    }
  }
  function leaf(S, base, a, reach, rise, width, curl = 0) {
    const d = offset(O, a, reach, rise);
    petal(S, base, norm(d), sideOf(flat(a)), Math.hypot(reach, rise), width, UP, curl);
  }
  return {
    palm(S, D, r) {
      const stem = t => [ .49 * t * t - .22 * sin(pi * t), 2.28 * t, .19 * sin(pi * t) ];
      roots(S, stem, .61, 8);
      const width = t => .088 + .11 * Math.exp(-12 * t) + .055 * t ** 6;
      flutes(S, stem, width, 7);
      for (let i = 1; i < 15; i++) {
        const t = i / 15;
        loop(S, stem(t), flat(0), flat(pi / 2), width(t) + .008, width(t) + .008);
      }
      for (let j = 0; j < 14; j++) {
        const a = j * golden, upright = j >= 9, w = upright ? .84 : 1.35 + .11 * cos(j), rise = upright ? .73 : -.38 - .18 * sin(j);
        const spine = arm(S, stem(1), a, w, rise, upright ? .47 : 1.24);
        for (let k = 1; k < 11; k++) {
          const t = k / 11, span = (.12 + .32 * sin(pi * t)) * (upright ? .71 : 1);
          for (const s of [ -1, 1 ]) leaf(S, spine(t), a + s * (1.23 - .49 * t), span, span * .2, span * .075, -span * (.61 + t * .62));
        }
      }
      for (let i = 0; i < 5; i++) leaf(S, stem(.99), i * golden, .22, -.32, .09);
      const crown = stem(1);
      for (let i = 0; i < 26; i++) {
        const a = i * golden, rad = .55 + 1.1 * (i * 7 % 13) / 12;
        D.push([ crown[0] + rad * cos(a), .35 + 2.3 * (i * 5 % 11) / 10, crown[2] + rad * sin(a), 1.3, 4e3 + i ]);
      }
      S.motion = (x, y, z, time, o, phase) => {
        o[0] = x;
        o[1] = y;
        o[2] = z;
        if (phase >= 4e3) {
          const i = phase - 4e3, w = .35 + .12 * (i % 4);
          o[0] += .22 * sin(w * time + i) + .08 * sin(2.3 * w * time + 2 * i);
          o[1] += .16 * sin(.8 * w * time + 3 * i);
          o[2] += .22 * cos(.9 * w * time + i * 1.7);
          const blink = Math.max(0, sin(.9 * time + i * 2.399));
          o[3] = .5 + .6 * blink;
          o[4] = blink * blink;
          return o;
        }
        const reach = Math.hypot(x - crown[0], z - crown[2]);
        if (y < 1.7 || reach < .12) return o;
        const k = Math.min(1, (reach - .12) / 1.2) ** 1.5, a = Math.atan2(z - crown[2], x - crown[0]);
        o[0] += .07 * k * sin(.9 * time + .6 * a);
        o[2] += .05 * k * cos(.8 * time + .6 * a);
        o[1] += .06 * k * sin(1.1 * time + a);
        return o;
      };
    },
    bamboo(S, D, r) {
      for (let j = 0; j < 8; j++) {
        const a = golden * j, p = offset(O, a, j ? .16 + .08 * (j % 3) : 0), h = 2.52 + .59 * cos(j * 1.8), lean = j ? .48 + .43 * (j % 3) : .2;
        const f = t => offset(p, a, lean * t ** 1.75, h * t - .29 * t ** 5), w = t => (.045 + .018 * (j % 2)) * (1 - .63 * t);
        flutes(S, f, w, 4);
        for (let k = 1; k < 10; k++) {
          const t = k / 10, rad = w(t) * 1.19;
          loop(S, f(t), flat(0), flat(pi / 2), rad, rad);
          if (k < 5 || (k + j) % 2) continue;
          const dir = a + (k % 3 - 1) * 1.04, twig = arm(S, f(t), dir, .41, .29, .06);
          for (let n = 0; n < 5; n++) leaf(S, twig(.28 + n * .18), dir + (n % 2 ? .68 : -.73), .21, .025, .029, -.12);
        }
        for (let k = 0; k < 3; k++) leaf(S, f(1), a + (k - 1) * .77, .25, .06, .032, -.09);
      }
    },
    redwood(S, D, r) {
      const trunk = t => [ .067 * sin(4 * t), 3.35 * t, .09 * t * t ];
      roots(S, trunk, .99, 10);
      for (let j = 0; j < 14; j++) {
        const a = j * TAU / 14;
        strand(S, t => offset(trunk(t), a + .14 * sin(6 * t + a), .25 * (1 - t) ** .74 + (.16 + .13 * cos(a * 5)) * Math.exp(-13 * t)));
      }
      for (let j = 0; j < 12; j++) {
        const q = j / 12, a = golden * j, b = arm(S, trunk(.48 + q * .48), a, .71 - .41 * q, .21, -.24);
        const spire = arm(S, b(.76), a, .09, .53 - .2 * q);
        for (let k = 0; k < 4; k++) {
          const t = k / 4;
          for (let n = 0; n < 3; n++) {
            const dir = a + k * .64 + n * TAU / 3, w = (.33 - .07 * q) * (1 - .75 * t);
            const branch = arm(S, spire(t), dir, w, .05, -.09);
            for (const s of [ -1, 1 ]) arm(S, branch(.41), dir + s * .72, w * .54, .03, -.04);
          }
        }
      }
    }
  };
}

function landmarkFlowers({strand: strand, petal: petal, loop: loop, quad: quad, flat: flat, add: add, mul: mul, norm: norm, sideOf: sideOf, TAU: TAU, L: L, line: line, polyline: polyline, UP: UP}) {
  const root = [ 0, 0, 0 ], pi = Math.PI, golden = pi * (3 - Math.sqrt(5));
  const sin = Math.sin, cos = Math.cos;
  const at = (p, a, x, y, z = 0) => add(p, [ x * cos(a) - z * sin(a), y, x * sin(a) + z * cos(a) ]);
  const rise = (p, h) => add(p, [ 0, h, 0 ]);
  function stalk(S, control, tip, width = .04, base = root) {
    const axis = quad(base, control, tip);
    for (let i = 0; i < 3; i++) strand(S, t => at(axis(t), i * TAU / 3, width * (1 - .78 * t), 0));
    return axis;
  }
  function blade(S, p, a, length, height, width, arch = 0, turn = 0, lobes = 0) {
    const surface = (t, v) => {
      const w = width * sin(pi * t) * (1 + lobes * .14 * cos(6 * pi * t));
      return at(p, a + turn * t, length * t, height * t + arch * sin(pi * t) + Math.abs(v) * w * .31, v * w);
    };
    for (const v of [ -1, 0, 1 ]) strand(S, t => surface(t, v));
    return surface;
  }
  function foliage(S, axis, count, length, height, width, arch, lobes = 0) {
    for (let i = 0; i < count; i++) blade(S, axis(.015 + .065 * i), golden * i + .45, length * (1 - .075 * i), height * (1 - .09 * i), width, arch, .26, lobes);
  }
  function ovoid(S, p, a, r, h) {
    for (let j = 0; j < 5; j++) strand(S, t => at(at(p, a, .18 * h * t, h * t), a + j * TAU / 5, r * sin(pi * t), 0));
  }
  function ribs(S, surface, values) {
    for (const v of values) strand(S, t => surface(t, v));
  }
  return {
    chrysanthemum(S, D, r) {
      const p = [ 0, 1.73, 0 ], axis = stalk(S, [ -.2, 1, .1 ], p, .064);
      foliage(S, axis, 5, .99, .48, .19, .24, 2);
      for (let tier = 0; tier < 5; tier++) {
        const count = 18 - tier * 2;
        for (let j = 0; j < count; j++) {
          const a = j * TAU / count + tier * golden, length = 1.28 - tier * .2;
          const surface = (t, v) => {
            const b = a + .23 * t, k = 1 - Math.exp(-14 * t);
            return at(p, b, .1 * k + length * sin(t * pi * .68) - .2 * t ** 4, .1 * tier * k + (.48 + tier * .08) * t + (tier - 2) * .23 * t * t + .2 * sin(pi * t), v * (.115 - tier * .012) * sin(pi * t) ** .72 + .12 * sin(TAU * t) * t);
          };
          ribs(S, surface, [ -1, 1 ]);
        }
      }
      for (let j = 0; j < 9; j++) blade(S, p, j * TAU / 9, .46, -.1, .11, .02);
    },
    foxglove(S, D, r) {
      const axis = stalk(S, [ -.21, 1.95, 0 ], [ .3, 3.14, .05 ], .073);
      foliage(S, axis, 6, 1, .61, .22, .25, 1);
      for (let j = 0; j < 12; j++) {
        const t = .36 + j * .053, a = .55 + (j % 3 - 1) * 1.12 + t * .29, k = .98 - .055 * j;
        const p = at(axis(t), a, .18 * k, .07 * k);
        strand(S, quad(axis(t), rise(p, .055), p));
        const tube = (u, b) => {
          const w = k * (.035 + .24 * sin(pi * u * .57));
          return at(p, a, k * (.8 * u + .12 * u ** 4 * cos(b)) + .44 * w * cos(b), -k * (.04 * u + .4 * u * u) + .82 * w * cos(b), w * sin(b));
        };
        for (let n = 0; n < 7; n++) strand(S, u => tube(u, n * TAU / 7));
        for (const u of [ .82, 1 ]) strand(S, b => tube(u, TAU * b));
        for (let n = 0; n < 9; n++) D.push([ ...tube(.65 + .12 * (n % 3), pi + (n - 4) * .23), 1.3, 0 ]);
      }
      ovoid(S, axis(1), .55, .061, .15);
    }
  };
}

function landmarkOddities({strand: strand, petal: petal, loop: loop, quad: quad, flat: flat, add: add, mul: mul, norm: norm, sideOf: sideOf, TAU: TAU, L: L, line: line, polyline: polyline, UP: UP}) {
  const O = [ 0, 0, 0 ], pi = Math.PI, golden = 2.399963;
  const polar = (p, a, radius, h = 0) => add(p, [ radius * Math.cos(a), h, radius * Math.sin(a) ]);
  const ring = (S, f) => strand(S, t => f(t * TAU));
  const arc = (S, p, c, q) => strand(S, quad(p, c, q));
  const dot = (D, p, size, r) => D.push([ ...p, size, r() * TAU ]);
  const bell = (S, p, radius, height, ribs) => {
    for (let i = 0; i < ribs; i++) strand(S, t => polar(p, i * TAU / ribs, radius * Math.sin(pi * t), height * t));
  };
  return {
    mushroom(S, D) {
      const crown = [ .14, 2.12, -.06 ];
      const foot = (a, t) => polar(mul(crown, t), a + .24 * t, .19 + .39 * (1 - t) ** 5 + .2 * t ** 6 + .06 * Math.cos(5 * a) * (1 - t));
      for (let i = 0; i < 12; i++) strand(S, t => foot(i * TAU / 12, t));
      const skirt = (a, t) => polar(foot(a, .69), a, t * (.31 + .04 * Math.cos(7 * a)), -.28 * t ** 2);
      ring(S, a => skirt(a, 1));
      for (let i = 0; i < 14; i++) strand(S, t => skirt(i * TAU / 14, t));
      const cap = (a, t) => polar(crown, a, t * (1.44 + .06 * Math.cos(5 * a)), .63 * (1 - t ** 1.8) + .065 * Math.cos(8 * a) * t * t);
      ring(S, a => cap(a, 1));
      for (let i = 0; i < 32; i++) {
        const a = i * TAU / 32;
        const gill = t => polar(crown, a + .09 * (1 - t), .2 + t * (1.44 + .06 * Math.cos(5 * a) - .2), -.15 * Math.sin(t * pi) + .065 * Math.cos(8 * a) * t);
        strand(S, gill);
        if (i % 2 === 0) {
          strand(S, t => cap(a, t));
          arc(S, gill(.54), gill(.77), cap(a + pi / 32, 1));
        }
      }
      for (let i = 0; i < 22; i++) {
        const a = i * golden, t = .18 + .7 * Math.sqrt(i / 22);
        ring(S, b => cap(a + .068 / t * Math.cos(b), t + .046 * Math.sin(b)));
        D.push([ ...cap(a, t), 1.5, 3e3 + i ]);
      }
      for (let i = 0; i < 34; i++) {
        const a = i * golden, rad = .25 + 1.05 * Math.sqrt((i + .5) / 34);
        D.push([ ...polar(crown, a, rad, -.12 - .1 * (1 - rad / 1.3)), 1.2, 3100 + i ]);
      }
      for (let i = 0; i < 16; i++) D.push([ ...polar(O, i * TAU / 16 + .2, 1.75 + .08 * Math.sin(3 * i), .02), 1.3, 3200 + i ]);
      S.motion = (x, y, z, time, o, phase) => {
        o[0] = x;
        o[1] = y;
        o[2] = z;
        if (!(phase >= 3e3)) return o;
        if (phase < 3100) {
          const i = phase - 3e3, pulse = .5 + .5 * Math.sin(1.1 * time + i * 1.3);
          o[3] = .9 + .3 * pulse;
          o[4] = .25 + .75 * pulse * pulse;
        } else if (phase < 3200) {
          const i = phase - 3100, u = (time / 9 + i * .618) % 1;
          const a = Math.atan2(z - crown[2], x - crown[0]) + 1.4 * u, rad = Math.hypot(x - crown[0], z - crown[2]) * (1 + .35 * u);
          o[0] = crown[0] + rad * Math.cos(a);
          o[2] = crown[2] + rad * Math.sin(a);
          o[1] = y - (y - .1) * u;
          const life = Math.sin(pi * u) ** .6;
          o[3] = life * (.7 + .3 * Math.sin(4 * time + i));
          o[4] = life;
        } else {
          const i = phase - 3200, pulse = .5 + .5 * Math.sin(.8 * time - i * TAU / 8);
          o[3] = .6 + .5 * pulse;
          o[4] = pulse * pulse;
        }
        return o;
      };
    },
    sporeFountain(S, D, r) {
      const neck = [ 0, 1.18, 0 ];
      const urn = (a, t) => polar(O, a + .17 * t, .11 + .48 * Math.sin(pi * t) ** 2 + .12 * t, 1.18 * t);
      for (let j = 0; j < 16; j++) strand(S, t => urn(j * TAU / 16, t));
      for (const t of [ .53, .92, 1 ]) ring(S, a => urn(a, t));
      for (let i = 0; i < 9; i++) {
        const a = i * TAU / 9, reach = 1.02 + .27 * Math.cos(a * 3);
        const jet = (t, edge) => polar(neck, a + .46 * t + edge * .05 * Math.sin(pi * t), .2 + reach * t ** 1.7, (1.6 + .2 * Math.cos(3 * a)) * Math.sin(t * pi * .95) + .18 * t);
        for (const e of [ -1, 1 ]) strand(S, t => jet(t, e));
        const end = jet(1, 0);
        bell(S, add(end, [ 0, -.17, 0 ]), .058, .17, 4);
        for (const t of [ .67, .81 ]) {
          const p = jet(t, 0), bud = polar(p, a + .83, .17, -.16);
          arc(S, p, polar(p, a + .6, .12, .04), bud);
          dot(D, bud, 1.55, r);
        }
      }
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5;
        const peak = polar(neck, a, .24, 1.93 + .1 * Math.cos(a));
        arc(S, polar(neck, a, .1), polar(neck, a + .7, .07, 1.32), peak);
        bell(S, peak, .043, .1, 4);
      }
    }
  };
}

function landmarkGround({strand: strand, petal: petal, loop: loop, quad: quad, flat: flat, add: add, mul: mul, norm: norm, sideOf: sideOf, TAU: TAU, L: L, line: line, polyline: polyline, UP: UP}) {
  const O = [ 0, 0, 0 ], pi = Math.PI, sin = Math.sin, cos = Math.cos, golden = 2.399963;
  const shift = (p, a, d, h = 0) => [ p[0] + cos(a) * d, p[1] + h, p[2] + sin(a) * d ];
  function draw(S, f) {
    strand(S, f);
    return f;
  }
  function bough(S, p, a, d, h, bow = 0) {
    return draw(S, quad(p, shift(p, a, d * .43, h * .53 + bow), shift(p, a, d, h)));
  }
  function ribs(S, f, count, w, twist = 0) {
    for (let j = 0; j < count; j++) strand(S, t => shift(f(t), TAU * j / count + twist * t, w(t)));
  }
  function ring(S, p, w) {
    loop(S, p, flat(0), flat(pi / 2), w, w);
  }
  return {
    fern(S, D, r) {
      const crown = t => [ .09 * sin(3 * t), .64 * t, 0 ];
      ribs(S, crown, 9, t => .18 - .07 * t, 1.65);
      for (let j = 0; j < 8; j++) {
        const a = golden * j, p = crown(.6 + .04 * j), h = j % 3 === 0 ? 1.93 : 1.28 + .2 * sin(j), w = 1.32 - .33 * (j % 3 === 0);
        const f = draw(S, t => shift(p, a, w * t ** 1.52, h * sin(t * pi * .72)));
        for (let k = 1; k < 10; k++) {
          const t = k / 10, spread = (.07 + .36 * sin(pi * t) ** .9) * (1 - .2 * t);
          for (const s of [ -1, 1 ]) {
            const d = a + s * (1.3 - .46 * t), base = f(t);
            const pinna = u => shift(base, d, spread * u, spread * (.4 * u + .23 * sin(pi * u)));
            strand(S, u => {
              const v = u < .5 ? 2 * u : 2 - 2 * u, side = u < .5 ? 1 : -1;
              const lobes = .68 + .32 * cos(8 * pi * v);
              return shift(pinna(v), d + side * pi / 2, spread * .21 * sin(pi * v) * lobes);
            });
            strand(S, pinna);
          }
        }
      }
      for (const [a, h, reach, radius] of [ [ .53, 1.68, .2, .22 ], [ 3.47, 1.6, .54, .44 ] ]) {
        const p = crown(1), spine = bough(S, p, a, reach, h), top = spine(1);
        for (const rib of [ 0, -.052, .052 ]) strand(S, t => {
          const b = pi + t * TAU * 1.18, w = radius * (1 - .84 * t);
          return shift(shift(top, a, radius + w * cos(b), -w * sin(b)), a + pi / 2, rib * (1 - t));
        });
      }
    },
    horsetail(S, D, r) {
      for (let j = 0; j < 5; j++) {
        const a = j * golden, p = shift(O, a, j ? .18 : 0), h = j ? 1.46 + .26 * (j % 3) : 2.6;
        const f = t => shift(p, a, (j ? .57 : .055) * t ** 1.4, h * t);
        const w = t => (j ? .069 : .1) * (1 - .53 * t);
        ribs(S, f, 6, w);
        for (let n = 1; n < 9; n++) {
          const t = n / 9, rad = w(t) * 1.35, q = f(t);
          ring(S, q, rad);
          for (let k = 0; k < 5; k++) {
            const dir = k * TAU / 5 + n * .31;
            if (n % 2 === 0 && n < 8 && j !== 0) {
              const branch = bough(S, shift(q, dir, rad), dir, .39 * (1 - .45 * t), .26);
              bough(S, branch(.52), dir + .43, .11, .15);
            } else polyline(S, [ shift(q, dir, rad), shift(q, dir + .38, rad * .8, .086), shift(q, dir + TAU / 5, rad) ]);
          }
        }
        const apex = f(1), length = j ? .3 : .45, scale = j ? .089 : .14;
        for (let k = 0; k < 6; k++) strand(S, t => shift(apex, k * TAU / 6 + .33 * t, scale * sin(pi * t) ** .62, length * t));
        for (let k = 1; k < 6; k++) {
          const t = k / 6;
          loop(S, add(apex, [ 0, length * t, 0 ]), flat(0), flat(pi / 2), scale * sin(pi * t) ** .62, scale * sin(pi * t) ** .62, .09);
        }
      }
    }
  };
}

function landmarkWater({strand: strand, petal: petal, loop: loop, quad: quad, flat: flat, add: add, mul: mul, norm: norm, sideOf: sideOf, TAU: TAU, L: L, line: line, polyline: polyline, UP: UP}) {
  const O = [ 0, 0, 0 ], pi = Math.PI, golden = pi * (3 - Math.sqrt(5)), sin = Math.sin, cos = Math.cos;
  const at = (p, a, x, y, z = 0) => add(p, [ x * cos(a) - z * sin(a), y, x * sin(a) + z * cos(a) ]);
  const up = (p, h) => add(p, [ 0, h, 0 ]);
  function stalk(S, p, c, end, w) {
    const f = quad(p, c, end);
    for (let i = 0; i < 3; i++) strand(S, t => at(f(t), i * TAU / 3, w * (1 - .65 * t), 0));
    return f;
  }
  function ribs(S, surface, values) {
    for (const v of values) strand(S, t => surface(t, v));
  }
  function blade(S, p, a, length, height, width, arch, turn = 0) {
    ribs(S, (t, v) => at(p, a + turn * t, length * t, height * t + arch * sin(pi * t) + .22 * Math.abs(v) * width * sin(pi * t), v * width * sin(pi * t)), [ -1, 0, 1 ]);
  }
  return {
    lily(S, D, r) {
      const p = [ .08, 1.76, 0 ], axis = stalk(S, O, [ -.29, .89, .11 ], p, .063);
      for (let i = 0; i < 8; i++) blade(S, axis(.07 + i * .085), i * golden, .91 - i * .062, .2, .085, .23);
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + .12;
        const tepal = (t, v) => at(p, a + .16 * t, .15 * t + 1.03 * t * t, 1.19 * sin(pi * t * .72) - .16 * t ** 4 + .13 * v * v * sin(pi * t), v * (.28 + .045 * (i % 2)) * sin(pi * t) ** .82);
        ribs(S, tepal, [ -1, -.42, 0, .42, 1 ]);
        for (let n = 0; n < 4; n++) {
          const t = .25 + n * .079;
          D.push([ ...tepal(t, n % 2 ? .34 : -.34), 1.25, 0 ]);
        }
        const tip = at(p, a + .18, .49, 1.18 + .07 * (i % 2));
        strand(S, quad(p, at(p, a, .18, .99), tip));
        loop(S, tip, flat(a + pi / 2), UP, .12, .044);
      }
      const stigma = up(p, 1.4);
      stalk(S, p, up(p, .74), stigma, .019);
      for (let i = 0; i < 3; i++) blade(S, stigma, i * TAU / 3, .078, .02, .034, .03);
      const side = stalk(S, axis(.61), [ -.6, 1.77, .15 ], [ -.82, 1.63, .12 ], .028);
      for (let i = 0; i < 5; i++) strand(S, t => at(at(side(1), pi, .33 * t, .16 * t), i * TAU / 5, .105 * sin(pi * t), 0));
    },
    crownImperial(S, D, r) {
      const apex = [ .06, 2.42, 0 ], axis = stalk(S, O, [ -.1, 1.13, .07 ], apex, .1);
      for (let tier = 0; tier < 2; tier++) for (let j = 0; j < 7; j++) {
        const a = j * TAU / 7 + tier * golden;
        blade(S, axis(.13 + .25 * tier + .012 * (j % 3)), a, 1.05 - .24 * tier, .3, .12, .27, .12);
      }
      for (let i = 0; i < 7; i++) {
        const a = i * TAU / 7 + .16, neck = at(apex, a, .8, .004 + .08 * cos(i));
        stalk(S, apex, at(apex, a, .66, .34), neck, .025);
        for (let j = 0; j < 6; j++) {
          const b = j * TAU / 6;
          const lobe = (t, v) => at(at(neck, a, .12 * t, -.74 * t), b, .035 + .16 * sin(pi * t * .7) + .09 * t ** 4 - .04 * v * v * t, -.1 * sin(pi * t / 2) * (1 - v * v), .14 * t * v);
          ribs(S, lobe, [ -1, 0, 1 ]);
          strand(S, u => lobe(1, 2 * u - 1));
        }
        const tip = at(neck, a, .14, -.92);
        strand(S, quad(neck, at(neck, a, .08, -.51), tip));
        D.push([ ...tip, 1.7, 0 ]);
      }
      for (let j = 0; j < 10; j++) {
        const a = j * golden;
        blade(S, up(apex, .016 * j), a, .74 - .046 * j, .37 + .05 * j, .078, .29, .2);
      }
    },
    passionflower(S, D, r) {
      const p = [ .15, 1.91, .08 ], axis = stalk(S, O, [ -.91, 1.18, -.14 ], p, .061);
      for (let j = 0; j < 4; j++) {
        const a = .13 + j * golden, foot = axis(.15 + j * .19), node = at(foot, a, .34, .1);
        strand(S, quad(foot, up(node, -.07), node));
        for (let i = -1; i <= 1; i++) blade(S, node, a + i * .77, .54 - .12 * Math.abs(i), .11, .095, .1);
        const tendril = t => at(node, a, .21 * t + .09 * sin(2.5 * TAU * t), .37 * t, .09 * (1 - cos(2.5 * TAU * t)));
        strand(S, tendril);
      }
      const face = (x, y, d) => add(p, [ x, .81 * y + .58 * d, -.58 * y + .81 * d ]);
      const polar = (a, rad, d) => face(rad * cos(a), rad * sin(a), d);
      for (let i = 0; i < 10; i++) {
        const a = i * TAU / 10 + .12;
        const foil = (t, v) => {
          const w = .19 * v * sin(pi * t), rad = (1.18 - .12 * (i % 2)) * t;
          return face(rad * cos(a) - w * sin(a), rad * sin(a) + w * cos(a), -.16 * sin(pi * t) + .09 * v * v * sin(pi * t));
        };
        ribs(S, foil, [ -1, 0, 1 ]);
      }
      for (let j = 0; j < 60; j++) {
        const a = j * TAU / 60, k = j % 3 === 0 ? 1.26 : j % 3 === 1 ? .73 : .96;
        strand(S, t => polar(a + .055 * sin(TAU * t) + .12 * (k > 1) * t ** 3, .18 + (k - .18) * t, .14 + .14 * sin(t * TAU) + .12 * t));
      }
      for (const rad of [ .18, .25 ]) strand(S, t => polar(t * TAU, rad, .14));
      for (let j = 0; j < 4; j++) strand(S, t => polar(j * pi / 2, .05, .63 * t));
      for (let j = 0; j < 5; j++) {
        const a = j * TAU / 5, base = face(0, 0, .43), tip = polar(a, .26, .43);
        strand(S, quad(base, polar(a, .12, .5), tip));
        strand(S, t => polar(a + .35 * cos(t * TAU), .26 + .035 * sin(t * TAU), .43 + .04 * sin(t * TAU)));
      }
      for (let j = 0; j < 3; j++) {
        const a = j * TAU / 3 + .36, tip = polar(a, .17, .76);
        strand(S, quad(face(0, 0, .62), polar(a, .09, .8), tip));
        D.push([ ...tip, 2.1, 0 ]);
      }
    }
  };
}

function landmarkField({strand: strand, petal: petal, loop: loop, quad: quad, flat: flat, add: add, mul: mul, norm: norm, sideOf: sideOf, TAU: TAU, L: L, line: line, polyline: polyline, UP: UP}) {
  const pi = Math.PI, golden = 2.399963, O = [ 0, 0, 0 ];
  const polar = (p, a, rad, y = 0) => add(p, [ rad * Math.cos(a), y, rad * Math.sin(a) ]);
  const arc = (S, p, c, q) => strand(S, quad(p, c, q));
  const dot = (D, p, r, size = 1.25) => D.push([ ...p, size, r() * TAU ]);
  const stem = (S, p, q, width) => {
    for (let j = 0; j < 4; j++) strand(S, t => polar(add(mul(p, 1 - t), mul(q, t)), j * TAU / 4, width * (1 - .45 * t)));
  };
  const lobedLeaf = (S, base, a, len, w, h) => {
    const rib = t => polar(base, a, len * t, h * t + .14 * Math.sin(pi * t));
    strand(S, rib);
    for (const sign of [ -1, 1 ]) {
      const edge = [ base ];
      for (let i = 1; i <= 5; i++) {
        const t = i / 6, width = w * Math.sin(pi * t);
        const tip = polar(rib(t - .09), a + sign * pi / 2, width);
        edge.push(tip, polar(rib(t + .035), a + sign * pi / 2, width * .28));
        line(S, rib(t + .035), tip);
      }
      polyline(S, [ ...edge, rib(1) ]);
    }
  };
  return {
    hogweed(S, D, r) {
      const node = [ .05, 1.43, 0 ], crown = [ .14, 2.43, -.02 ];
      stem(S, O, node, .13);
      stem(S, node, crown, .083);
      const umbel = (p, a, R, n) => {
        for (let i = 0; i < n; i++) {
          const b = a + i * golden, dist = R * Math.sqrt((i + .33) / n);
          const head = polar(p, b, dist, .4 * R - .22 * dist * dist / R);
          arc(S, p, polar(p, b, dist * .49, .04), head);
          const floretWidth = R * .22;
          for (let j = 0; j < 6; j++) {
            const c = b + j * TAU / 6, end = polar(head, c, floretWidth, .085);
            arc(S, head, polar(head, c, .45 * floretWidth, .013), end);
            dot(D, end, r);
          }
        }
      };
      umbel(crown, 0, .88, 15);
      for (let i = 0; i < 4; i++) {
        const a = .36 + i * golden, p = mul(node, .68 + .12 * i);
        const q = polar(p, a, .89 + .1 * i, .67 + .14 * (i % 2));
        for (const off of [ -.032, .032 ]) arc(S, polar(p, a + pi / 2, off), polar(p, a, .62, .14), polar(q, a + pi / 2, off));
        umbel(q, a, .42 + .05 * (i % 2), 8);
        lobedLeaf(S, mul(node, .25 + i * .14), a + .62, .84 - .06 * i, .2, .24);
      }
    },
    dandelion(S, D, r) {
      for (let i = 0; i < 10; i++) lobedLeaf(S, O, i * golden, .76 + .26 * Math.cos(i) ** 2, .17, .1 + .18 * (i % 3));
      const head = [ .18, 2.05, 0 ], stemAt = t => [ .28 * t * t - .1 * t, 2.05 * t, .11 * Math.sin(pi * t) ];
      for (let j = 0; j < 5; j++) strand(S, t => polar(stemAt(t), j * TAU / 5, .055 - .028 * t));
      const tuft = (p, a, y, len, w, arms) => {
        const dir = [ Math.sqrt(1 - y * y) * Math.cos(a), y, Math.sqrt(1 - y * y) * Math.sin(a) ], side = sideOf(dir);
        const up = [ -y * Math.cos(a), Math.sqrt(1 - y * y), -y * Math.sin(a) ];
        const hub = add(p, mul(dir, len));
        line(S, p, hub);
        for (let k = 0; k < arms; k++) {
          const b = k * TAU / arms, flare = add(mul(side, Math.cos(b)), mul(up, Math.sin(b)));
          arc(S, hub, add(hub, add(mul(dir, w * .66), mul(flare, w * .42))), add(hub, add(mul(dir, w * .76), mul(flare, w))));
        }
        dot(D, p, r, 1);
      };
      const flights = [];
      S.groups = [];
      for (let i = 0; i < 51; i++) {
        const a = i * golden, y = 2 * (i + .5) / 51 - 1, rad = Math.sqrt(1 - y * y);
        const p = polar(head, a, .18 * rad, .18 * y), first = S.length;
        tuft(p, a, y, .48, .15, 6);
        if (i % 4 !== 1 || y < -.55) continue;
        const out = norm([ Math.cos(a) * rad + 1.4, 0, Math.sin(a) * rad + .3 ]);
        for (let k = first; k < S.length; k++) S.groups[k] = flights.length;
        flights.push({
          out: out,
          p: p,
          hub: add(p, mul([ rad * Math.cos(a), y, rad * Math.sin(a) ], .6))
        });
      }
      const order = flights.map((_, k) => k * 5 % flights.length), gap = 2, cycle = gap * flights.length;
      const ease = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
      S.motion = (x, y, z, time, o, phase, group) => {
        o[0] = x;
        o[1] = y;
        o[2] = z;
        const f = flights[group];
        if (!f) return o;
        const local = ((time - gap * order[group]) % cycle + cycle) % cycle;
        let size = 1, dx = 0, dy = 0, dz = 0;
        if (local < 7) {
          const q = local / 7, drift = 1.5 * ease(q) * q + .25 * q;
          size = 1 - ease((q - .45) / .55);
          dx = f.out[0] * drift;
          dz = f.out[2] * drift;
          dy = .55 * q + .05 * Math.sin(TAU * q * 1.5) * Math.sin(pi * q);
        } else if (local < 10) size = ease((local - 7) / 3); else return o;
        const c = local < 7 ? f.hub : f.p;
        o[0] = c[0] + (x - c[0]) * size + dx;
        o[1] = c[1] + (y - c[1]) * size + dy;
        o[2] = c[2] + (z - c[2]) * size + dz;
        return o;
      };
      for (let j = 0; j < 8; j++) petal(S, add(head, [ 0, -.18, 0 ]), norm(add(flat(j * golden), [ 0, -.38, 0 ])), sideOf(flat(j * golden)), .19, .044);
    },
    artichoke(S, D) {
      const base = [ .08, 1.38, 0 ], crown = add(base, [ 0, 1.22, 0 ]);
      const head = (b, R, H, levels, n0, lean = 0) => {
        for (let level = 0; level < levels; level++) {
          const count = n0 - level, lo = .04 + level * .72 / levels, hi = lo + .39 - .02 * level;
          for (let j = 0; j < count; j++) {
            const a = (j + .47 * (level % 2)) * TAU / count;
            const surface = (t, e) => {
              const y = lo + (hi - lo) * t, spread = Math.sin(pi * t) ** .72;
              const rad = R * Math.sin(pi * (.105 + y * .87)) + R * (.12 + .066 * (levels - 1 - level)) * t ** 3;
              return polar(add(b, [ lean * y, 0, 0 ]), a + e * spread * .73 * pi / count, rad + .057 * R * (1 - Math.abs(e)) * spread, H * y);
            };
            for (const e of [ -1, 0, 1 ]) strand(S, t => surface(t, e));
            for (const e of [ -1, 1 ]) arc(S, surface(.3, 0), surface(.41, e * .5), surface(.63, e));
          }
        }
      };
      stem(S, O, base, .15);
      for (let i = 0; i < 10; i++) lobedLeaf(S, mul(base, .06 + .07 * i), i * golden, 1.32 - .07 * i, .27 - .012 * i, .26 + .03 * (i % 3));
      head(base, .91, 1.43, 5, 12);
      for (const [t, a, reach, h] of [ [ .42, 2.6, 1.02, 1.12 ], [ .58, 5.4, .86, 1.46 ] ]) {
        const q = mul(base, t), bud = polar(O, a, reach, h);
        for (const off of [ -.03, .03 ]) arc(S, polar(q, a + pi / 2, off), polar(q, a, reach * .55, .42), polar(bud, a + pi / 2, off * .7));
        head(bud, .27, .5, 4, 9);
        for (let i = 0; i < 7; i++) {
          const b = i * golden, p = polar(bud, b, .05, .47);
          arc(S, p, polar(p, b, .05, .09), polar(p, b, .07, .15));
        }
      }
      for (let i = 0; i < 29; i++) {
        const a = i * golden, rr = .28 * Math.sqrt((i + .5) / 29), p = polar(base, a, rr, 1.22);
        arc(S, p, polar(p, a + .72, .12, .28), polar(p, a, .11, .31 + .06 * Math.cos(i)));
      }
      for (let i = 0; i < 120; i++) {
        const a = i * golden, rr = .42 * Math.sqrt((i + .5) / 120), p = polar(crown, a, rr, .05);
        const len = .5 + .18 * Math.sin(i * 1.7) ** 2, out = .25 + 1.7 * rr / .42;
        const dir = norm([ Math.cos(a) * out, 1.15 - .5 * rr / .42, Math.sin(a) * out ]);
        const tip = add(p, add(mul(dir, len), [ 0, -.06 * out, 0 ]));
        arc(S, p, add(p, mul(dir, len * .55)), tip);
        D.push([ ...tip, 1.15, 2e3 + i ]);
      }
      S.motion = (x, y, z, time, o, phase) => {
        o[0] = x;
        o[1] = y;
        o[2] = z;
        const rise = Math.max(0, y - 2.62);
        if (rise > 0) {
          const a = Math.atan2(z - crown[2], x - crown[0]);
          o[0] += .07 * rise * Math.sin(1.2 * time + 2 * a);
          o[2] += .07 * rise * Math.cos(1 * time + 3 * a);
          o[1] += .03 * rise * Math.sin(1.6 * time + a);
        }
        if (phase >= 2e3) {
          const i = phase - 2e3, tw = .5 + .5 * Math.sin(1.7 * time + i * 2.399);
          o[3] = .75 + .35 * tw;
          o[4] = i % 4 === 0 ? .7 * tw * tw * tw : 0;
        }
        return o;
      };
    }
  };
}

export const drawConnector = (ctx, id, A, B, time, colors) => (DRAWN_CONNECTORS[id] ? drawDrawnConnector : ApprovedGallery.drawOriginalConnector)(ctx, id, A, B, time, colors);

export const connectorTiming = (id, A, B, time) => (DRAWN_CONNECTORS[id] ? drawnTiming : ApprovedGallery.connectorTiming)(id, A, B, time);
