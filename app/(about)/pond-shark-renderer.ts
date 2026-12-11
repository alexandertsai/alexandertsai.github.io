// Shark shapes and ASCII rasterizer from stackedlol/ascii-sharks (fff1af0), MIT.
// The license is included in public/licenses/ascii-sharks.txt.

import { drawPondCell, liftPondColor, POND_CELL_HEIGHT, POND_CELL_WIDTH, POND_FONT } from "./pond-ascii";
import { SHARK_NODES, type SharkKind, type SharkPose } from "./pond-shark";

const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;

function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash3(x: number, y: number, z: number) {
  let h =
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const FLAG_BODY = 1;
const FLAG_EDGE = 2;
const FLAG_FIN = 3;
const FLAG_RIDGE = 4;
const FLAG_EYE = 5;
const FLAG_MARK = 6;
const FLAG_SPOT = 7;
const FLAG_FLECK = 8;
const FLAG_MOUTH = 9;

// Sub-cell sample offsets for anti-aliased silhouettes.
const SUBSAMPLES = [0.25, 0.3, 0.75, 0.3, 0.25, 0.72, 0.75, 0.72];

function classicHalfWidth(s: number) {
  if (s < 0.13) return 0.09 * Math.pow(Math.sin(((s / 0.13) * Math.PI) / 2), 0.95);
  if (s < 0.3) return 0.09 + 0.016 * smoothstep(0.13, 0.3, s);
  if (s < 0.84) return 0.019 + 0.087 * Math.pow(1 - (s - 0.3) / 0.54, 1.25);
  const k = (s - 0.84) / 0.16;
  return 0.019 * (1 - k) + 0.012 * Math.sin(k * Math.PI);
}

const WHALE_OUTLINE: [number, number][] = [
  [0, 0.074], [0.025, 0.1], [0.06, 0.115], [0.12, 0.125], [0.22, 0.128], [0.35, 0.118],
  [0.5, 0.096], [0.62, 0.074], [0.74, 0.05], [0.82, 0.032], [0.88, 0.024], [1, 0.012],
];
function whaleHalfWidth(s: number) {
  for (let i = 1; i < WHALE_OUTLINE.length; i++) {
    const [s1, w1] = WHALE_OUTLINE[i];
    if (s > s1) continue;
    const [s0, w0] = WHALE_OUTLINE[i - 1];
    return w0 + (w1 - w0) * smoothstep(s0, s1, s);
  }
  return WHALE_OUTLINE[WHALE_OUTLINE.length - 1][1];
}

interface Lobe { tipS: number; tipR: number; lead: number; trail: number }

function inLobe(s: number, r: number, lobe: Lobe) {
  if (r < 0 || r > lobe.tipR) return false;
  const k = r / lobe.tipR;
  const lead = lobe.lead + (lobe.tipS - lobe.lead) * k;
  const trail = lobe.trail + (lobe.tipS - lobe.trail) * k * k;
  return s >= lead && s <= trail;
}

interface SharkShape {
  halfWidth: (s: number) => number;
  /** Pectoral fin: leading root, trailing root, tip position along the body, and reach. */
  pectoral: [number, number, number, number];
  /** Notched (falcate) trailing edge on the pectorals. */
  falcate: boolean;
  /** Pelvic fins: leading root, trailing root, tip, reach. */
  pelvic: [number, number, number, number];
  /** Forked caudal fin reach, or 0 when the tail is a ribbon (zebra shark). */
  caudal: number;
  dorsal: [number, number];
  secondDorsal: [number, number];
  /**
   * Hammerheads' cephalofoil: half-span, how far its tips sweep back, its depth, and the
   * notch in the middle of the front edge. All fractions of length; absent for other sharks.
   */
  head?: { span: number; sweep: number; depth: number; notch: number };
  /** null when the eyes sit somewhere else (hammerhead: on the cephalofoil tips). */
  eye: [number, number] | null;
  gills: [number, number];
  colors: [[number, number, number], [number, number, number]];
  /** The head is cut straight across ahead of the snout instead of rounded (whale shark). */
  flatHead?: boolean;
  /** A mouth line across the front of the head, reaching this far along the body. */
  mouth?: number;
  /** A crescent tail of two lobes, instead of the forked `caudal` triangle. */
  lobes?: { upper: Lobe; lower: Lobe };
  /** How far across the back the first dorsal's blade reads (default 0.3). */
  dorsalAcross?: number;
  /** How far out across the body the eye sits (default 0.6). */
  eyeAcross?: number;
  /** Ridges down the back that catch the light. */
  ridges?: boolean;
  /** Pale spots on a lattice, sized to the raster so each is one cell. */
  spots?: boolean;
}

const SHAPES: Record<SharkKind, SharkShape> = {
  tiger: {
    halfWidth: (s) => {
      if (s < 0.13) return 0.1 * Math.pow(Math.sin(((s / 0.13) * Math.PI) / 2), 0.45);
      if (s < 0.3) return 0.1 + 0.014 * smoothstep(0.13, 0.3, s);
      if (s < 0.84) return 0.019 + 0.095 * Math.pow(1 - (s - 0.3) / 0.54, 1.2);
      const k = (s - 0.84) / 0.16;
      return 0.019 * (1 - k) + 0.012 * Math.sin(k * Math.PI);
    },
    pectoral: [0.15, 0.42, 0.53, 0.25],
    falcate: true,
    pelvic: [0.57, 0.65, 0.69, 0.085],
    caudal: 0.095,
    dorsal: [0.33, 0.46],
    secondDorsal: [0.71, 0.75],
    eye: [0.08, 0.12],
    gills: [0.19, 0.28],
    colors: [[83, 66, 42], [191, 151, 93]],
  },
  greathammer: {
    halfWidth: (s) => {
      if (s < 0.05) return 0.04;
      if (s < 0.3) return 0.04 + 0.07 * smoothstep(0.05, 0.3, s);
      return classicHalfWidth(s) * 0.95;
    },
    head: { span: 0.21, sweep: 0.006, depth: 0.085, notch: 0.014 },
    pectoral: [0.16, 0.38, 0.49, 0.24],
    falcate: true,
    pelvic: [0.55, 0.62, 0.67, 0.085],
    caudal: 0.13,
    dorsal: [0.24, 0.45],
    secondDorsal: [0.68, 0.74],
    eye: null,
    gills: [0.15, 0.25],
    colors: [[49, 74, 91], [165, 187, 196]],
  },
  whale: {
    halfWidth: whaleHalfWidth,
    flatHead: true,
    mouth: 0.024,
    pectoral: [0.17, 0.36, 0.52, 0.3],
    falcate: false,
    pelvic: [0.6, 0.68, 0.74, 0.07],
    caudal: 0,
    lobes: {
      upper: { tipS: 0.99, tipR: 0.27, lead: 0.85, trail: 0.965 },
      lower: { tipS: 0.985, tipR: 0.17, lead: 0.865, trail: 0.96 },
    },
    dorsal: [0.47, 0.57],
    dorsalAcross: 0.16,
    secondDorsal: [0.74, 0.77],
    eye: [0.035, 0.062],
    eyeAcross: 0.8,
    gills: [0.11, 0.2],
    ridges: true,
    spots: true,
    colors: [[48, 69, 69], [165, 183, 175]],
  },
};

const KINDS = Object.keys(SHAPES) as SharkKind[];

function inTriangle(
  px: number, py: number,
  ax: number, ay: number, bx: number, by: number, cx: number, cy: number,
) {
  const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
  const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
  const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
  const neg = d1 < 0 || d2 < 0 || d3 < 0;
  const pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}

export class AsciiSharkRenderer {
  private cols = 0;
  private rows = 0;
  private sharkFlag = new Uint8Array(0);
  private sharkShade = new Float32Array(0);
  private sharkKey = new Uint32Array(0);
  private sharkDepth = new Float32Array(0);
  private sharkKind = new Uint8Array(0);
  private spine = new Float32Array(SHARK_NODES * 2);
  private arc = new Float32Array(SHARK_NODES);
  private arcTotal = 1;
  private shape = SHAPES.greathammer;
  private finTipLeft = 0;
  private finTipRight = 0;
  // Scratch outputs of sampleShark(), to avoid allocating per sample.
  private hitFlag = 0;
  private hitShade = 0;
  private hitS = 0;
  private hitV = 0;
  private hitDist = 0;

  resize(width: number, height: number) {
    this.cols = Math.ceil(width / POND_CELL_WIDTH);
    this.rows = Math.ceil(height / POND_CELL_HEIGHT);
    const count = this.cols * this.rows;
    this.sharkFlag = new Uint8Array(count);
    this.sharkShade = new Float32Array(count);
    this.sharkKey = new Uint32Array(count);
    this.sharkDepth = new Float32Array(count);
    this.sharkKind = new Uint8Array(count);
  }

  render(ctx: CanvasRenderingContext2D, sharks: readonly SharkPose[], opacity: number, maskAt: (x: number, y: number) => number) {
    this.rasterizeSharks(sharks);
    ctx.save();
    ctx.font = POND_FONT;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.globalAlpha = opacity;
    this.drawSharks(ctx, maskAt);
    ctx.restore();
  }

  private sampleShark(px: number, py: number, L: number) {
    const { spine, arc } = this;
    const N = SHARK_NODES;
    let best = Infinity;
    let bestS = 0;
    let bestSign = 1;
    let bestNx = 0;
    let bestNy = 0;
    let ahead = false;
    for (let k = 0; k < N - 1; k++) {
      const ax = spine[k * 2];
      const ay = spine[k * 2 + 1];
      const sx = spine[(k + 1) * 2] - ax;
      const sy = spine[(k + 1) * 2 + 1] - ay;
      const len2 = sx * sx + sy * sy || 1;
      const raw = ((px - ax) * sx + (py - ay) * sy) / len2;
      const u = clamp(raw, 0, 1);
      const qx = ax + sx * u;
      const qy = ay + sy * u;
      const d2 = (px - qx) ** 2 + (py - qy) ** 2;
      if (d2 < best) {
        best = d2;
        const len = Math.sqrt(len2);
        bestS = (arc[k] + u * len) / this.arcTotal;
        bestSign = sx * (py - ay) - sy * (px - ax) >= 0 ? 1 : -1;
        bestNx = (-sy / len) * bestSign;
        bestNy = (sx / len) * bestSign;
        ahead = k === 0 && raw < 0;
      }
    }

    const a = Math.sqrt(best);
    const s = bestS;
    const u = s * L;
    const shape = this.shape;
    const w = shape.halfWidth(s) * L;
    this.hitDist = a;
    this.hitS = s;
    this.hitV = a * bestSign;
    // A flat head is cut straight across: nothing lands ahead of the snout.
    if (shape.flatHead && ahead) return false;

    const head = this.shape.head;
    if (head && u < L * (head.sweep + head.depth + head.notch)) {
      // Cephalofoil: a wide wing across the snout, its tips swept back toward the eyes,
      // and on a great hammerhead a shallow notch in the middle of the front edge.
      const span = L * head.span;
      const r = a / span;
      const front = L * head.sweep * r * r + L * head.notch * Math.max(0, 1 - r / 0.14);
      // Full depth almost to the tips, so the wing reads as a solid bar rather than a thin line.
      const depth = L * head.depth * (1 - 0.2 * r * r * r * r);
      if (r <= 1 && u >= front && u <= front + depth) {
        this.hitFlag = r > 0.84 ? FLAG_EYE : FLAG_BODY;
        this.hitShade = r > 0.84 ? 0 : 0.62 - 0.2 * r + (u < front + L * 0.012 ? 0.1 : 0);
        return true;
      }
    }

    if (a <= w) {
      const across = a / (w || 1);
      // Rounded back lit from the top-left; flanks fall off into shadow.
      const facing = (bestNx * -0.6 + bestNy * -0.8) * across;
      let shade = 0.58 - across * across * 0.42 + facing * 0.26;
      let flag = FLAG_BODY;
      const spot = shape.spots ? this.spotted(s, a * bestSign, L) : 0;
      if (shape.mouth && s < shape.mouth && across < 0.86) {
        // The mouth: a pale line across the front of the head.
        flag = FLAG_MOUTH;
        shade = 0;
      } else if (s > shape.dorsal[0] && s < shape.dorsal[1] && across < (shape.dorsalAcross ?? 0.3)) {
        // First dorsal fin, catching the light.
        flag = FLAG_RIDGE;
        shade = 1;
      } else if (s > shape.secondDorsal[0] && s < shape.secondDorsal[1] && across < 0.4) {
        shade = Math.max(shade, 0.82);
      } else if (shape.eye && s > shape.eye[0] && s < shape.eye[1] && across > (shape.eyeAcross ?? 0.6)) {
        flag = FLAG_EYE;
        shade = 0;
      } else if (s > shape.gills[0] && s < shape.gills[1] && across > 0.58) {
        // Five gill slits.
        if (Math.floor(((s - shape.gills[0]) / (shape.gills[1] - shape.gills[0])) * 5) % 2 === 0) shade *= 0.45;
      } else if (spot) {
        flag = spot;
      } else if (!shape.flatHead && s < 0.05) {
        // Pale snout tip.
        shade = Math.max(shade, 0.7);
      } else if (shape.ridges && s > 0.2 && s < 0.8 && (across < 0.09 || Math.abs(across - 0.5) < 0.07)) {
        // Ridges down the back catch the light.
        shade = Math.min(1, shade + 0.14);
      } else if (this.marked(s, a * bestSign, L, across)) {
        flag = FLAG_MARK;
      }
      this.hitFlag = flag;
      this.hitShade = shade;
      return true;
    }

    const tip = bestSign > 0 ? this.finTipRight : this.finTipLeft;
    const [p0, p1, p2] = shape.pectoral;
    if (
      inTriangle(u, a, L * p0, 0, L * p1, 0, L * p2, tip) &&
      // Falcate (sickle) fins get a concave trailing edge.
      !(shape.falcate && inTriangle(u, a, L * p1, 0, L * (p1 + (p2 - p1) * 0.33), tip * 0.55, L * p2, tip))
    ) {
      this.hitFlag = shape.spots
        ? this.spotted(s, a * bestSign, L) || FLAG_FIN
        : this.marked(s, a * bestSign, L, 0) ? FLAG_MARK : FLAG_FIN;
      this.hitShade = 0.38 + 0.22 * (1 - clamp(a / tip, 0, 1));
      return true;
    }
    const [v0, v1, v2, vr] = shape.pelvic;
    if (
      inTriangle(u, a, L * v0, 0, L * v1, 0, L * v2, L * vr) ||
      // Forked caudal fin.
      (shape.caudal > 0 && inTriangle(u, a, L * 0.86, 0, L * 0.95, 0, L, L * shape.caudal))
    ) {
      this.hitFlag = FLAG_FIN;
      this.hitShade = 0.36;
      return true;
    }
    if (shape.lobes) {
      const lobe = bestSign > 0 ? shape.lobes.upper : shape.lobes.lower;
      if (inLobe(s, a / L, lobe)) {
        this.hitFlag = FLAG_FIN;
        this.hitShade = 0.3 + 0.2 * (1 - a / (L * lobe.tipR));
        return true;
      }
    }
    return false;
  }

  /**
   * The whale shark's pale spots: rows of them down the body and over the pectorals, finer and denser on
   * the head. The lattice is sized to the raster so each spot takes one cell and reads as a dot.
   */
  private spotted(s: number, v: number, L: number) {
    if (s < 0.03 || s > 0.84) return 0;
    const head = s < 0.2;
    const pu = POND_CELL_WIDTH * (head ? 1.5 : 1.9);
    const pv = POND_CELL_HEIGHT * (head ? 1.15 : 1.45);
    const gu = (s * L) / pu;
    const gv = v / pv;
    const cu = Math.floor(gu);
    const cv = Math.floor(gv);
    // The odd gap keeps the rows from reading as a grid.
    if (hash3(cu, cv, 29) < 0.14) return 0;
    const du = (gu - cu - 0.25 - 0.5 * hash3(cu, cv, 5)) * pu;
    const dv = (gv - cv - 0.25 - 0.5 * hash3(cu, cv, 17)) * pv;
    const r = head ? 3.2 : 4.1;
    if (du * du + dv * dv >= r * r) return 0;
    return head ? FLAG_FLECK : FLAG_SPOT;
  }

  /** Whether a body point (s along, v across) falls on a dark marking. */
  private marked(s: number, v: number, L: number, across: number) {
    if (this.shape === SHAPES.tiger) {
      // Wavy vertical bars over the back half, fading out toward the head.
      if (s < 0.2 || s > 0.9 || across > 0.85) return false;
      const wobble = 0.35 * Math.sin((v / L) * 25 + s * 5);
      const bar = Math.sin(s * Math.PI * 2 * 9 + wobble);
      return bar > 0.65 - 0.5 * smoothstep(0.2, 0.42, s) + 0.4 * smoothstep(0.8, 0.9, s);
    }
    return false;
  }

  /**
   * Build a smooth, undulating render spine from the sim spine, then
   * supersample every cell in the shark's bounding box against the shape.
   * Fully covered cells become solid skin; partial cells become edge glyphs.
   */
  private rasterizeSharks(sharks: readonly SharkPose[]) {
    const { sharkFlag, sharkShade, sharkKey, sharkDepth, sharkKind, spine, arc, cols, rows } = this;
    const cw = POND_CELL_WIDTH, ch = POND_CELL_HEIGHT;
    sharkFlag.fill(0);

    for (const sh of sharks) {
      const L = sh.length;
      const N = SHARK_NODES;
      const n = sh.nodes;
      const swim = clamp(sh.speed / 60, 0.4, 1.4);
      this.shape = SHAPES[sh.kind];
      const kindIndex = KINDS.indexOf(sh.kind);

      // Travelling body wave, growing toward the tail.
      for (let k = 0; k < N; k++) {
        const s = k / (N - 1);
        const a = Math.max(0, k - 1);
        const b = Math.min(N - 1, k + 1);
        let tx = n[a * 2] - n[b * 2];
        let ty = n[a * 2 + 1] - n[b * 2 + 1];
        const tl = Math.hypot(tx, ty) || 1;
        tx /= tl;
        ty /= tl;
        const amp = L * 0.05 * (0.1 + 0.9 * Math.pow(s, 1.8)) * swim;
        const off = amp * Math.sin(sh.phase - s * 5.2);
        spine[k * 2] = n[k * 2] - ty * off;
        spine[k * 2 + 1] = n[k * 2 + 1] + tx * off;
      }
      arc[0] = 0;
      for (let k = 1; k < N; k++) {
        arc[k] =
          arc[k - 1] +
          Math.hypot(spine[k * 2] - spine[(k - 1) * 2], spine[k * 2 + 1] - spine[(k - 1) * 2 + 1]);
      }
      this.arcTotal = arc[N - 1] || 1;

      // Bank into turns: the inside fin foreshortens, the outside one spreads.
      const bank = clamp(sh.turn * 0.45, -0.35, 0.35);
      const flex = 1 + 0.06 * Math.sin(sh.phase * 0.5);
      const reachFin = this.shape.pectoral[3];
      this.finTipRight = L * reachFin * flex * (1 - bank);
      this.finTipLeft = L * reachFin * flex * (1 + bank);

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (let k = 0; k < N; k++) {
        minX = Math.min(minX, spine[k * 2]);
        maxX = Math.max(maxX, spine[k * 2]);
        minY = Math.min(minY, spine[k * 2 + 1]);
        maxY = Math.max(maxY, spine[k * 2 + 1]);
      }
      const reach = L * 0.36;
      const c0 = Math.max(0, Math.floor((minX - reach) / cw));
      const c1 = Math.min(cols - 1, Math.floor((maxX + reach) / cw));
      const r0 = Math.max(0, Math.floor((minY - reach) / ch));
      const r1 = Math.min(rows - 1, Math.floor((maxY + reach) / ch));
      if (c0 > c1 || r0 > r1) continue;

      const skipBeyond = reach + Math.hypot(cw, ch);

      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const x = c * cw;
          const y = r * ch;
          const centerHit = this.sampleShark(x + cw / 2, y + ch / 2, L);
          if (!centerHit && this.hitDist > skipBeyond) continue;
          const flag = this.hitFlag;
          const shade = this.hitShade;
          const s = this.hitS;
          const v = this.hitV;

          let hits = centerHit ? 1 : 0;
          for (let k = 0; k < SUBSAMPLES.length; k += 2) {
            if (this.sampleShark(x + SUBSAMPLES[k] * cw, y + SUBSAMPLES[k + 1] * ch, L)) hits++;
          }
          if (hits === 0) continue;
          const coverage = hits / 5;

          const i = r * cols + c;
          // Body-anchored key so each glyph rides along with the skin.
          const key = (hash3(Math.round(s * 52), Math.round(v / (cw * 0.9)), sh.id) * 4294967295) >>> 0;
          sharkKey[i] = key;
          sharkDepth[i] = sh.depth;
          sharkKind[i] = kindIndex;

          if (centerHit && coverage >= 0.6) {
            sharkFlag[i] = flag;
            sharkShade[i] = clamp(shade, 0, 1);
          } else {
            sharkFlag[i] = FLAG_EDGE;
            sharkShade[i] = coverage;
          }
        }
      }
    }
  }

  private drawSharks(ctx: CanvasRenderingContext2D, maskAt: (x: number, y: number) => number) {
    const { cols, rows, sharkFlag, sharkShade, sharkKey, sharkDepth, sharkKind } = this;
    for (let i = 0; i < cols * rows; i++) {
      const flag = sharkFlag[i];
      if (!flag) continue;

      const x = (i % cols) * POND_CELL_WIDTH;
      const y = Math.floor(i / cols) * POND_CELL_HEIGHT;
      const shade = sharkShade[i];
      const noise = ((sharkKey[i] >>> 8) % 101) / 101;
      const coverage = flag === FLAG_EDGE ? shade : 1;
      const [shadow, highlight] = SHAPES[KINDS[sharkKind[i]]].colors;
      let light = shade;
      let density = .54 + shade * .14 + noise * .22;
      switch (flag) {
        case FLAG_EDGE:
          light = .34;
          density = .21 + coverage * .33;
          break;
        case FLAG_FIN:
          density = .43 + noise * .24;
          break;
        case FLAG_EYE:
          light = 0;
          density = .42;
          break;
        case FLAG_MARK:
          light *= .22;
          density = .62 + noise * .18;
          break;
        case FLAG_RIDGE:
        case FLAG_SPOT:
        case FLAG_FLECK:
          light = Math.max(.78, shade);
          density = .68 + noise * .2;
          break;
        case FLAG_MOUTH:
          light = .5;
          density = .37;
          break;
      }
      const [r, g, b] = liftPondColor(
        shadow[0] + (highlight[0] - shadow[0]) * light,
        shadow[1] + (highlight[1] - shadow[1]) * light,
        shadow[2] + (highlight[2] - shadow[2]) * light,
      );
      const dim = .75 + sharkDepth[i] * .25;
      const alpha = (.9 + noise * .1) * coverage * dim * maskAt(x + POND_CELL_WIDTH / 2, y + POND_CELL_HEIGHT / 2);
      drawPondCell(ctx, x, y, r, g, b, alpha, density);
    }
  }
}
