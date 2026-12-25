/* eslint-disable */
/* Good Rag | Jean Chen | MIT
   https://github.com/jeanxcrj/good-rag, v0.4.5 (597f4a1): the line-breaking core and the planning half of the engine.
   The browser half is left out, because Typst measures the words and sets the lines. */
// Auto Rag core: whole-paragraph line breaking for ragged (non-justified) text.
// Plain ES3 so it runs in InDesign ExtendScript and in node for tests.
// ASCII only: ExtendScript reads files as MacRoman.

var RAG = {};

// ---- tunables -------------------------------------------------------------
RAG.opts = {
  safety: 0.4,          // pt kept free at the end of every line
  shortPower: 3,        // how steeply short lines are punished
  shortScale: 0.4,      // cost = (pct short)^power * scale ; 10% short = 400
  stairPenalty: 250,    // 3 lines stepping the same way (wedge / staircase)
  stairStep: 0.03,      // a "step" is a change of more than 3% of the measure
  lastMin: 0.25,        // last line shorter than 25% of the measure is a runt
  runtPenalty: 1500,
  lonelyWordPenalty: 2000000, // last line holds a single word (a widow): effectively never
  bondStrong: 200000,   // never split: "a | party", "Mr. | Smith", "12 | pt"
  bondPrep: 20000,      // "from | the", "of | records"
  bondMedium: 900,      // avoid: "of | the", "and | then", "I | am"
  bondName: 1500,       // two Capitalised words mid-sentence
  goodBreakSentence: -150, // breaking after . ! ? is good
  goodBreakClause: -60,    // breaking after , ; :
  ragBand: 0,              // % short of the edge that costs nothing (a visible, natural rag)
  trackAbs: [-20, 20],     // InDesign letter tracking (1/1000 em) always stays inside this range
  trackSlack: 4,           // ...give or take this much when the measured correction needs it
  hyphenPenalty: 30000,    // breaking a word at a hyphenation point (adj.hy): only to close a real hole
  hyphenLadder: 1000000,   // two hyphenated lines in a row: never
  spacingContrast: 0       // per % of the measure the spacing change swings between neighbouring lines (0 = off)
};

// words after which a break splits a phrase
RAG.strongAfter = ' a an the my your his her its our their this these those every each no mr mrs ms dr st mt vs p pp no. fig ';
RAG.prepAfter = ' of to in on at by for with from into onto upon about over under than via per like ';
RAG.mediumAfter = ' and or but nor as if so i we you he she it they is am are was were be been not very more most such ';

RAG.clean = function (w) {
  // lower-case, strip surrounding quotes and brackets
  var s = w.toLowerCase();
  s = s.replace(/^[\(\[\"\'\u2018\u201C]+/, '');
  s = s.replace(/[\)\]\"\'\u2019\u201D]+$/, '');
  return s;
};

RAG.isNumber = function (w) { return /^[\(\$\u00A3\u20AC]?[0-9][0-9.,:\/%]*$/.test(w); };
RAG.isCap = function (w) { return /^[\"\'\u2018\u201C\(]?[A-Z]/.test(w); };
RAG.endsSentence = function (w) { return /[.!?][\"\'\u2019\u201D\)]?$/.test(w); };
RAG.endsClause = function (w) { return /[,;:][\"\'\u2019\u201D\)]?$/.test(w); };
RAG.isDash = function (w) { return /^[\u2013\u2014\-]/.test(w); };

// penalty for breaking the line after token i (between words[i] and words[i+1])
RAG.breakPenalty = function (words, i) {
  var o = RAG.opts, w = words[i], nx = words[i + 1];
  if (nx === undefined) return 0;
  var c = RAG.clean(w);
  var hasPunct = /[,;:.!?]$/.test(c);
  if (RAG.isDash(nx)) return o.bondStrong;                  // never start a line with a dash
  if (!hasPunct && RAG.strongAfter.indexOf(' ' + c + ' ') >= 0) return o.bondStrong;
  if (/^(mr|mrs|ms|dr|st|mt|no|p|pp|fig)\.$/.test(c)) return o.bondStrong;
  if (RAG.isNumber(w) && !hasPunct) return o.bondStrong;     // "12 pt", "1839 painting"
  if (w.length === 1 && /[A-Za-z&]/.test(w)) return o.bondStrong; // any lone letter / ampersand
  if (!hasPunct && RAG.prepAfter.indexOf(' ' + c + ' ') >= 0) return o.bondPrep;
  if (!hasPunct && RAG.mediumAfter.indexOf(' ' + c + ' ') >= 0) return o.bondMedium;
  if (RAG.endsSentence(w)) return o.goodBreakSentence;
  if (RAG.endsClause(w)) return o.goodBreakClause;
  if (i > 0 && RAG.isCap(w) && RAG.isCap(nx) && !RAG.endsSentence(words[i - 1])) return o.bondName;
  return 0;
};

// words:   array of strings
// widths:  width of each word (pt)
// spaces:  width of the space after each word (pt)
// hard:    hard[i] true = user forced line break after word i (must break)
// nobreak: nobreak[i] true = the space after word i is No Break (never break)
// measure: available line width (pt); firstIndent: extra indent on line 1
// adj (optional): per-line fitting, so every line can be nudged toward the edge
//   { intensity: 0..1, em: font size, chars: [chars per word],
//     words: true/false (word spacing), letters: true/false (tracking) }
// returns { breaks: [word index after which to break], lines: [[start,end)...], cost,
//           fit: [{ L, Leff, ws, ls }] per line: ws = extra px per space, ls = extra px per char }
RAG.fit = {
  // word gaps barely move at any intensity: uneven gaps are what make rivers
  wordMin: -0.1, wordMax: 0.06,     // fraction of a normal space
  // tracking spreads evenly over every letter, so it carries the fitting
  trackMin: -0.02, trackMax: 0.008,  // em per character at intensity 0.7
  perfectTrackMin: -0.022,           // at intensity 1
  perfectTrackMax: 0.018,
  target: 0.995,                    // widest rectangle tried: 99.5% of the measure
  tightenCost: 1,                   // cost per % a line is tightened (reads calm)
  loosenCost: 12,                   // loosening shows: much dearer, so it tightens first
  narrowCost: 4000,                 // per line, per % the rectangle sits inside the column: fill the column
  minRect: 0.93,                    // never make the rectangle narrower than 93% of the box (keep the column)
  missCost: 6000,                   // at intensity 1: per % a line still falls short of the edge (a hole in the rectangle)
  prepYield: 0.9,                   // at intensity 1: "for | a" bonds cost 90% less, so the rectangle beats them (articles never yield)
  // strong: the near-rectangle look (word gaps -25%..+60%, tracking -0.035..+0.02em), used whatever the intensity
  strong: false,
  strongCaps: { wMin: -0.25, wMax: 0.6, tMin: -0.035, tMax: 0.02 },
  // book: a natural rag kept close to the edge (use with opts.ragBand ~3): never stretched all the way, so it never reads justified
  book: false,
  bookCaps: { wMin: -0.1, wMax: 0.08, tMin: -0.025, tMax: 0.015 }
};
// spacing budget at intensity I: 0..0.7 scales up to the subtle limits,
// 0.7..1 lets tracking go a little further (never word gaps: no justified look, no rivers)
RAG.caps = function (I) {
  if (RAG.capsOverride) return RAG.capsOverride;
  if (RAG.fit.book) return RAG.fit.bookCaps;
  if (RAG.fit.strong) return RAG.fit.strongCaps;
  var F = RAG.fit, base = Math.min(I, 0.7) / 0.7, extra = Math.max(0, I - 0.7) / 0.3;
  return {
    wMin: F.wordMin * base, wMax: F.wordMax * base,
    tMin: F.trackMin * base + (F.perfectTrackMin - F.trackMin) * extra,
    tMax: F.trackMax * base + (F.perfectTrackMax - F.trackMax) * extra
  };
};
RAG.solve = function (words, widths, spaces, hard, nobreak, measure, firstIndent, adj) {
  var o = RAG.opts, F = RAG.fit, n = words.length, i, j, k;
  var I = adj && adj.intensity > 0 ? adj.intensity : 0;
  var pc = [0];
  for (i = 0; i < n; i++) pc.push(pc[i] + (adj && adj.chars ? adj.chars[i] : words[i].length));
  if (n === 0) return { breaks: [], lines: [], cost: 0 };
  // prefix sums: len(a,b) = words a..b-1 with spaces between
  var pw = [0], ps = [0], hy = (adj && adj.hy) || [], hyW = (adj && adj.hyW) || 0, pg = [0];
  for (i = 0; i < n; i++) { pw.push(pw[i] + widths[i]); ps.push(ps[i] + spaces[i]); pg.push(pg[i] + (hy[i] ? 0 : 1)); }
  // hy[i]: the joint after token i is inside a word (no space); ending a line there adds a hyphen
  function len(a, b) { return pw[b] - pw[a] + (ps[b - 1] - ps[a]) + (b < n && hy[b - 1] ? hyW : 0); }
  function gapsIn(a, b) { return b - a > 1 ? pg[b - 1] - pg[a] : 0; }  // real word spaces on the line
  var pen = [];
  for (i = 0; i < n; i++) pen.push(hy[i] ? o.hyphenPenalty : RAG.breakPenalty(words, i));
  // nextHard[a] = first index h >= a with hard[h]
  var nextHard = [];
  nextHard[n] = n;
  for (i = n - 1; i >= 0; i--) nextHard[i] = hard[i] ? i : nextHard[i + 1];

  function lineW(a) { return a === 0 ? measure - (firstIndent || 0) : measure; }
  // how far a line may shrink / stretch, and where it lands
  function range(a, b) {
    if (!I) return [0, 0];
    var sp = ps[b - 1] - ps[a], ch = pc[b] - pc[a] + gapsIn(a, b), em = adj.em || 0;
    var useW = adj.words !== false, useL = adj.letters !== false;
    var C = RAG.caps(I);
    var shrink = (useW ? sp * -C.wMin : 0) + (useL ? ch * em * -C.tMin : 0);
    var grow = (useW ? sp * C.wMax : 0) + (useL ? ch * em * C.tMax : 0);
    return [shrink, grow];
  }
  // the rectangle every line is pulled toward (long lines tighten, short ones loosen)
  var rect = (adj && adj.target) ? adj.target : F.target;
  // a line lands at the rectangle edge if it can: long lines tighten down to it,
  // short lines loosen a little toward it. Nothing may cross the edge.
  function edgeOf(a) { var W = lineW(a); return I ? Math.min(W - o.safety, W * rect) : W - o.safety; }
  function landed(a, b, isLast) {
    var L = len(a, b), r = range(a, b), T = edgeOf(a);
    if (L > T) return Math.max(L - r[0], T);
    if (isLast) return L;
    // inside the free band a line keeps its natural spacing; below it, loosen only up to the band
    var Tb = T - (RAG.opts.ragBand || 0) / 100 * lineW(a);
    return L >= Tb ? L : Math.min(Tb, L + r[1]);
  }
  function lineCost(a, b) {
    // line holds words a..b-1, b == n or b-1 is a hard break => last-line rules
    var W = lineW(a), L = len(a, b), T = edgeOf(a);
    var isLast = (b === n) || hard[b - 1];
    var Le = landed(a, b, isLast);
    if (Le > T + 0.01 && b - a > 1) return null;              // crosses the edge even when tightened
    var c = 0;
    if (isLast) {
      // a one-word last line; in rectangle mode it must still lose to a short line
      if (b === n && n > 3 && gapsIn(a, b) === 0) c += o.lonelyWordPenalty * (I > 0.7 ? 1 + 5 * (I - 0.7) / 0.3 : 1);
      if (b === n && n > 6 && L < o.lastMin * W) c += o.runtPenalty * (1 - L / (o.lastMin * W));
    } else {
      var pct = Math.max(0, (T - Le) / W * 100 - (o.ragBand || 0)); // the rag: how far short of the edge, past the free band
      c += Math.pow(pct, o.shortPower) * o.shortScale;
      var bp = pen[b - 1];
      if (I > 0.7 && bp === o.bondPrep) bp *= 1 - F.prepYield * (I - 0.7) / 0.3;
      c += nobreak[b - 1] ? 1e9 : bp;
      if (I) c += Math.pow((1 - rect) * 100, 2) * F.narrowCost;
      // above 70% the rectangle must be whole: a line that cannot reach the edge is a hole
      if (I > 0.7 && pct > 0.05) c += pct * F.missCost * (I - 0.7) / 0.3;
    }
    var moved = (Le - L) / W * 100;
    c += moved < 0 ? -moved * F.tightenCost : moved * F.loosenCost;
    return c;
  }

  // DP over states (a,b): the line most recently set is words a..b-1
  // best[b][a] = { cost, prev: a' (start of the line before), L }
  var best = [];
  for (i = 0; i <= n; i++) best.push({});
  // first lines
  var lim = nextHard[0];
  for (b = 1; b <= n; b++) {
    if (b - 1 > lim) break;
    var c0 = lineCost(0, b);
    if (c0 === null) { if (b > 1) break; else continue; }
    var L0 = landed(0, b, b === n || hard[b - 1]);
    best[b][0] = { cost: c0, prev: -1, L: L0, m: (L0 - len(0, b)) / measure * 100 };
  }
  var b, a, key;
  for (b = 1; b < n; b++) {
    for (key in best[b]) {
      a = +key;
      var st = best[b][a];
      var lim2 = nextHard[b];
      for (k = b + 1; k <= n; k++) {
        if (k - 1 > lim2) break;
        var lc = lineCost(b, k);
        if (lc === null) { if (k > b + 1) break; else continue; }
        var Lk = landed(b, k, k === n || hard[k - 1]), total = st.cost + lc;
        // staircase / wedge: three non-final lines stepping the same direction
        var isLastK = (k === n) || hard[k - 1];
        if (st.prev >= 0 && !isLastK && !hard[b - 1]) {
          var Lp = best[a][st.prev].L, W = measure;
          var d1 = (st.L - Lp) / W, d2 = (Lk - st.L) / W;
          if ((d1 > o.stairStep && d2 > o.stairStep) || (d1 < -o.stairStep && d2 < -o.stairStep)) total += o.stairPenalty;
        }
        if (hy[b - 1] && hy[k - 1] && k < n) total += o.hyphenLadder;
        var mk = (Lk - len(b, k)) / measure * 100;
        if (o.spacingContrast && !isLastK && st.m * mk < 0) total += Math.abs(mk - st.m) * o.spacingContrast;
        var cur = best[k][b];
        if (!cur || total < cur.cost) best[k][b] = { cost: total, prev: a, L: Lk, m: mk };
      }
    }
  }
  // pick the best final state
  var bestA = -1, bestC = Infinity;
  for (key in best[n]) { if (best[n][key].cost < bestC) { bestC = best[n][key].cost; bestA = +key; } }
  if (bestA < 0) return null;
  var lines = [], end = n, start = bestA;
  while (start >= 0) {
    lines.unshift([start, end]);
    var p = best[end][start].prev;
    end = start; start = p;
  }
  var breaks = [];
  for (i = 0; i < lines.length - 1; i++) {
    var e = lines[i][1] - 1;
    if (!hard[e]) breaks.push(e);
  }
  // per-line spacing that realises each landed length: word spacing first, then tracking
  var fit = [];
  for (i = 0; i < lines.length; i++) {
    var la = lines[i][0], lb = lines[i][1], isL = (lb === n) || hard[lb - 1];
    var Ln = len(la, lb), Le2 = landed(la, lb, isL), d = Le2 - Ln, ws = 0, ls = 0;
    if (I && Math.abs(d) > 0.01) {
      // split the change between word gaps and letters in proportion to what each can give
      var gaps = gapsIn(la, lb), sp2 = ps[lb - 1] - ps[la], ch2 = pc[lb] - pc[la] + gaps, C2 = RAG.caps(I);
      var wCap = adj.words !== false && gaps > 0 ? sp2 * (d > 0 ? C2.wMax : -C2.wMin) : 0;
      var lCap = adj.letters !== false && ch2 > 0 ? ch2 * (adj.em || 0) * (d > 0 ? C2.tMax : -C2.tMin) : 0;
      var share = (wCap + lCap) > 0 ? wCap / (wCap + lCap) : 0;
      var dw = d * share;
      ws = gaps > 0 ? dw / gaps : 0;
      ls = ch2 > 0 && lCap > 0 ? (d - dw) / ch2 : 0;
    }
    fit.push({ L: Ln, Leff: Ln + ws * gapsIn(la, lb) + ls * (pc[lb] - pc[la] + gapsIn(la, lb)), ws: ws, ls: ls, hy: lb < n && !!hy[lb - 1] });
  }
  return { breaks: breaks, lines: lines, cost: bestC, fit: fit };
};

// try rectangle widths from minRect to target and keep the cheapest paragraph
RAG.solveFit = function (words, widths, spaces, hard, nobreak, measure, firstIndent, adj) {
  if (!adj || !(adj.intensity > 0)) return RAG.solve(words, widths, spaces, hard, nobreak, measure, firstIndent, adj);
  var best = null, F = RAG.fit;
  for (var t = F.target; t >= F.minRect - 1e-9; t -= 0.01) {
    var a2 = {}; for (var k in adj) a2[k] = adj[k];
    a2.target = t;
    var r = RAG.solve(words, widths, spaces, hard, nobreak, measure, firstIndent, a2);
    if (r && (!best || r.cost < best.cost)) { best = r; best.rect = t; }
  }
  return best;
};

// ---- levels of refinement ---------------------------------------------------
// Shared by the InDesign script, the browser (good rag) and the agent skill.
// Starting points, not rules. Each one changes the optimisation itself:
//   track:  how far tracking may move from the text's own, +- (InDesign units, 1/1000 em)
//   words:  word space budget when word spacing is allowed (fraction of a normal space)
//   band:   % short of the edge a line may sit at no cost (how much natural rag is kept)
//   shortScale: how hard a short line is punished; intensity: > 0.7 asks for a whole rectangle
//   loosen: share of the allowance a short line may open up by (designers mostly tighten to pull a word up)
//   loosenCost: what opening a line up costs; contrast: cost of neighbouring lines swinging tight / loose
// Least intervention: lines inside the band keep their natural spacing, tightening is cheap
// and loosening is dear (RAG.fit.tightenCost / loosenCost), and nothing goes past the allowance.
RAG.levels = {
  natural:    { track: 5,  words: [-0.03, 0.02], band: 6, shortScale: 0.15, intensity: 0.5, loosen: 0,   loosenCost: 12, contrast: 0 },
  refined:    { track: 10, words: [-0.06, 0.04], band: 3, shortScale: 0.4,  intensity: 0.7, loosen: 0.3, loosenCost: 40, contrast: 150 },
  meticulous: { track: 20, words: [-0.1, 0.06],  band: 1, shortScale: 0.6,  intensity: 1,   loosen: 0.6, loosenCost: 12, contrast: 150 }
};
// set the core up for a level. o: { track: +-units, wordSpacing: true/false }.
// returns the adj fields for RAG.solve / solveFit plus restore(), which puts the core back.
RAG.useLevel = function (name, o) {
  var L = RAG.levels[name] || RAG.levels.refined, k, saved = {};
  o = o || {};
  var track = o.track !== undefined && o.track !== null ? Math.max(0, +o.track) : L.track;
  var words = o.wordSpacing !== false;
  var space = o.space !== undefined && o.space !== null ? Math.max(0, +o.space) / 100 : -L.words[0];
  if (!(space > 0)) words = false;
  for (k in RAG.opts) saved[k] = RAG.opts[k];
  var savedCaps = RAG.capsOverride, savedLoosen = RAG.fit.loosenCost;
  RAG.fit.loosenCost = L.loosenCost;
  RAG.opts.spacingContrast = L.contrast;
  RAG.opts.ragBand = L.band;
  RAG.opts.lastMin = 0.3;           // a final line under 30% of the measure reads as a runt
  RAG.opts.runtPenalty = 5000;
  RAG.opts.shortScale = L.shortScale;
  RAG.opts.trackAbs = [-track, Math.round(track * L.loosen)];
  RAG.opts.trackSlack = 0;
  RAG.capsOverride = { wMin: words ? -space : 0, wMax: words ? space * (L.words[1] / -L.words[0]) * L.loosen : 0, tMin: -track / 1000, tMax: track / 1000 * L.loosen };
  return {
    level: L, track: track,
    intensity: (track > 0 || words) ? L.intensity : 0,
    words: words, letters: track > 0,
    restore: function () { for (var k2 in saved) RAG.opts[k2] = saved[k2]; RAG.capsOverride = savedCaps; RAG.fit.loosenCost = savedLoosen; }
  };
};

const AutoRag = {
  _letters: (text) => Array.from(text.replace(/[\p{M}\p{Cf}￼]/gu, '')).length,
  _measure: (words, font) => font.measure(words),
};
var GoodRagEngine = (function () {
  var AR = AutoRag;
  var DEFAULTS = { level: 'meticulous', track: 20, softBreaks: true, wordSpacing: true, hyph: false, hand: [] };
  var LEVELS = ['natural', 'meticulous'];

  // "your | typeface" may break when the rag needs it, like "of | the": held at every level,
  // but yielding at meticulous. Browser only; the InDesign script keeps the stricter core list.
  var POSS = ['my', 'your', 'his', 'her', 'its', 'our', 'their'];
  RAG.strongAfter = ' ' + RAG.strongAfter.trim().split(/\s+/).filter(function (w) { return POSS.indexOf(w) < 0; }).join(' ') + ' ';
  RAG.prepAfter += POSS.join(' ') + ' ';

  // Two levels on screen. The allowance is the same both ways. natural: calm, half the range. meticulous: a near
  // perfect edge, using the whole allowance. (The InDesign script keeps the core's own levels.)
  var CORE = RAG.levels.meticulous, lv = function (o) { var x = {}, k; for (k in CORE) x[k] = CORE[k]; for (k in o) x[k] = o[k]; return x; };
  RAG.levels = {
    natural:    lv({ track: 10, words: [-0.1, 0.1], band: 2, loosen: 1, contrast: 600 }),
    meticulous: lv({ track: 20, words: [-0.2, 0.2], band: 0, loosen: 1 })
  };
  // what each costs the eye, in (% of the measure)^2: spacing at its limit, spacing that jumps from one
  // line to the next, and ending a line on a word that belongs to the next one
  var EYE = {
    natural:    { dent: 3, space: 80, jump: 60, strong: 25,  prep: 14, medium: 4, name: 10 },
    meticulous: { dent: 8, space: 24, jump: 110, strong: 25,  prep: 5,  medium: 1, name: 4 }
  };

  function levelTrack(l) { return (RAG.levels[l] || RAG.levels.natural).track; }
  function levelSpace(l) { return Math.round(-(RAG.levels[l] || RAG.levels.natural).words[0] * 100); }
  function defaultsFor(level) { var d = {}; for (var k in DEFAULTS) d[k] = DEFAULTS[k]; d.level = level; d.track = levelTrack(level); d.space = levelSpace(level); d.hand = []; d.breaks = []; return d; }

  // fills in defaults and reads the older settings shape ({tight, track, words, hyph:'off'})
  function norm(S) {
    S = S || {};
    var level = S.level === 'refined' ? 'natural' : S.level;   // the old name
    if (!RAG.levels[level]) level = S.tight !== undefined ? (S.tight >= 90 ? 'meticulous' : 'natural') : DEFAULTS.level;
    var o = defaultsFor(level);
    if (S.track !== undefined && S.track !== null) o.track = Math.max(0, Math.min(20, +S.track));
    if (S.space !== undefined && S.space !== null) o.space = Math.max(0, Math.min(20, +S.space));
    if (S.breaks && S.breaks.length) o.breaks = S.breaks.filter(function (x) { return x > 0; }).map(Math.round).sort(function (a, b) { return a - b; }).filter(function (x, i, a) { return !i || a[i - 1] !== x; });
    if (S.width > 0) { o.width = Math.round(+S.width); if (S.past) o.past = true; }   // past: it was dragged beyond its column on purpose
    if (o.breaks.length && S.at > 0) o.at = Math.round(+S.at);                         // the width its line breaks were placed at
    if (S.softBreaks !== undefined) o.softBreaks = !!S.softBreaks;
    if (S.wordSpacing !== undefined) o.wordSpacing = !!S.wordSpacing;
    else if (typeof S.words === 'number') o.wordSpacing = S.words > 0;
    if (S.hyph !== undefined) o.hyph = S.hyph === true || S.hyph === 'rare' || S.hyph === 'often';
    if (S.hand && S.hand.length) o.hand = S.hand.filter(function (x) { return x && x.length >= 3 && x[1] > x[0] && x[2]; }).map(function (x) { return x[3] === 'w' ? [x[0], x[1], x[2], 'w'] : [x[0], x[1], x[2]]; });
    return o;
  }

  /* ---- languages ----
     Chinese, Japanese, Thai, Lao, Khmer and Burmese run without spaces, so a line may end between two characters.
     Chinese and Japanese: anywhere but before closing marks and small kana or after opening marks, and rather between
     words than inside one. The others: only between words, which the browser's own dictionary finds (Intl.Segmenter). */
  var CJ = /[\u2e80-\u2fdf\u3000-\u30ff\u3100-\u312f\u31a0-\u31ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\ufe30-\ufe4f\uff00-\uffef\u{20000}-\u{3ffff}]/u;
  var SEA = /[\u0e00-\u0eff\u1000-\u109f\u1780-\u17ff]/;
  // Tibetan ends a line after the dot between syllables, older Ethiopic after its word mark
  var DOTTED = /[\u0f0b\u0f0d\u0f0e\u1361-\u1368](?=[\u0f40-\u0fbc\u1200-\u135a])/g;
  var NOSTART = /[\p{M}\p{Cf}\p{Pe}\p{Pf}!%,.:;?\u00b7\u2010-\u2014\u2025\u2026\u2030\u2103\u3001\u3002\u3005\u301c\u303b\u3041\u3043\u3045\u3047\u3049\u3063\u3083\u3085\u3087\u308e\u3095\u3096\u309b-\u309e\u30a1\u30a3\u30a5\u30a7\u30a9\u30c3\u30e3\u30e5\u30e7\u30ee\u30f5\u30f6\u30fb-\u30fe\u31f0-\u31ff\uff01\uff05\uff0c\uff0e\uff1a\uff1b\uff1f\uff5e\uff61\uff64\uff65\u0e2f\u0e46\u0eaf\u0ec6\u104a\u104b\u17d4-\u17d6]/u;
  // small Chinese words the dictionary cuts loose: "not", "very", "each" lean on the next word; particles belong to the one before
  var LEANS = /[\u4e0d\u6ca1\u6c92\u5f88\u6700\u66f4\u6bcf\u7b2c\u8fd9\u9019\u90a3]/, TRAILS = /[\u7684\u4e86\u5730\u5f97\u7740\u8457\u5417\u55ce\u5462\u5427\u4eec\u5011]/;
  // Japanese: a loanword in katakana is one word, and so are the polite endings (masu, masen, desu, deshita)
  var KANA = /[\u30a1-\u30fa\u30fc]{2}|\u307e[\u3059\u305b\u3057]|\u3067[\u3059\u3057]|\u305b\u3093|\u3057\u305f/;
  var NOEND = /[\p{Ps}\p{Pi}$#\u00a3\u00a5\uff04\uffe5\uffe1]/u;
  // a word is what sits between places a line may end: a no-break space holds its two words together
  var WORD = /[^ \t\n\r\f\v\u1680\u2000-\u2006\u2008-\u200a\u205f]+/g;
  // tracking pulls joined letters apart
  var JOINED = /[\u0980-\u09ff\u{1e900}-\u{1e95f}\u0600-\u06ff\u0700-\u074f\u0750-\u077f\u07c0-\u07ff\u08a0-\u08ff\u0900-\u09ff\u0a00-\u0a7f\u1800-\u18af\ufb50-\ufdff\ufe70-\ufefc]/u;
  // a note's marker stays with the word it follows: superscript figures, and circled or bracketed ones after a character
  var NOTE = /[\u00b2\u00b3\u00b9\u2070-\u209c]/, RING = /[\u2460-\u249b\u24ea-\u24ff\u2776-\u2793\u3220-\u3229\u3280-\u3289]/;
  var segs = {};
  function wordEnds(w, lang) {
    if (typeof Intl === 'undefined' || !Intl.Segmenter) return null;
    var k = lang || (SEA.test(w) ? 'th' : /[\u3040-\u30ff]/.test(w) ? 'ja' : 'zh'), at = {};
    if (!segs[k]) { try { segs[k] = new Intl.Segmenter(k, { granularity: 'word' }); } catch (e) { segs[k] = new Intl.Segmenter(undefined, { granularity: 'word' }); } }
    for (var x of segs[k].segment(w)) at[x.index] = true;
    return at;
  }
  // where a run without spaces may break: [offset, 1 between words | 1.5 inside a word | 2 between a number and what it counts | 3, 4 after the hyphen of a compound]
  function joints(w, lang) {
    var out = [], m, at = /\p{L}[-\u2010](?=\p{L})/gu;
    // "one-click" may break after its own hyphen, as it does in any browser. 4: a stub of one or two letters ("in-person")
    while ((m = at.exec(w))) {
      var cut = m.index + m[0].length, near = Math.min(w.slice(out.length ? out[out.length - 1][0] : 0, cut).replace(/\P{L}/gu, '').length, /^\p{L}*/u.exec(w.slice(cut))[0].length);
      out.push([cut, near < 3 ? 4 : 3]);
    }
    if (out.length) return out;
    while ((m = DOTTED.exec(w))) out.push([m.index + 1, 1]);
    if (out.length) return out;
    if (!CJ.test(w) && !SEA.test(w)) return out;
    var ends = wordEnds(w, lang), ch = Array.from(w), off = 0;
    for (var i = 1; i < ch.length; i++) {
      var p = ch[i - 1], q = ch[i]; off += p.length;
      if (NOSTART.test(q) || NOEND.test(p) || NOTE.test(q) || (RING.test(q) && /\p{L}/u.test(p)) || /[\u200d\u2060\u00a0\u202f\ufeff]/.test(p + q)) continue;
      if (CJ.test(p) || CJ.test(q)) out.push([off, /\d/.test(p) ? 2 : (ends && !ends[off]) || LEANS.test(p) || TRAILS.test(q) || KANA.test(p + q) ? 1.5 : 1]);       // a number stays with what it counts
      else if ((SEA.test(p) || SEA.test(q)) && ends && ends[off]) out.push([off, 1]);
    }
    return out;
  }
  /* Mostly Chinese or Japanese: square characters fill a line by themselves, so the edge should be as even as it can be.
     A few words of English among them do not change that; a few Chinese words in an English paragraph do not start it. */
  function square(text) {
    var cj = 0, other = 0;
    for (var c of text) if (/[\p{L}\p{N}]/u.test(c)) { if (CJ.test(c)) cj++; else other++; }
    return cj * 2 > other;                                        // a square is about as wide as two letters
  }
  // how much text there is, in words: about two Chinese characters make one
  function wordCount(text) {
    return (text.match(WORD) || []).reduce(function (s, w) { return s + Math.max(1, (w.match(DOTTED) || []).length, CJ.test(w) || SEA.test(w) ? Math.round(AR._letters(w) / (SEA.test(w) ? 4 : 2)) : 1); }, 0);
  }
  function langOf(el) { var l = el && el.closest && el.closest('[lang]'); return l ? (l.getAttribute('lang') || '').toLowerCase().split('-')[0] : ''; }
  // words that belong to the next one, per language: [strong, preposition, medium], as RAG's own English lists
  var SMALL = {
    fr: ['le la les un une des du de ce cet cette ces mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs', '\u00e0 au aux en dans par pour sur avec sans sous chez vers entre', 'et ou mais ni que qui si je tu il elle on nous vous ils elles ne est sont'],
    es: ['el la los las un una unos unas mi mis tu tus su sus', 'de del a al en con por para sin sobre entre desde hasta', 'y e o u pero que si no se es son'],
    de: ['der die das den dem des ein eine einen einem einer eines mein meine dein deine sein seine ihr ihre unser unsere', 'in im an am auf aus bei beim mit nach von vom zu zum zur f\u00fcr \u00fcber unter vor um durch gegen ohne', 'und oder aber als wenn dass ist sind nicht ich du er sie es wir'],
    it: ['il lo la i gli le un uno una', 'di del della dei degli delle a al alla ai alle in nel nella da dal dalla con su sul sulla per tra fra', 'e o ma che se non si \u00e8 sono'],
    pt: ['o a os as um uma', 'de do da dos das em no na nos nas por para com sem', 'e ou mas que se n\u00e3o \u00e9 s\u00e3o'],
    nl: ['de het een mijn jouw haar ons onze', 'van in op aan bij met naar uit voor over onder door tot te', 'en of maar dat die niet is zijn'],
    af: ['die my jou sy haar ons', 'in op aan by met na van uit vir oor onder deur tot te', 'en of maar dat wat nie is'],
    ca: ['el la els les un una uns unes', 'de del dels a al als en amb per pel pels sense sobre entre fins', 'i o però que si no es és són'],
    gl: ['o a os as un unha uns unhas', 'de do da dos das en no na nos nas por para con sen', 'e ou pero que se non é son'],
    ro: ['un o niște al a ai ale', 'de la în din pe cu pentru prin spre fără sub peste între', 'și sau dar că nu se este sunt să'],
    sv: ['en ett den det de min mitt mina din ditt dina sin sitt sina vår vårt våra', 'i på av till från med för om vid hos mot utan över under efter mellan genom', 'och eller men att som är inte jag du han hon vi ni'],
    da: ['en et den det de min mit mine din dit dine sin sit sine vores', 'i på af til fra med for om ved hos mod uden over under efter mellem gennem', 'og eller men at som er ikke jeg du han hun vi'],
    no: ['en ei et den det de min mitt mine din ditt dine sin sitt sine vår vårt våre', 'i på av til fra med for om ved hos mot uten over under etter mellom gjennom', 'og eller men at som er ikke jeg du han hun vi'],
    // the Slavic one-letter words never end a line in good setting
    pl: ['i a o u w z', 'we ze na do od po za pod nad przed przez przy dla bez między', 'oraz ale lub albo że nie jest są jak czy'],
    cs: ['a i k o s u v z', 'ke ku ve ze na do od po za pod nad před při pro bez mezi přes', 'ale nebo že ne je jsou jak když'],
    sk: ['a i k o s u v z', 'ku so vo zo na do od po za pod nad pred pri pre bez medzi cez', 'ale alebo že nie je sú ako keď'],
    sl: ['a in s z k h v o u', 'na po za iz od do brez pod nad pri skozi med pred ob', 'ali da ne je so kot'],
    hr: ['a i u o s k', 'na po za iz od do bez pod nad pri kroz među pred sa ka uz', 'ali ili da ne je su kao'],
    sr: ['а и у о с к a i u o s k', 'на по за из од до без под над при кроз међу пред са ка уз na po za iz od do bez pod nad pri kroz među pred sa ka uz', 'али или да не је су као ali ili da ne je su kao'],
    ru: ['а в и к о с у я', 'во ко со на по за из от до для без под над при про об обо через между перед', 'но или что не ни как это'],
    uk: ['а в у і й о з я', 'на по за із зі від до для без під над при про через між перед', 'але або що не ні як це та'],
    be: ['а в у і й о з я', 'на па за із са ад да для без пад над пры пра праз між перад', 'але або што не ні як гэта'],
    bg: ['а в и с о у', 'във със на по за от до из без под над при през между пред към', 'но или че не как да ще е са'],
    mk: ['а и в о у', 'во со на по за од до без под над при низ меѓу пред кон', 'но или дека не како да ќе е се'],
    el: ['ο η το οι τα τον την τη του της των τους τις ένας μια μία ένα', 'σε στο στη στην στον στους στις στα από με για προς χωρίς κατά μετά', 'και ή αλλά που ότι να θα δεν μην είναι'],
    lt: ['', 'į iš su be prie nuo iki už po per ant', 'ir ar bet kad ne yra'],
    lv: ['', 'uz no ar bez pie līdz par pēc pa', 'un vai bet ka ne ir'],
    hu: ['a az egy', '', 'és vagy de hogy nem'],
    fi: ['', '', 'ja tai mutta että ei on'],
    et: ['', '', 'ja või aga et ei on'],
    tr: ['bir bu şu', '', 've veya ama'],
    id: ['para sebuah seorang', 'di ke dari pada untuk dengan oleh tanpa dalam', 'dan atau tetapi yang tidak adalah'],
    vi: ['các những một mỗi', 'của ở tại với cho từ trong trên dưới', 'và hoặc nhưng là không'],
    sw: ['', 'ya wa za la cha vya kwa katika', 'na au lakini'],
    he: ['', 'של על אל עם את בין לפני אחרי בלי', 'או אבל כי לא גם הוא היא'],
    ar: ['', 'في من إلى على عن مع بين بعد قبل تحت فوق', 'أو لا لم لن ما هو هي أن'],
    fa: ['', 'به از در با برای تا بر', 'و یا اما که این آن'],
    ur: ['', '', 'اور یا کہ'],
    hi: ['', '', 'और या कि लेकिन']
  };
  // words that belong to the one before them, so a line never starts with one: "in", "from", "of" follow their noun in Hindi and Urdu
  var AFTER = {
    hi: 'में से को का की के ने पर तक भी ही तो',
    ur: 'میں سے کو کا کی کے نے پر تک بھی ہی تو'
  };
  function follows(words, i, lang) {
    var l = AFTER[ALIAS[lang] || lang], w = words[i + 1];
    return !!l && !!w && !/[,;:.!?\u0964\u060c\u061b\u06d4]$/.test(words[i]) && (' ' + l + ' ').indexOf(' ' + w.replace(/[\p{P}]+$/u, '') + ' ') >= 0;
  }
  var ALIAS = { nb: 'no', nn: 'no', bs: 'hr', sh: 'sr', ms: 'id', iw: 'he', 'in': 'id' };
  function speak(lang) {
    var was = [RAG.strongAfter, RAG.prepAfter, RAG.mediumAfter];
    if (lang && !/^(en|zh|ja|ko|th|lo|km|my)$/.test(lang)) {                // these keep the English lists, for the English among them
      var l = SMALL[ALIAS[lang] || lang] || ['', '', '']; RAG.strongAfter = ' ' + l[0] + ' '; RAG.prepAfter = ' ' + l[1] + ' '; RAG.mediumAfter = ' ' + l[2] + ' ';
    }
    return function () { RAG.strongAfter = was[0]; RAG.prepAfter = was[1]; RAG.mediumAfter = was[2]; };
  }

  // text -> tokens. With hyphenation a word becomes several tokens joined by hy[i] = true.
  function tokens(text, S, lang) {
    var out = { pieces: [], whole: [], after: [], hy: [], gl: [] }, re = new RegExp(WORD.source, 'g'), m, minLen = 8, minSide = 3;
    var hyph = S.hyph && S.softBreaks;
    while ((m = re.exec(text))) {
      var w = m[0], cuts = [];
      if (hyph && w.length >= minLen && !RAG.isCap(w)) {
        var core = /^([^A-Za-z]*)([a-z]+)([^A-Za-z]*)$/.exec(w);
        if (core && core[2].length >= minLen) {
          var pts = GoodHyph.points(core[2], minSide);
          for (var i = 0; i < pts.length; i++) cuts.push(core[1].length + pts[i]);
        }
      }
      var glue = cuts.length ? [] : joints(w, lang);
      if (glue.length) cuts = glue.map(function (g) { return g[0]; });
      var prev = 0;
      for (var c = 0; c <= cuts.length; c++) {
        var end = c < cuts.length ? cuts[c] : w.length;
        out.pieces.push(w.slice(prev, end));
        out.whole.push(w);
        out.after.push(m.index + end);
        out.hy.push(c < cuts.length && !glue.length);
        out.gl.push(c < cuts.length && glue.length ? glue[c][1] : 0);
        prev = end;
      }
    }
    return out;
  }
  function join(tk, a, b) { var s = ''; for (var i = a; i < b; i++) s += tk.pieces[i] + (i < b - 1 && !tk.hy[i] && !tk.gl[i] ? ' ' : ''); return s; }

  // where the text wraps by itself: the longest line from a that fits untouched
  function geometry(widths, spaces, chars, measure, indent, adj) {
    var n = widths.length, pw = [0], ps = [0], pc = [0], safety = RAG.opts.safety;
    for (var i = 0; i < n; i++) { pw.push(pw[i] + widths[i]); ps.push(ps[i] + spaces[i]); pc.push(pc[i] + chars[i]); }
    function W(a) { return a === 0 ? measure - (indent || 0) : measure; }
    function len(a, b) { return pw[b] - pw[a] + (ps[b - 1] - ps[a]); }
    function shrink(a, b) {
      var C = RAG.capsOverride || { wMin: 0, tMin: 0 }, gaps = b - a - 1;
      return (adj.words ? (ps[b - 1] - ps[a]) * -C.wMin : 0) + (adj.letters ? (pc[b] - pc[a] + gaps) * adj.em * -C.tMin : 0);
    }
    function nat(a) { var b = a + 1; while (b < n && len(a, b + 1) <= W(a) - safety) b++; return b; }
    function pullable(a, b) { return b < n && len(a, b + 1) - shrink(a, b + 1) <= W(a) - safety; }
    return { n: n, nat: nat, pullable: pullable, len: len, W: W };
  }

  // soft breaks off: every line ends where the text wraps by itself, or one word later when
  // tightening inside the allowance pulls that word up. Try the combinations, keep the best.
  function solveWithoutBreaks(tk, widths, spaces, chars, measure, indent, adj, hard0) {
    var g = geometry(widths, spaces, chars, measure, indent, adj), paths = [], LIMIT = 256;
    (function walk(a, acc) {
      if (paths.length >= LIMIT) return;
      var b = g.nat(a);
      if (b >= g.n) { paths.push(acc); return; }
      walk(b, acc.concat(b - 1));
      if (adj.intensity && g.pullable(a, b)) {
        var b2 = b + 1;
        if (b2 >= g.n) paths.push(acc); else walk(b2, acc.concat(b2 - 1));
      }
    })(0, []);
    var best = null, a2 = {};
    for (var k in adj) a2[k] = adj[k];
    a2.target = 1;
    for (var p = 0; p < paths.length; p++) {
      var nb = [], hard = [], set = {};
      for (var q = 0; q < paths[p].length; q++) set[paths[p][q]] = true;
      for (var i = 0; i < g.n; i++) { var hh = !!(hard0 && hard0[i]); nb.push(!set[i] && !hh && i < g.n - 1); hard.push(hh); }
      var r = RAG.solve(tk.whole, widths, spaces, hard, nb, measure, indent, a2);
      if (r && r.cost < 1e9 && (!best || r.cost < best.cost)) best = r;
    }
    return best;
  }

  /* The evenest edge. Tries a few edges at or just inside the measure; for each, dynamic programming
     over pairs of lines finds the breaks whose lines land closest to that edge, weighing the spacing
     it takes, how much spacing changes between neighbours, and phrases that would be split.
     Never ragged either: a line more than two steps inside the edge pays DEEP, and two such lines in a row pay PAIR,
     because together they read as a bite out of the paragraph.
     Never loose beside tight: spacing that changes by more than EASY (10 of the 20) between neighbours pays SWING;
     FINE stopping places per step give the lines room to ease into each other.
     Never justified: each line may stop at the edge or a few small steps inside it, and two neighbours
     (the last line too) that would end closer than one step pay FLUSH, more than any phrase or dent worth keeping.
     Chinese and Japanese are the exception (tk.square): their characters are all one width, so a stepped edge looks like
     saw teeth. No FLUSH there: the lines may all end together.
     They break between any two characters, in headlines too: a whole word is not worth a notch in the edge.
     Only a number split from what it counts pays INWORD, and a word of theirs inside another language's paragraph.
     A compound broken after its own hyphen pays COMPOUND, twice that for a stub: worth it only to close a real hole.
     A Hindi or Urdu line starting with a word that belongs to the one before pays PARTED: almost never.
     only (optional): the line ends allowed, when the breaks are already decided.
     pick (optional): the edge to use, 0 to EDGES, when the whole column has agreed on one. */
  var STEP = 0.4, FLUSH = 150, REACH = 4, DEEP = 1200, PAIR = 400, SWING = 600, EASY = 0.5, FINE = 2, COMPOUND = 200, INWORD = 400, PARTED = 1500, EDGES = 16;                                    // the step is in ems: enough to see, too little to look ragged
  var asked = new Map();
  function even(tk, widths, spaces, hard, chars, measure, indent, adj, hyW, K, only, pick) {
    var key = JSON.stringify([tk.pieces, tk.whole, tk.hy, tk.gl, tk.lang, tk.square, widths, spaces, hard, chars, measure, indent, adj, hyW, K, only, RAG.capsOverride, RAG.opts, RAG.strongAfter, RAG.prepAfter, RAG.mediumAfter]);
    var found = asked.get(key);
    if (!found) { found = search(tk, widths, spaces, hard, chars, measure, indent, adj, hyW, K, only); if (asked.size > 120) asked.delete(asked.keys().next().value); }
    else asked.delete(key);
    asked.set(key, found);                                        // the latest asked is the last to go
    if (!found.best) return null;
    var best = found.ends[pick] || found.best, out = { breaks: [], lines: [], fit: [], cost: best.c, costs: found.costs.slice(), edge: best.e };
    for (var x = best; x && x.prev; x = x.prev) {
      out.lines.unshift([x.a, x.b]);
      out.fit.unshift({ L: x.q.L, Leff: x.q.Leff, ws: x.q.ws, ls: x.q.ls, hy: x.b < widths.length && !!tk.hy[x.b - 1] });
      if (x.b < widths.length && !hard[x.b - 1]) out.breaks.unshift(x.b - 1);
    }
    return out;
  }
  function search(tk, widths, spaces, hard, chars, measure, indent, adj, hyW, K, only) {
    var n = widths.length, C = RAG.capsOverride, pw = [0], ps = [0], pc = [0], pg = [0], i, bond = [];
    for (i = 0; i < n; i++) {
      pw.push(pw[i] + widths[i]); ps.push(ps[i] + spaces[i]); pc.push(pc[i] + chars[i]); pg.push(pg[i] + (tk.hy[i] || tk.gl[i] ? 0 : 1));
      var bp = i < n - 1 && !hard[i] && !tk.hy[i] && !tk.gl[i] ? RAG.breakPenalty(tk.whole, i) : 0, o = RAG.opts;
      if (i < n - 1 && !hard[i] && ENUM.test(tk.whole[i])) { bond.push(K.strong * 4); continue; }      // "1." stays with what it numbers
      if (tk.square && i < n - 1 && !hard[i] && !tk.gl[i] && /\d$/.test(tk.pieces[i]) && CJ.test(tk.pieces[i + 1].charAt(0))) { bond.push(PARTED * 4); continue; }      // "3.5 米": a number and its unit, with a space between
      if (i < n - 1 && !hard[i] && !tk.hy[i] && !tk.gl[i] && follows(tk.whole, i, tk.lang)) { bond.push(PARTED); continue; }
      bond.push(tk.hy[i] ? 12 : tk.gl[i] ? (tk.gl[i] > 2 ? COMPOUND * (tk.gl[i] - 2) : tk.gl[i] > 1 && (tk.gl[i] === 2 || !tk.square) ? INWORD : 0) : bp >= o.bondStrong ? K.strong : bp >= o.bondPrep ? K.prep : bp >= o.bondName ? K.name : bp > 0 ? K.medium : 0);
    }
    var room = measure - RAG.opts.safety, best = null, costs = [], ends = [];
    // a line that stops short: small misses hardly show, a dent past 4% does
    function gap(d) { var o = Math.max(0, d - 4); return d * d + K.dent * o * o; }
    function deep(x) { x = Math.max(0, x - 2 * STEP); return DEEP * x * x; }
    var step = STEP * adj.em;
    function single(a, b) { while (++a < b) if (!(tk.gl[a - 1] > 2)) return false; return true; }      // one word, or the parts of one compound
    // one line, words a..b-1, reaching for `edge`, or `k` steps inside it
    function line(a, b, edge, k) {
      var full = a === 0 ? edge - (indent || 0) : edge, W = full - k * step, gaps = pg[b - 1] - pg[a], last = b === n || hard[b - 1];
      var L = pw[b] - pw[a] + ps[b - 1] - ps[a] + (b < n && tk.hy[b - 1] ? hyW : 0), letters = pc[b] - pc[a] + gaps;
      var sp = gaps ? (ps[b - 1] - ps[a]) : 0, u = 0, reach;
      if (L > W) { reach = (adj.words ? sp * -C.wMin : 0) + (adj.letters ? letters * adj.em * -C.tMin : 0); u = reach > 0 ? -(L - W) / reach : -9; if (u < -1.0001) return b - a === 1 ? { over: 1, L: L, Leff: L, u: 0, gaps: gaps, last: last } : null; }
      else if (!last && L < W) { reach = (adj.words ? sp * C.wMax : 0) + (adj.letters ? letters * adj.em * C.tMax : 0); u = reach > 0 ? Math.min(1, (W - L) / reach) : 0; }
      var q = { L: L, u: u, gaps: gaps, last: last };
      q.ws = !gaps || !adj.words ? 0 : u * (u < 0 ? -C.wMin : C.wMax) * sp / gaps;
      q.ls = adj.letters ? u * (u < 0 ? -C.tMin : C.tMax) * adj.em : 0;
      q.Leff = L + gaps * q.ws + letters * q.ls;
      q.d = full - q.Leff;                                        // how far inside the edge it stops
      q.t = q.ls / adj.em * 50;                                   // tracking in twentieths of the +-20 scale
      q.cost = K.space * q.t * q.t + (last ? 0 : gap((full - q.Leff) / measure * 100) + deep(q.d / adj.em)) + (b < n ? bond[b - 1] : 0);
      if (b < n && last && a > 0 && !hard[a - 1] && single(a, b)) q.cost += 9000;    // a list item, or text before a set line break, has a last line too
      if (b === n && n > 3) q.cost += (single(a, b) ? 9000 : 0) + (L < 0.25 * measure ? 60 : 0);
      return q;
    }
    /* Chinese and Japanese fill their lines by themselves. The lines as they fall, unless something is really wrong with
       them: a line more than a character short of the longest (a long Latin word moved down), a number parted from its unit,
       a note parted from its word, or a last line of one character. Null then, and the search below sets the paragraph. */
    function asItFalls() {
      var node = { c: 0, t: null, prev: null }, lo = Infinity, hi = 0, a = 0, b, q, next;
      while (a < n) {
        for (b = a + 1, q = line(a, b, measure, 0); b < n && !hard[b - 1]; b++) { next = line(a, b + 1, measure, 0); if (!next || next.over || next.L > (a ? measure : measure - (indent || 0)) + 0.01) break; q = next; }
        if (!q || q.over || (b < n && !hard[b - 1] && bond[b - 1] >= INWORD)) return null;
        q.u = q.ws = q.ls = q.t = 0; q.Leff = q.L; q.d = (a ? measure : measure - (indent || 0)) - q.L;
        if (!q.last) { lo = Math.min(lo, q.L + (a ? 0 : indent || 0)); hi = Math.max(hi, q.L + (a ? 0 : indent || 0)); }
        else if (a > 0 && (tk.pieces.slice(a, b).join('').match(/[\p{L}\p{N}]/gu) || []).length < 2) return null;
        node = { c: 0, t: 0, prev: node, a: a, b: b, q: q }; a = b;
      }
      return hi - lo > adj.em * 1.1 ? null : node;
    }
    var falls = tk.square && !only ? asItFalls() : null;
    if (falls) {
      for (var g = 0; g <= EDGES; g++) { ends[g] = Object.assign({}, falls, { e: g }); costs[g] = g * g * 1.5; }      // its column may agree on any edge: its lines stay
      return { best: ends[0], ends: ends, costs: costs };
    }
    for (var e = 0; e <= EDGES; e++) {
      var edge = room - measure * e * 0.01, at = [], done = null;
      for (i = 0; i <= n; i++) at.push([]);
      at[0].push({ c: 0, t: null, prev: null });
      for (var a = 0; a < n; a++) {
        if (!at[a].length) continue;
        for (var b = a + 1; b <= n; b++) {
          if (only && b < n && !only[b - 1]) continue;
          // far too short, and the next word fits as well: never the line to pick (keeps long Chinese text quick)
          if (!only && b < n && !hard[b - 1] && !hard[b] && b + 1 < n && pw[b + 1] - pw[a] + ps[b] - ps[a] < edge * 0.5) continue;
          var q0 = line(a, b, edge, 0);
          if (!q0) break;
          for (var k = 0, was = null; k < 4 * FINE; k++) {
            var q = k ? line(a, b, edge, k / FINE) : q0;
            if (!q || (k && (q.over || q.last))) break;
            if (was !== null && Math.abs(q.d - was) < 0.5) continue;   // it cannot reach that far: the same line again
            was = q.d;
            if (q.over) q.cost = 400, q.t = 0, q.ws = 0, q.ls = 0, q.d = 0;
            var top = null;
            for (i = 0; i < at[a].length; i++) {
              var s = at[a][i], c = s.c + q.cost; if (top && c >= top.c) continue;      // the rest only adds to it
              if (s.t !== null && !q.last) { var dt = Math.abs(s.t - q.t), sw = dt > EASY ? dt - EASY : 0; c += K.jump * (dt * dt) + SWING * (sw * sw); if (top && c >= top.c) continue; }
              if (s.q) {
                var near = Math.abs(s.q.d - q.d);
                var both = Math.min(s.q.d, q.last ? 0 : q.d) / adj.em - 0.8; if (both > 0 && !s.q.last) c += PAIR * Math.min(1, both * 2.5);
                if (!tk.square && near < step - 0.5) c += FLUSH * (1 - near / step * 0.5);
                if (!tk.square && s.prev.q && Math.abs(s.prev.q.d - q.d) < step / 2) c += 8;   // in, out, in, out is a pattern too
              }
              if (!top || c < top.c) top = { c: c, t: q.t, prev: s, a: a, b: b, q: q };
            }
            at[b].push(top);
          }
          if (hard[b - 1]) break;
        }
      }
      for (i = 0; i < at[n].length; i++) if (!done || at[n][i].c < done.c) done = at[n][i];
      if (done) done.e = e;
      costs.push(Infinity);
      if (!done) continue;
      done.c += e * e * (tk.square ? 6 : 1.5); if (!best || done.c < best.c) best = done;   // a narrower column costs a little, and more where squares would fill it anyway
      ends[e] = done;
      // for the column: how far inside the edge its longest line stops, so the paragraph would look narrower than its neighbours
      var near = Infinity; for (var y = done; y && y.prev; y = y.prev) if (!y.q.last) near = Math.min(near, Math.max(0, y.q.d));
      near = near === Infinity ? 0 : near / measure * 100; costs[e] = done.c + REACH * near * near;
    }
    return { best: best, ends: ends, costs: costs };
  }

  // how uneven a set paragraph looks: short lines, tracking that jumps line to line, lines ending on
  // a word that belongs to the next one ("a | party"), a stub of a last line
  function rough(r, words, w, em) {
    var fit = r.fit, n = fit.length - 1, hi = 0, lo = Infinity, sq = 0, jump = 0, bad = 0, i;
    if (n < 1) return 0;
    for (i = 0; i < n; i++) { hi = Math.max(hi, fit[i].Leff); lo = Math.min(lo, fit[i].Leff); }
    for (i = 0; i < n; i++) {
      sq += Math.pow((hi - fit[i].Leff) / w * 100, 2);
      if (i) jump = Math.max(jump, Math.abs(fit[i].ls - fit[i - 1].ls) / em * 1000);
      var bp = RAG.breakPenalty(words, r.lines[i][1] - 1);
      bad += bp >= RAG.opts.bondStrong ? 6 : bp >= RAG.opts.bondPrep ? 1.5 : 0;
    }
    var last = r.lines[n];
    return (hi - lo) / w * 100 + Math.sqrt(sq / n) + jump * 0.12 + bad + (fit[n].L / w < 0.25 ? 10 : 0) + (last[1] - last[0] < 2 ? 20 : 0);
  }

  // measure + solve, no DOM changes
  function plan(el, S, f, text, shrinkBy) {
    S = norm(S);
    var lang = langOf(el);
    if (lang && lang !== 'en') S.hyph = false;                    // the hyphenation patterns are English
    if (JOINED.test(text) || square(text)) S.track = 0;          // square characters keep their grid: no spacing between them
    var tk = tokens(text, S, lang), n = tk.pieces.length; tk.lang = lang; tk.square = square(text);
    if (n < 2) return null;
    var me = AR._measure(tk.pieces, f), hyW = AR._measure(['-'], f).widths[0];
    if (f.icons && f.icons.length) {                              // an icon belongs to the word it touches
      me.widths = me.widths.slice();
      f.icons.forEach(function (c) { for (var t = 0; t < n; t++) if (c.at <= tk.after[t] || t === n - 1) { me.widths[t] += c.w; break; } });
    }
    if (f.runs && (f.runs.fonts.length || f.runs.pads.length)) {
      me.widths = me.widths.slice();
      f.runs.fonts.forEach(function (x) {
        x.f.k = x.f.k || f.k;
        for (var t = 0; t < n; t++) {
          var a = Math.max(x.a, tk.after[t] - tk.pieces[t].length), b = Math.min(x.b, tk.after[t]); if (b <= a) continue;
          var part = [text.slice(a, b)]; me.widths[t] += AR._measure(part, x.f).widths[0] - AR._measure(part, f).widths[0];
        }
      });
      f.runs.pads.forEach(function (c) { for (var t = 0; t < n; t++) if (c.at <= tk.after[t] || t === n - 1) { me.widths[t] += c.w; break; } });
    }
    // hand tracking widens or narrows the words it covers: the breaks must know
    if (S.hand.length) {
      var emH = parseFloat(f.size), spH = spaceWidth(f);
      me.widths = me.widths.slice();
      for (var t = 0; t < n; t++) {
        var a0 = tk.after[t] - tk.pieces[t].length, b0 = tk.after[t];
        for (var q = 0; q < S.hand.length; q++) {
          var hq = S.hand[q];
          if (hq[3] === 'w') { if (b0 >= hq[0] && b0 < hq[1] && t < n - 1) me.widths[t] += hq[2] / 100 * spH; continue; }
          var ov = Math.min(b0, hq[1]) - Math.max(a0, hq[0]);
          if (ov > 0) me.widths[t] += ov * hq[2] / 1000 * emH;
        }
      }
    }
    var hush = speak(lang), lv = RAG.useLevel(S.level, { track: S.track, wordSpacing: S.wordSpacing, space: S.space });
    try {
      var spaces = [], hard = [], nb = [], chars = [];
      for (var i = 0; i < n; i++) {
        spaces.push(i < n - 1 && !tk.hy[i] && !tk.gl[i] ? me.space : 0);
        hard.push(false); nb.push(false); chars.push(AR._letters(tk.pieces[i]));
      }
      /* forced line breaks: S.breaks holds the text offset where a word must start a new line */
      var hardIdx = [];
      for (var t2 = 1; t2 < n; t2++) {
        var st = tk.after[t2] - tk.pieces[t2].length;
        if (!tk.hy[t2 - 1] && (S.breaks.indexOf(st) >= 0 || (f.ends && f.ends.some(function (e) { return e > tk.after[t2 - 1] && e <= st; })))) { hard[t2 - 1] = true; hardIdx.push(t2 - 1); }
      }
      var adj = { intensity: lv.intensity, em: parseFloat(f.size), chars: chars, words: lv.words, letters: lv.letters, hy: tk.hy, hyW: hyW };
      var measure = f.width - (shrinkBy || 0);
      var r = S.softBreaks ? even(tk, me.widths, spaces, hard, chars, measure, f.indent, adj, hyW, EYE[S.level], null, f.pick) ||
                             RAG.solveFit(tk.whole, me.widths, spaces, hard, nb, measure, f.indent, adj)
                           : solveWithoutBreaks(tk, me.widths, spaces, chars, measure, f.indent, adj, hard);
      if (r && !S.softBreaks) {                                    // same breaks, but never flush
        var only = {}; r.lines.forEach(function (l) { only[l[1] - 1] = true; });
        r = even(tk, me.widths, spaces, hard, chars, measure, f.indent, adj, hyW, EYE[S.level], only, f.pick) || r;
      }
      if (!r) return null;
      // what each line did, relative to where the text would wrap by itself from the same start
      var g = geometry(me.widths, spaces, chars, measure, f.indent, adj), notes = [];
      for (var L = 0; L < r.lines.length; L++) {
        var a = r.lines[L][0], b = r.lines[L][1], nat = g.nat(a), note = { kind: 'natural', words: [] };
        if (L < r.lines.length - 1) {
          if (b > nat) note = { kind: 'pulled', words: tk.whole.slice(nat, b) };
          else if (b < nat) note = { kind: 'pushed', words: tk.pieces.slice(b, nat) };
        }
        if (r.fit[L] && r.fit[L].hy) note.hyphen = true;
        notes.push(note);
      }
      return { hardIdx: hardIdx, tk: tk, r: r, width: f.width, S: S, notes: notes, space: me.space, em: parseFloat(f.size) };
    } finally { lv.restore(); hush(); }
  }

  var ENUM = /^(?:[(\uff08]?(?:\d{1,3}|[a-zA-Z])[.)\uff09]|[\u2022\u25cf\u25aa\u25e6\u00b7*-])$/;
  return { plan: plan };
})();
export const { plan } = GoodRagEngine;
