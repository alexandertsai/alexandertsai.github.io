// The knowledge garden: concepts drawn as wireframe plants. Mounted into the Learning page;
// mountGarden returns a function that stops it and removes every listener it added.
import { createGarden, CONNECTORS, drawConnector, connectorTiming } from "./garden-engine.js";

// The starting tree: an empty root. Tree = "contains"; links = cross-references.
function buildTree() {
  const nodes = [{ id: "root", title: "Everything I know", parent: null, note: "" }];
  const hues = { root: [226, 232, 255] };
  const byId = Object.assign(Object.create(null), Object.fromEntries(nodes.map((n) => [n.id, { ...n, children: [], links: [] }])));
  for (const n of Object.values(byId)) if (n.parent) byId[n.parent].children.push(n);
  for (const n of Object.values(byId)) {
    let d = 0, p = n;
    while (p.parent) { d++; if (p.parent === "root") n.domain = p.id; p = byId[p.parent]; }
    if (n.id === "root") n.domain = "root";
    if (n.parent === "root") n.domain = n.id;
    n.depth = d;
    n.rgb = hues[n.domain];
  }
  return { byId, root: byId.root, list: Object.values(byId) };
}

export function mountGarden(host, file, { editable = false, saveUrl = "", saveSnapshot = null, camera = null, labelStyle = "outline" } = {}) {
  const controller = new AbortController(), { signal } = controller;
  const on = (target, type, fn, opts) => target.addEventListener(type, fn, { ...opts, signal });
  const timers = new Set();
  const setTimeout = (fn, ms) => {
    const id = window.setTimeout(() => { timers.delete(id); if (!signal.aborted) fn(); }, ms);
    timers.add(id);
    return id;
  };
  const FONT = getComputedStyle(host).getPropertyValue("--font-plex-mono").trim() || "monospace";
  let raf = 0;

  const KG = buildTree();
  const { byId, root, list } = KG;
  const { forget, L, FLOOR, figure, anchors, scene, isGarden, createView, projector, hash, speciesOf } = createGarden(KG);
  const cv = document.getElementById("plate"), ctx = cv.getContext("2d");
  const wctx = ctx;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Landmarks move: their points are recomputed once per frame from the plant's motion.
  const motionOut = [0, 0, 0, 1, 0];
  function live(P, now) {
    if (!P.motion || reduce) return P;
    if (P.liveAt === now) return P.live;
    const t = now / 1000, V = P.live || (P.live = Object.assign(new Float32Array(P.length), { k: P.k, h: P.h, top: P.top, w: P.w, anchors: P.anchors }));
    for (let k = 0; k < P.k; k++) {
      const group = P.groups ? P.groups[k] : undefined;
      for (let i = 0; i < L; i++) {
        const j = (k * L + i) * 3;
        P.motion(P[j], P[j + 1], P[j + 2], t, motionOut, undefined, group, k * L + i);
        V[j] = motionOut[0]; V[j + 1] = motionOut[1]; V[j + 2] = motionOut[2];
      }
    }
    if (P.dots) {
      const src = P.dots, dots = V.dots || (V.dots = new Float32Array(src.length)), glow = V.glow || (V.glow = new Float32Array(src.length / 5));
      for (let i = 0; i < src.length; i += 5) {
        motionOut[3] = 1; motionOut[4] = 0;
        P.motion(src[i], src[i + 1], src[i + 2], t, motionOut, src[i + 4], undefined, i / 5);
        dots[i] = motionOut[0]; dots[i + 1] = motionOut[1]; dots[i + 2] = motionOut[2];
        dots[i + 3] = src[i + 3] * motionOut[3]; dots[i + 4] = src[i + 4]; glow[i / 5] = motionOut[4];
      }
    }
    P.liveAt = now;
    return V;
  }
  const darkMedia = matchMedia("(prefers-color-scheme: dark)");
  const forceDark = document.documentElement.dataset.theme === "dark";
  let dark = forceDark || darkMedia.matches;
  if (!forceDark) on(darkMedia, "change", (e) => { dark = e.matches; });
  const THEMES = {
    dark: {
      bg: "#000", bgFade0: "rgba(0,0,0,0)",
      floor: "220,220,250", floorK: 0.30, plotK: 0.9,
      wire: "222,222,252", wireBase: 0.64, wireDepth: 0.20, wireLit: 0.96,
      red: "#ff3b2e", redGlow: "rgba(255,70,50,0.8)", redBlur: 5, redLine: "rgba(255,59,46,0.55)",
      label: "rgba(222,222,234,0.95)", labelHot: "rgba(250,250,255,1)", labelHalo: "#000",
      wake: "222,222,252", wakeK: 0.32, fauna: "240,240,255", faunaK: 0.95,
      firefly: "255,244,190", fireflyK: 0.85,
    },
    light: {
      bg: "#f3f1e9", bgFade0: "rgba(243,241,233,0)",
      floor: "48,62,54", floorK: 0.23, plotK: 0.76,
      wire: "38,52,45", wireBase: 0.58, wireDepth: 0.18, wireLit: 0.96,
      red: "#b84326", redGlow: "rgba(184,67,38,0.22)", redBlur: 2, redLine: "rgba(184,67,38,0.5)",
      label: "rgba(36,44,41,0.92)", labelHot: "rgba(17,23,21,1)", labelHalo: "#f3f1e9",
      wake: "48,62,54", wakeK: 0.28, fauna: "32,42,37", faunaK: 0.88,
      firefly: "218,148,32", fireflyK: 0.55,
    },
  };
  const pal = () => (dark ? THEMES.dark : THEMES.light);
  let W, H, DPR, small, stacked;

  /* ---------------- edits ---------------- */
  // Concepts you add are kept as {id, title, note, parent} records and grafted onto the starting tree.
  // The page starts from the saved file; while editing locally, every change is posted back to it.
  const NS = "";
  const PARTS = ["added", "edits", "deleted", "links", "unlinked", "articles"];
  const memory = Object.fromEntries(PARTS.map((k) => [k, JSON.stringify(file?.[k] ?? (k === "edits" || k === "articles" ? {} : []))]));
  const localStorage = { getItem: (k) => memory[k] ?? null, setItem: (k, v) => { memory[k] = v; } };
  const store = {
    snapshot() {
      const out = { saved: Date.now() };
      for (const k of PARTS) out[k] = JSON.parse(memory[k]);
      return JSON.stringify(out);
    },
    set(k, v) {
      memory[k] = v;
      if (!editable) return;
      if (saveSnapshot) {
        if (!store.t) { store.t = true; queueMicrotask(store.flush); }
      } else {
        clearTimeout(store.t); store.t = setTimeout(store.flush, 400);
      }
    },
    flush() {
      if (!store.t) return;
      if (!saveSnapshot) clearTimeout(store.t);
      store.t = null;
      if (saveSnapshot) { saveSnapshot(store.snapshot()); return; }
      if (!saveUrl) return;
      fetch(saveUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: store.snapshot(), keepalive: true }).catch(() => {});
    },
  };
  on(window, "pagehide", () => store.flush());
  const ADDED = NS + "added";
  let added = [];
  try { added = JSON.parse(localStorage.getItem(ADDED) || "[]"); } catch {}
  function graft(rec) {
    const p = byId[rec.parent];
    if (!p || !/^[a-z0-9_-]+$/i.test(rec.id) || byId[rec.id]) return null;
    const n = { ...rec, children: [], links: [], domain: p.domain === "root" ? rec.id : p.domain, depth: p.depth + 1, rgb: p.rgb, cat: String(list.length).padStart(3, "0") };
    byId[n.id] = n; p.children.push(n); list.push(n);
    return n;
  }
  const KEY = NS + "edits";
  let edits = {};
  try { edits = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch {}
  for (const [id, e] of Object.entries(edits)) if (byId[id]) Object.assign(byId[id], e);
  const persist = () => { try { store.set(KEY, JSON.stringify(edits)); return true; } catch { return false; } };
  // Articles: links to read more, kept per concept as { id: [{ url, title }] }.
  const ARTICLES = NS + "articles";
  let articles = {};
  try { articles = JSON.parse(localStorage.getItem(ARTICLES) || "{}"); } catch {}
  KG.articleCount = (id) => (articles[id] || []).length;
  const saveArticles = () => { try { store.set(ARTICLES, JSON.stringify(articles)); } catch {} };

  function resize() {
    DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; small = W <= 640;
    const narrowTile = W <= 1024 && W <= H;
    host.classList.toggle("stacked-reader", narrowTile && !small);
    stacked = small || narrowTile;
    cv.width = W * DPR; cv.height = H * DPR;
  }

  const view = createView({ pitch: 0.56 });
  view.set(root);
  if (camera) view.yaw = camera.yaw;
  list.forEach((n, i) => (n.cat = String(i).padStart(3, "0")));
  added.forEach(graft);
  for (const rec of added) if (edits[rec.id]) Object.assign(byId[rec.id], edits[rec.id]);

  // Deleting a concept removes it and everything inside it, plus every connection to them.
  let myLinks = [], unlinked = [];
  const DELETED = NS + "deleted";
  let deleted = [];
  try { deleted = JSON.parse(localStorage.getItem(DELETED) || "[]"); } catch {}
  const subtree = (n) => [n, ...n.children.flatMap(subtree)];
  function prune(n) {
    const gone = new Set(subtree(n).map((m) => m.id));
    const p = byId[n.parent];
    p.children = p.children.filter((c) => c !== n);
    for (const id of gone) { delete byId[id]; delete edits[id]; delete articles[id]; }
    for (let i = list.length - 1; i >= 0; i--) if (gone.has(list[i].id)) list.splice(i, 1);
    for (const m of list) m.links = m.links.filter((l) => !gone.has(l.id));
    added = added.filter((r) => !gone.has(r.id));
    myLinks = myLinks.filter(([a, b]) => !gone.has(a) && !gone.has(b));
    return gone;
  }
  for (const id of deleted) if (byId[id] && byId[id] !== root) prune(byId[id]);

  // Connections you add are kept as [from, to, type]; sample connections you remove as "from|to|type".
  const LINKS = NS + "links", UNLINKED = NS + "unlinked";
  try { myLinks = JSON.parse(localStorage.getItem(LINKS) || "[]"); unlinked = JSON.parse(localStorage.getItem(UNLINKED) || "[]"); } catch {}
  const attach = (a, b, type) => {
    if (!byId[a] || !byId[b] || a === b || byId[a].links.some((l) => l.id === b)) return false;
    byId[a].links.push({ id: b, type, dir: "out" }); byId[b].links.push({ id: a, type, dir: "in" });
    return true;
  };
  const detach = (a, b, type) => {
    if (byId[a]) byId[a].links = byId[a].links.filter((l) => !(l.id === b && l.type === type && l.dir === "out"));
    if (byId[b]) byId[b].links = byId[b].links.filter((l) => !(l.id === a && l.type === type && l.dir === "in"));
  };
  for (const k of unlinked) detach(...k.split("|"));
  myLinks = myLinks.filter((l) => attach(...l));
  const saveLinks = () => { try { store.set(LINKS, JSON.stringify(myLinks)); store.set(UNLINKED, JSON.stringify(unlinked)); return true; } catch { return false; } };
  const asStored = (n, l) => (l.dir === "out" ? [n.id, l.id, l.type] : [l.id, n.id, l.type]);
  const lower = (s) => s.toLowerCase();
  const relation = (type, outgoing = true) => type === "prerequisite" ? (outgoing ? "leads to" : "builds on")
    : type === "part of" ? (outgoing ? "used in" : "uses") : type === "contrasts" ? "contrasts with" : "related to";
  const relations = [["related", true], ["prerequisite", false], ["prerequisite", true], ["part of", false], ["part of", true], ["contrasts", true]];
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const reading = () => !isGarden(view.node);

  /* ---------------- annotations ---------------- */
  const $ = (id) => document.getElementById(id);
  const reader = $("reader");

  function updateReaderAccess() {
    reader.inert = !host.matches(".reading, .notes");
  }

  function hideReading() {
    host.classList.remove("reading");
    updateReaderAccess();
  }

  // At the top there is no path to show, and an open plant shows its own.
  function renderCrumbs() {
    const n = view.node, up = [];
    for (let p = n.parent ? byId[n.parent] : null; p; p = p.parent ? byId[p.parent] : null)
      up.unshift(`<button type="button" data-id="${p.id}">${esc(p === root ? "knowledge" : lower(p.title))}</button>`);
    $("crumbs").innerHTML = n === root ? "" : `${up.join(" / ")} / <b>${esc(lower(n.title))}</b>`;
    $("crumbs").style.opacity = "";
  }

  let arriving = false, later = 0, setOff = 0;
  function annotate() {
    arriving = false; clearTimeout(later);
    renderCrumbs();
    $("g-add").style.opacity = "";
    if (reading()) shown = null;
    host.classList.toggle("reading", reading());
    host.classList.toggle("notes", !!shown);
    updateReaderAccess();
    if (reading() || shown) renderReader();
    if (!reading() && !$("g-add").querySelector("#r-new")) renderGardenAdd();
    holdName();
    warm();
  }
  // Prepares the plants above and one step inside while nothing is moving, so the next move does not have to wait for them.
  const warmed = new WeakSet();
  function warm() {
    clearTimeout(warm.t);
    const n = view.node, jobs = [], near = [...n.children];
    for (let p = byId[n.parent]; p; p = byId[p.parent]) near.push(p);
    for (const m of near) {
      const plants = [m, ...m.children, ...m.children.filter(isGarden).flatMap((c) => c.children)];
      for (const c of plants) jobs.push(() => { const P = figure(c); if (warmed.has(P)) return true; warmed.add(P); pointErrors(P); starts(P); });
      jobs.push(() => { scene(m); });
    }
    const next = () => {
      if (view.path || !byId[n.id]) return;
      while (jobs.length && jobs.shift()());
      if (jobs.length) warm.t = setTimeout(next, 30);
    };
    warm.t = setTimeout(next, 300);
  }

  let shown = null;
  const subj = () => (reading() ? view.node : shown || view.node);
  function closeNotes() {
    clearTimeout(dwell.t);
    if (!shown) return;
    shown = null;
    hover = null; keyPick = null;
    host.classList.remove("notes");
    updateReaderAccess();
    host.classList.add("notes-out");
    clearTimeout(closeNotes.t);
    closeNotes.t = setTimeout(() => host.classList.remove("notes-out"), reduce ? 0 : 180);
  }
  function show(n) {
    if (reading() || !n || !byId[n.id] || view.left > 0.06) return;
    clearTimeout(closeNotes.t); host.classList.remove("notes-out");
    if (n === shown) return;
    shown = n; annotate();
  }
  // a short pause before switching, so passing over other plants on the way to the panel leaves it alone
  function dwell(n) {
    clearTimeout(dwell.t);
    if (!n || n === shown || reading() || typing()) return;
    dwell.t = setTimeout(() => { if (!typing() && !lay.moving) show(n); }, 250);
  }
  on($("crumbs"), "mouseover", (e) => { if (e.target.closest("b")) dwell(view.node); });

  // The text below the title scrolls on its own; fades at either end show there is more.
  function edges() {
    const el = $("r-scroll");
    el.classList.toggle("more-above", el.scrollTop > 2);
    el.classList.toggle("more-below", el.scrollHeight - el.scrollTop - el.clientHeight > 2);
  }
  on($("r-scroll"), "scroll", edges, { passive: true });
  on($("r-note"), "input", edges);
  on(window, "resize", edges);
  let lastShown = null;

  function renderReader() {
    const n = subj(), path = [];
    if (n.id !== lastShown) { lastShown = n.id; $("r-scroll").scrollTop = 0; }
    requestAnimationFrame(edges);
    if (reading()) for (let p = n.parent ? byId[n.parent] : null; p; p = p.parent ? byId[p.parent] : null)
      path.unshift(`<button type="button" data-id="${p.id}">${esc(p === root ? "knowledge" : lower(p.title))}</button>`);
    $("r-path").innerHTML = path.join(" / ");
    if (document.activeElement !== $("r-title")) $("r-title").textContent = n.title;
    if (document.activeElement !== $("r-note")) $("r-note").textContent = n.note;
    if (!$("r-articles").contains(document.activeElement) || document.activeElement.tagName !== "INPUT") renderArticles();
    $("r-inside").innerHTML = `<h3>inside</h3><ul>`
      + (n.children.length ? n.children.map((c) => `<li><button data-id="${c.id}">${esc(lower(c.title))}</button></li>`).join("") : "")
      + `<li class="add"><button id="r-add" type="button" aria-label="Add a concept inside">add</button></li></ul>`;
    $("r-connections").innerHTML = `<h3>connections</h3><ul>`
      + n.links.map((l) => `<li><button data-id="${l.id}">${esc(lower(byId[l.id].title))}</button>`
        + (editable ? `<button type="button" class="relation" data-relation="${asStored(n, l).join("|")}" aria-label="Change relationship">${relation(l.type, l.dir === "out")}</button>` : "")
        + `<button type="button" class="unlink" data-unlink="${asStored(n, l).join("|")}" aria-label="Remove this connection">×</button></li>`).join("")
      + `<li class="add"><button id="r-link" type="button" aria-label="Connect another concept">add</button></li></ul>`;
    $("r-del").innerHTML = n === root ? "" : `<button type="button" data-del="ask">delete</button>`;
  }

  on($("r-del"), "click", (e) => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    const n = subj(), inner = subtree(n).length - 1;
    if (b.dataset.del === "ask") {
      const what = inner ? `delete "${esc(lower(n.title))}" and the ${inner} ${inner === 1 ? "concept" : "concepts"} inside it?` : `delete "${esc(lower(n.title))}"?`;
      $("r-del").innerHTML = `<span>${what}</span><button type="button" class="yes" data-del="yes">delete</button><button type="button" data-del="no">keep</button>`;
      return;
    }
    if (b.dataset.del === "no") return renderReader();
    deleteConcept(n);
  });

  // Deleting keeps what it removed, so "u" can put it back exactly: records, notes, connections and place among siblings.
  const undos = [];
  const saveAll = () => { saveArticles(); try { store.set(DELETED, JSON.stringify(deleted)); store.set(ADDED, JSON.stringify(added)); persist(); saveLinks(); } catch {} };
  function refresh() { forget(); groundCache.clear(); stackedBoundsCache.clear(); fits.clear(); glides = []; if (view.path) view.set(view.node); hover = null; keyPick = null; }
  const linkKey = (l) => l.join("|");
  // Puts an item back after the nearest earlier neighbour that is still there, so everything else keeps its place.
  function putBack(items, item, order, key) {
    let at = 0;
    for (let i = order.indexOf(key(item)) - 1; i >= 0 && !at; i--) at = items.findIndex((x) => key(x) === order[i]) + 1;
    items.splice(at, 0, item);
  }
  function deleteConcept(n) {
    if (!n || n === root || !byId[n.id]) return;
    const gone = subtree(n), ids = new Set(gone.map((m) => m.id)), p = byId[n.parent], open = view.node;
    const mine = added.some((r) => r.id === n.id);
    undos.push({
      id: n.id, title: n.title, inner: gone.length - 1, parent: p.id, order: p.children.map((c) => c.id), at: open.id, sample: !mine,
      addedOrder: added.map((r) => r.id), linkOrder: myLinks.map(linkKey),
      recs: added.filter((r) => ids.has(r.id)).map((r) => ({ ...r })),
      edits: Object.fromEntries(Object.entries(edits).filter(([id]) => ids.has(id))),
      links: myLinks.filter(([a, b]) => ids.has(a) || ids.has(b)).map((l) => [...l]),
      articles: Object.fromEntries(Object.entries(articles).filter(([id]) => ids.has(id))),
    });
    prune(n);
    if (shown && ids.has(shown.id)) closeNotes();
    if (!mine) deleted.push(n.id); // a concept you added simply leaves its own record
    saveAll(); refresh();
    if (ids.has(open.id)) {
      hideReading();
      view.jump(p);
      later = setTimeout(annotate, 520);
      history.replaceState(history.state, "", p === root ? "#" : `#${p.id}`);
    } else annotate();
    showUndo();
  }
  function undo() {
    const u = undos.pop();
    if (!u || !byId[u.parent]) return showUndo();
    for (const rec of u.recs) { putBack(added, rec, u.addedOrder, (r) => r.id); graft(rec); if (u.edits[rec.id]) { edits[rec.id] = u.edits[rec.id]; Object.assign(byId[rec.id], u.edits[rec.id]); } }
    if (u.sample) deleted = deleted.filter((id) => id !== u.id);
    const p = byId[u.parent], restored = byId[u.id];
    p.children = p.children.filter((c) => c !== restored);
    putBack(p.children, restored, u.order, (c) => c.id);
    for (const l of u.links) if (attach(...l)) putBack(myLinks, l, u.linkOrder, linkKey);
    const place = new Map(myLinks.map((l, i) => [linkKey(l), i]));
    for (const id of new Set(u.links.flatMap(([a, b]) => [a, b]))) byId[id]?.links.sort((a, b) => (place.get(linkKey(asStored(byId[id], a))) ?? -1) - (place.get(linkKey(asStored(byId[id], b))) ?? -1));
    Object.assign(articles, u.articles); saveArticles();
    saveAll(); refresh();
    const back = byId[u.at];
    if (back && back !== view.node) {
      hideReading();
      view.jump(back);
      later = setTimeout(annotate, 520);
      history.replaceState(history.state, "", back === root ? "#" : `#${back.id}`);
    } else annotate();
    showUndo();
  }
  function showUndo() {
    const u = undos[undos.length - 1], el = $("undo");
    clearTimeout(showUndo.t);
    if (!u) { el.hidden = true; return; }
    el.innerHTML = `<span>deleted ${esc(lower(u.title))}${u.inner ? ` and ${u.inner} inside` : ""}</span><button type="button" id="undo-btn">undo</button>`;
    el.hidden = false; el.classList.remove("gone");
    showUndo.t = setTimeout(() => { el.classList.add("gone"); showUndo.t = setTimeout(() => (el.hidden = true), 600); }, 3000);
  }
  on($("undo"), "click", (e) => { if (e.target.closest("#undo-btn")) undo(); });

  let growthDirty = false;
  function onEdit() {
    const n = subj();
    const note = $("r-note").innerText.trim();
    n.title = $("r-title").textContent.trim() || n.title;
    growthDirty ||= n.note !== note;
    n.note = note;
    edits[n.id] = { title: n.title, note: n.note };
    persist();
  }
  on($("r-note"), "blur", () => {
    if (growthDirty) refresh();
    growthDirty = false;
  });
  function addConcept(title, parent) {
    const rec = { id: "u" + crypto.randomUUID(), title, note: "", parent: parent.id };
    graft(rec); added.push(rec);
    try { store.set(ADDED, JSON.stringify(added)); } catch {}
    forget(); groundCache.clear(); fits.clear();
    annotate();
  }
  // "add a concept": an inline field; Enter adds it inside the open concept and leaves the field open, Esc cancels.
  function addField(host, close, reopen, parent) {
    host.innerHTML = `<input id="r-new" type="text" placeholder="name" autocomplete="off" spellcheck="false" aria-label="New concept">`;
    const input = $("r-new"); input.focus();
    on(input, "keydown", (k) => {
      if (k.key === "Escape") { k.stopPropagation(); close(); }
      if (k.key !== "Enter") return;
      const title = input.value.trim();
      if (!title) return close();
      addConcept(title, parent());
      reopen();
    });
    on(input, "blur", () => setTimeout(() => { if (document.activeElement !== $("r-new") && $("r-new")) close(); }, 150));
  }
  on($("r-inside"), "click", (e) => {
    if (!e.target.closest("#r-add")) return;
    addField(e.target.closest("li"), renderReader, () => $("r-add")?.click(), subj);
  });
  const renderGardenAdd = () => { if (!editable) return; $("g-add").innerHTML = `<button type="button" id="g-add-btn">add to ${esc(view.node === root ? "knowledge" : lower(view.node.title))}</button>`; };
  on($("g-add"), "click", (e) => {
    if (!e.target.closest("#g-add-btn")) return;
    addField($("g-add"), renderGardenAdd, () => { renderGardenAdd(); if (!reading()) $("g-add-btn").click(); }, () => view.node);
  });
  // Connections: removing one, turning one to the next kind of relation, or adding one by typing part of a name.
  function dropConnection(k) {
    detach(...k.split("|"));
    const mine = myLinks.findIndex((l) => l.join("|") === k);
    if (mine >= 0) myLinks.splice(mine, 1); else unlinked.push(k);
  }
  function addConnection(rec) {
    if (!attach(...rec)) return false;
    const back = unlinked.indexOf(rec.join("|"));
    if (back >= 0) unlinked.splice(back, 1); else myLinks.push(rec);
    return true;
  }
  // moving through a suggestion list: arrows, or Ctrl+J/K and Ctrl+N/P
  const listMove = (k) => k.key === "ArrowDown" || (k.ctrlKey && (k.key === "j" || k.key === "n")) ? 1 : k.key === "ArrowUp" || (k.ctrlKey && (k.key === "k" || k.key === "p")) ? -1 : 0;
  // Match initials or the starts of words, in order: "cnn", "umap" and "relu" for their spelled-out names.
  const minorWords = new Set(["a", "an", "and", "as", "for", "from", "in", "of", "on", "the", "to", "vs", "with"]);
  function initials(q, title) {
    const letters = q.replace(/[^\p{L}\p{N}]/gu, "");
    const words = [...title.matchAll(/[\p{L}\p{N}]+/gu)];
    if (letters.length < 2 || words.length < 2) return null;
    let best = null;
    const search = (at, from, cost, hits) => {
      if (at === letters.length) {
        cost += (words.length - from) * 5;
        if (!best || cost < best.cost) best = { cost, hits };
        return;
      }
      for (let w = from; w < words.length; w++) {
        const { 0: word, index } = words[w];
        for (let n = 1; word.startsWith(letters.slice(at, at + n)) && at + n <= letters.length; n++) {
          search(at + n, w + 1, cost + (n - 1) * 10, [...hits, ...Array.from({ length: n }, (_, i) => index + i)]);
        }
        cost += minorWords.has(word) ? 2 : 60;
      }
    };
    search(0, 0, 0, []);
    return best && { score: 1150 - best.cost - title.length, hits: best.hits };
  }
  // Rank every concept against what has been typed: whole-word and early matches first, then initials, then scattered letters.
  function rank(q, cands) {
    const out = [];
    for (const m of cands) {
      const t = m.title.toLowerCase();
      const short = initials(q, t);
      let at = t.indexOf(q), score, hits;
      if (at >= 0) {
        score = 1000 - at * 4 - t.length + (at === 0 ? 400 : /[\s\-_/]/.test(t[at - 1]) ? 250 : 0);
        hits = Array.from({ length: q.length }, (_, i) => at + i);
      } else if (!short) {
        hits = []; let j = 0, gaps = 0;
        for (let i = 0; i < t.length && j < q.length; i++) if (t[i] === q[j]) { if (hits.length && i !== hits[hits.length - 1] + 1) gaps++; hits.push(i); j++; }
        if (j < q.length) continue;
        // letters scattered far apart only count when most of them start words ("mm" for matrix multiplication)
        const starts = hits.filter((i) => i === 0 || /[\s\-_/]/.test(t[i - 1])).length;
        if (hits[hits.length - 1] - hits[0] + 1 > 3 * q.length && starts * 2 < hits.length) continue;
        score = 500 - gaps * 30 - hits[0] * 2 - t.length + starts * 25;
      }
      if (short && !(score >= short.score)) ({ score, hits } = short);
      out.push({ m, score, hits });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 8);
  }
  const marked = (title, hits) => { const h = new Set(hits); return [...lower(title)].map((ch, i) => (h.has(i) ? `<b>${esc(ch)}</b>` : esc(ch))).join(""); };

  on($("r-connections"), "click", (e) => {
    const un = e.target.closest("[data-unlink]");
    if (un) { dropConnection(un.dataset.unlink); saveLinks(); refresh(); return renderReader(); }
    const change = e.target.closest("[data-relation]");
    if (change && editable) {
      const n = subj(), [from, to, type] = change.dataset.relation.split("|");
      const other = from === n.id ? to : from;
      const i = relations.findIndex(([kind, out]) => kind === type && relation(kind, out) === relation(type, from === n.id));
      const [kind, out] = relations[(i + 1) % relations.length];
      dropConnection(change.dataset.relation);
      addConnection(out ? [n.id, other, kind] : [other, n.id, kind]);
      saveLinks(); return renderReader();
    }
    if (!e.target.closest("#r-link")) return;
    const f = subj(), li = e.target.closest("li");
    const cands = list.filter((m) => m !== f && m !== root && !f.links.some((l) => l.id === m.id));
    li.innerHTML = `<input id="r-other" type="text" placeholder="find a concept" autocomplete="off" spellcheck="false" aria-label="Find a concept to link" role="combobox" aria-expanded="false" aria-controls="r-sugg"><ul class="sugg" id="r-sugg" role="listbox"></ul>`;
    const input = $("r-other"), box = $("r-sugg");
    let found = [], sel = 0;
    const show = () => {
      const q = input.value.trim().toLowerCase();
      found = q ? rank(q, cands) : [];
      sel = Math.min(sel, Math.max(0, found.length - 1));
      box.innerHTML = q && !found.length ? `<li class="none">no matches</li>`
        : found.map((r, i) => `<li role="option" data-pick="${i}" class="${i === sel ? "on" : ""}" aria-selected="${i === sel}">${marked(r.m.title, r.hits)}${r.m.parent && r.m.parent !== "root" ? `<span class="in">${esc(lower(byId[r.m.parent].title))}</span>` : ""}</li>`).join("");
      input.setAttribute("aria-expanded", found.length ? "true" : "false");
    };
    const pick = (i) => {
      const r = found[i]; if (!r) return;
      addConnection([f.id, r.m.id, "related"]);
      saveLinks(); refresh(); renderReader(); $("r-link")?.focus();
    };
    input.focus();
    on(input, "input", () => { sel = 0; show(); });
    on(input, "keydown", (k) => {
      if (k.key === "Escape") { k.stopPropagation(); return renderReader(); }
      const mv = listMove(k); if (mv) { k.preventDefault(); if (found.length) { sel = (sel + mv + found.length) % found.length; show(); } return; }
      if (k.key === "Enter" || (k.key === "Tab" && found.length)) { k.preventDefault(); pick(sel); }
    });
    on(box, "mousedown", (m) => { const it = m.target.closest("[data-pick]"); if (!it) return; m.preventDefault(); pick(+it.dataset.pick); });
    on(input, "blur", () => setTimeout(() => { if ($("r-other") && document.activeElement !== $("r-other")) renderReader(); }, 150));
  });
  // Articles: paste a link, then name it (or press Enter to use the site's name). Only http(s) links are kept.
  const siteOf = (u) => { try { const x = new URL(u); return x.hostname.replace(/^www\./, "") + (x.pathname.length > 1 ? x.pathname.replace(/\/$/, "") : ""); } catch { return u; } };
  function cleanUrl(raw) {
    const t = raw.trim(); if (!t) return null;
    try { const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : "https://" + t); return /^https?:$/.test(u.protocol) && u.hostname.includes(".") ? u.href : null; } catch { return null; }
  }
  function renderArticles() {
    const n = subj(), items = articles[n.id] || [];
    $("r-articles").innerHTML = `<h3>articles</h3><ul>`
      + items.map((a, i) => cleanUrl(a.url) ? `<li><a href="${esc(cleanUrl(a.url))}" target="_blank" rel="noopener noreferrer">${esc(a.title || siteOf(a.url))}</a>`
        + (a.title ? `<span class="site">${esc(siteOf(a.url).split("/")[0])}</span>` : "") + `<button type="button" class="unlink" data-art="${i}" aria-label="Remove this article">×</button></li>` : "").join("")
      + `<li class="add"><button id="r-art" type="button" aria-label="Add an article">add</button></li></ul>`;
  }
  on($("r-articles"), "click", (e) => {
    const rm = e.target.closest("[data-art]");
    if (rm) {
      const n = subj();
      (articles[n.id] || []).splice(+rm.dataset.art, 1);
      if (!articles[n.id]?.length) delete articles[n.id];
      saveArticles();
      refresh();
      return renderArticles();
    }
    if (!e.target.closest("#r-art")) return;
    const li = e.target.closest("li"), id = subj().id;
    li.innerHTML = `<input id="r-url" type="text" placeholder="paste a link" autocomplete="off" spellcheck="false" aria-label="Article link">`;
    const input = $("r-url"); input.focus();
    let url = null;
    const close = () => setTimeout(() => { if (document.activeElement !== $("r-url")) renderArticles(); }, 150);
    on(input, "blur", close);
    on(input, "keydown", (k) => {
      if (k.key === "Escape") { k.stopPropagation(); return renderArticles(); }
      if (k.key !== "Enter") return;
      k.preventDefault();
      if (url === null) {
        url = cleanUrl(input.value);
        if (!url) { input.value = ""; input.placeholder = "not a web link"; return; }
        input.value = ""; input.placeholder = `title for ${siteOf(url).split("/")[0]} (optional)`; input.setAttribute("aria-label", "Article title");
        return;
      }
      (articles[id] ||= []).push({ url, title: input.value.trim() });
      saveArticles(); refresh(); renderArticles(); $("r-art")?.click();
    });
  });

  // Find: type part of any concept's name; Enter goes straight to it.
  const pathOf = (m) => { const up = []; for (let p = byId[m.parent]; p && p !== root; p = byId[p.parent]) up.unshift(lower(p.title)); return up.join(" / "); };
  let findHits = [], findSel = 0;
  function showFind() {
    const q = $("f-q").value.trim().toLowerCase();
    findHits = q ? rank(q, list.filter((m) => m !== view.node)) : [];
    findSel = Math.min(findSel, Math.max(0, findHits.length - 1));
    $("f-sugg").innerHTML = q && !findHits.length ? `<li class="none">no matches</li>`
      : findHits.map((r, i) => `<li role="option" data-pick="${i}" class="${i === findSel ? "on" : ""}" aria-selected="${i === findSel}">${marked(r.m.title, r.hits)}${pathOf(r.m) ? `<span class="in">${esc(pathOf(r.m))}</span>` : ""}</li>`).join("");
    $("f-q").setAttribute("aria-expanded", findHits.length ? "true" : "false");
  }
  function openFind() { $("find").hidden = false; $("f-q").value = ""; findSel = 0; showFind(); $("f-q").focus(); }
  function closeFind() { $("find").hidden = true; $("f-q").blur(); }
  function findGo(i) { const r = findHits[i]; if (!r) return; closeFind(); go(r.m); }
  on($("f-q"), "input", () => { findSel = 0; showFind(); });
  on($("f-q"), "keydown", (k) => {
    if (k.key === "Escape") { k.stopPropagation(); return closeFind(); }
    const mv = listMove(k); if (mv) { k.preventDefault(); if (findHits.length) { findSel = (findSel + mv + findHits.length) % findHits.length; showFind(); } return; }
    if (k.key === "Enter" || (k.key === "Tab" && findHits.length)) { k.preventDefault(); findGo(findSel); }
  });
  on($("f-sugg"), "mousedown", (m) => { const it = m.target.closest("[data-pick]"); if (!it) return; m.preventDefault(); findGo(+it.dataset.pick); });
  on($("f-q"), "blur", () => setTimeout(() => { if (document.activeElement !== $("f-q")) $("find").hidden = true; }, 150));

  on($("r-title"), "input", onEdit);
  on($("r-note"), "input", onEdit);
  on($("r-title"), "keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("r-note").focus(); } });

  function go(node, from) {
    if (node === view.node) return;
    clearTimeout(later);
    const cur = view.node, toPlant = !isGarden(node), hadCrumbs = !reading() && $("crumbs").innerHTML !== "" && $("crumbs").style.opacity !== "0";
    const names = { title: host.classList.contains("reading") && lines($("r-title")), crumb: hadCrumbs && $("crumbs").querySelector("b") && lines($("crumbs").querySelector("b")) };
    const between = view.path ? [view.outer, view.inner] : [cur];
    const travelling = !reduce && view.travel(node);
    if (!travelling) reduce ? view.set(node) : view.jump(node);
    if (!between.includes(node)) fits.delete(node);
    if (reader.contains(document.activeElement)) document.activeElement.blur();
    const back = travelling && view.path[view.path.length - 1] === view.outer; // its name glides back out of the title
    const textOpen = host.matches(".reading, .notes");
    if (toPlant && textOpen) leaveReader(back);
    hideReading();
    hover = null; keyPick = null;
    if (shown && !toPlant) { clearTimeout(dwell.t); shown = node; renderReader(); } else closeNotes();
    if (toPlant) renderReader();
    if ($("g-add").querySelector("#r-new")) renderGardenAdd();
    if (toPlant || node === root) $("crumbs").style.opacity = "0"; else renderCrumbs();
    if (!toPlant && node !== root && !hadCrumbs && !reduce) $("crumbs").animate([{ opacity: 0 }, { opacity: 1 }], 350);
    $("g-add").style.opacity = "0";
    if (travelling) {
      glideName(cur, names);
      if (view.path[view.path.length - 2] === view.outer && !toPlant && view.inner === node) growFrom(from);
    } else glides = [];
    holdName();
    arriving = travelling; setOff = lastDraw;
    if (!travelling) toPlant && textOpen && !reduce ? later = setTimeout(annotate, 180) : annotate();
    history.replaceState(history.state, "", node === root ? "#" : `#${node.id}`);
  }

  // The open text fades out as a copy, so the next text can be set out underneath it.
  function leaveReader(back) {
    const was = document.createElement("div"), copy = reader.cloneNode(true);
    was.className = `${host.className} leaving`; was.inert = true; was.ariaHidden = "true";
    const parts = reader.querySelectorAll("[id]"), heights = [...parts].map((el) => getComputedStyle(el).lineHeight);
    copy.querySelectorAll("[id]").forEach((el, i) => { el.style.lineHeight = heights[i]; el.removeAttribute("id"); });
    copy.removeAttribute("id");
    copy.removeAttribute("aria-live");
    if (back) copy.querySelector("h2").style.opacity = "0";
    was.append(copy); reader.after(was);
    copy.querySelector(".scroll").scrollTop = $("r-scroll").scrollTop;
    if (reduce) return was.remove();
    copy.animate([{ opacity: getComputedStyle(reader).opacity }, { opacity: 0 }], { duration: 200, easing: "ease", fill: "forwards" }).onfinish = () => was.remove();
    reader.style.transition = "none";
    shown = null;
    host.classList.remove("reading", "notes", "notes-out");
    void reader.offsetWidth;
    reader.style.transition = "";
  }

  /* ---------------- a concept's name glides between its label and its place on the page ---------------- */
  let glides = [];
  const LABEL_GLOW = "rgba(225,225,255,0.35)", labelInk = (th) => labelStyle === "glow" ? (dark ? "#e4e4ee" : "#242c29") : th.label;
  const NAME_FONT = (size) => `500 ${size}px ${FONT}`;
  // Each line of an element's text: where it starts, how long it is, and its left edge, baseline, size and width.
  function lines(el) {
    const node = el.firstChild, out = [];
    if (!node) return null;
    const text = node.textContent, size = parseFloat(getComputedStyle(el).fontSize), range = document.createRange();
    ctx.font = NAME_FONT(size);
    const m = ctx.measureText("x"), asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
    for (let i = 0; i < text.length; i++) {
      if (/\s/.test(text[i])) continue;
      range.setStart(node, i); range.setEnd(node, i + 1);
      const b = range.getBoundingClientRect(), last = out[out.length - 1];
      if (last && Math.abs(last.top - b.top) < size / 2) { last.end = i + 1; last.w = b.right - last.x; }
      else out.push({ at: i, end: i + 1, top: b.top, x: b.left, y: b.top + (b.height - asc - desc) / 2 + asc, size, w: b.width });
    }
    return out.length ? out : null;
  }
  // Where the title will sit once the text is open.
  function titleLines() {
    const was = host.className;
    reader.style.transition = "none";
    host.classList.remove("notes", "notes-out"); host.classList.add("reading");
    const out = lines($("r-title"));
    host.className = was;
    void reader.offsetWidth;
    reader.style.transition = "";
    return out;
  }
  function labelLines(it, parts) {
    const size = parseFloat(labelFont(it.big).split(" ")[1]), text = lower(it.n.title);
    ctx.font = labelFont(it.big);
    const k = it.w / Math.max(1, ctx.measureText(text).width), x = (i) => ctx.measureText(text.slice(0, i)).width * k;
    ctx.textBaseline = "alphabetic"; const a = ctx.measureText("x").actualBoundingBoxAscent;
    ctx.textBaseline = "middle"; const drop = a - ctx.measureText("x").actualBoundingBoxAscent;
    return parts.map(({ at, end }) => ({ at, end, x: it.lx + x(at), y: it.ly + drop, size, w: x(end) - x(at) }));
  }
  function glideName(cur, names) {
    const node = view.node, into = node === view.inner, n = view.inner, old = glides.find((g) => !g.gone && g.n === n);
    for (const g of glides) if (!g.gone && g !== old) g.gone = lastDraw;
    const last = view.path.length - 1 - Math.floor(view.x) === 1;
    if (!last) { if (old) old.gone = lastDraw; return; }
    let from, to = null;
    if (into) {
      to = isGarden(node) ? lines($("crumbs").querySelector("b")) : titleLines();
      const it = drawn.find((d) => d.n === n && d.alpha > 0.3);
      from = old ? old.now : it && to && labelLines(it, to);
    } else from = old ? old.now : isGarden(cur) ? names.crumb : names.title;
    glides = glides.filter((g) => g !== old);
    if (!from || (into && !to)) return;
    if (to && from.length !== to.length) return;
    glides.push({ n, text: into && !isGarden(n) ? n.title : lower(n.title), from, to, now: from, start: view.left, alpha: 1 });
  }
  // The real text stays hidden until its gliding copy has landed on it.
  function holdName() {
    const b = $("crumbs").querySelector("b"), panel = host.classList.contains("notes");
    if (!panel && glides.some((g) => !isGarden(g.n))) $("r-title").style.opacity = "0";
    else if (panel || host.classList.contains("reading")) $("r-title").style.opacity = "";
    if (b) b.style.opacity = glides.some((g) => g.text === b.textContent) ? "0" : "";
  }
  function drawGlides(now) {
    const th = pal();
    for (const g of glides) {
      const e = 1 - Math.pow(Math.max(0, Math.min(1, view.path && !g.gone ? view.left / g.start : g.gone ? g.rest : 0)), 1.25);
      if (!g.gone) g.rest = view.path ? view.left / g.start : 0;
      const it = !g.to && drawn.find((d) => d.n === g.n), to = g.to || (it && labelLines(it, g.from));
      if (!to) { g.gone ||= now; }
      else g.now = g.from.map((a, i) => {
        const b = to[i], mix = (k) => a[k] + (b[k] - a[k]) * e;
        return { at: a.at, end: a.end, x: mix("x"), y: mix("y"), size: mix("size"), w: mix("w") };
      });
      g.alpha = g.gone ? Math.max(0, 1 - (now - g.gone) / 140) : 1;
      if (!g.gone && e > 0.998) g.alpha = 0;
      ctx.save();
      ctx.globalAlpha = g.alpha; ctx.fillStyle = labelInk(th); ctx.strokeStyle = th.labelHalo; ctx.lineJoin = "round";
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      if (g.alpha) for (const f of g.now) {
        const text = g.text.slice(f.at, f.end);
        ctx.font = NAME_FONT(f.size);
        const k = f.w / Math.max(1, ctx.measureText(text).width);
        ctx.setTransform(DPR * k, 0, 0, DPR, f.x * DPR, f.y * DPR);
        if (labelStyle === "glow" && dark) { ctx.shadowColor = LABEL_GLOW; ctx.shadowBlur = 5 * DPR; }
        if (labelStyle === "outline") { ctx.lineWidth = 3; ctx.strokeText(text, 0, 0); }
        ctx.fillText(text, 0, 0);
      }
      ctx.restore();
    }
    const n = glides.length;
    glides = glides.filter((g) => g.alpha > 0);
    if (glides.length !== n) holdName();
  }

  /* ---------------- plants draw themselves from the ground up as you enter a garden ---------------- */
  const waits = new WeakMap(); // plant -> how long it waits, 0 to 1, nearest the pointer first
  function growFrom(from) {
    const inner = view.layers(0)[1], project = projector(view, lay.cx, lay.cy, lay.S), at = scene(inner.node).plants;
    const spots = at.map((pl) => project(...pl.pos.map((v, i) => v * inner.scale + inner.off[i]), [0, 0, 0]));
    const [x, y] = from || project(0, FLOOR * inner.scale + inner.off[1], 0, [0, 0, 0]);
    const far = spots.map((p) => Math.hypot(p[0] - x, p[1] - y)), near = Math.min(...far), spread = Math.max(...far) - near;
    at.forEach((pl, i) => waits.set(pl, spread > 4 ? (far[i] - near) / spread : 0));
  }
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const ramp = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  // How much of a plant is drawn (0 to 1) and how strongly, while moving between two concepts.
  function growth(pl, ly) {
    const { outer, inner, u } = view;
    if (!view.path) return [1, ly.alpha];
    if (ly.node === inner) {
      if (isGarden(inner)) return [clamp01((u - 0.12 - 0.36 * (waits.get(pl) ?? 0.5)) / 0.46), 1];
      return isGarden(outer) ? [1, 1] : [clamp01((u - 0.3) / 0.6), 1];
    }
    if (pl.top === inner) return pl.nested ? [1, 1 - ramp(0.08, 0.4, u)] : [1 - ramp(0.04, 0.62, u), 1];
    return [1, ly.alpha];
  }
  // When each strand starts, by the height of its lower end, and which end that is.
  const strandStarts = new WeakMap();
  function starts(P) {
    if (strandStarts.has(P)) return strandStarts.get(P);
    let low = Infinity, high = -Infinity;
    for (let i = 1; i < P.length; i += 3) { low = Math.min(low, P[i]); high = Math.max(high, P[i]); }
    const out = { low, span: Math.max(1e-6, high - low), at: new Float32Array(P.k), flip: new Uint8Array(P.k) };
    for (let k = 0; k < P.k; k++) {
      const a = P[k * L * 3 + 1], b = P[(k * L + L - 1) * 3 + 1];
      out.flip[k] = b < a ? 1 : 0;
      out.at[k] = (Math.min(a, b) - low) / out.span;
    }
    strandStarts.set(P, out);
    return out;
  }
  const STRAND_TIME = 0.45;

  on(document, "click", (e) => {
    if (e.target !== cv && !reader.contains(e.target) && !e.target.closest("a, #crumbs [data-id], #bloom [data-id], #creature")) closeNotes();
    const hint = e.target.closest("#g-hint [data-hint]");
    if (hint) {
      if (hint.dataset.hint === "find") openFind();
      if (hint.dataset.hint === "keys") $("keys").hidden = !$("keys").hidden;
      return;
    }
    if (!$("keys").hidden && !e.target.closest("#keys")) $("keys").hidden = true;
    const b = e.target.closest("#crumbs [data-id], #reader [data-id], #bloom [data-id]");
    if (b) go(byId[b.dataset.id]);
  });
  // Keyboard: on an open plant, arrows and hjkl walk the "inside" list in order (down/right forward, up/left back,
  // wrapping). In a garden they pick the nearest plant in that direction, wrapping to the far side at the edge.
  // Enter opens the pick, Esc goes up.
  const DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], h: [-1, 0], l: [1, 0], k: [0, -1], j: [0, 1] };
  function step([dx, dy]) {
    if (document.activeElement?.tagName === "BUTTON") document.activeElement.blur(); // so Enter opens the pick, not a focused button
    if (reading()) {
      const kids = view.node.children;
      if (!kids.length) return;
      const i = kids.indexOf(hover), fwd = dx + dy > 0;
      hover = i < 0 ? kids[fwd ? 0 : kids.length - 1] : kids[(i + (fwd ? 1 : -1) + kids.length) % kids.length];
      return;
    }
    if (!targets.length) return;
    const cur = targets.find((t) => t.n === hover);
    if (!cur) { hover = targets.reduce((a, t) => (Math.hypot(t.x - W / 2, t.y - H / 2) < Math.hypot(a.x - W / 2, a.y - H / 2) ? t : a)).n; return; }
    let best = null, bs = Infinity, wrap = null, ws = Infinity;
    for (const t of targets) {
      if (t === cur) continue;
      const vx = t.x - cur.x, vy = t.y - cur.y, along = vx * dx + vy * dy, across = Math.abs(vx * dy - vy * dx);
      if (along > 0) { const sc = along + 2 * across; if (sc < bs) { bs = sc; best = t; } }
      else { const sc = along + 0.5 * across; if (sc < ws) { ws = sc; wrap = t; } }
    }
    hover = (best || wrap || cur).n;
  }
  const markSel = () => { for (const b of $("r-inside").querySelectorAll("[data-id]")) b.classList.toggle("sel", hover?.id === b.dataset.id); };
  let keyPick = null, lastD = 0, lastG = 0;
  const typing = () => { const a = document.activeElement; return a && (a.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)); };
  on(window, "keydown", (e) => {
    if (e.key === "Escape") {
      if (typing()) return document.activeElement.blur();
      if (!$("keys").hidden) return ($("keys").hidden = true);
      if (caught) return release();
      if (shown) return closeNotes();
      if (view.node.parent) go(byId[view.node.parent]);
      return;
    }
    if (typing() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!editable && /^[acedu]$/i.test(e.key)) return;
    if (DIRS[e.key]) { e.preventDefault(); step(DIRS[e.key]); keyPick = hover; if (!reading()) show(hover); return markSel(); }
    if (e.key === "Enter" && hover && !document.activeElement?.closest?.("button")) { e.preventDefault(); return go(hover); }
    const k = e.key.toLowerCase();
    if (e.key === "g") {
      if (performance.now() - lastG < 600) { lastG = 0; return go(root); } // gg: to the top
      lastG = performance.now(); return;
    }
    if (k === "a") { e.preventDefault(); return (reading() ? $("r-add") : $("g-add-btn"))?.click(); }
    if ((k === "c" || k === "e") && !reading() && !shown) show(view.node);
    if (k === "c") { e.preventDefault(); return $("r-link")?.click(); }
    if (k === "e") {
      e.preventDefault();
      const el = $("r-note"); el.focus();
      const r = document.createRange(); r.selectNodeContents(el); r.collapse(false);
      getSelection().removeAllRanges(); getSelection().addRange(r);
      return;
    }
    if (e.key === "d") {
      // dd: delete the concept picked with the arrows, or else the open one
      if (now() - lastD < 600) { lastD = 0; return deleteConcept(keyPick && byId[keyPick.id] ? keyPick : view.node); }
      lastD = now(); return;
    }
    if (e.key === "u") return undo();
    if (k === "f") { e.preventDefault(); return openFind(); }
    if (e.key === "?") $("keys").hidden = !$("keys").hidden;
  });
  const now = () => performance.now();

  /* ---------------- layout: garden centre stage, or the plant set aside for reading ---------------- */
  const lay = { cx: 0, cy: 0, S: 0, set: false, moving: false, dim: 0, idle: 1, turn: 0, from: null, off: [0, 0, 0], vel: [0, 0, 0], previewFade: 0, previewCut: 0 };
  const stackedGap = 18;
  const stackedCut = () => reader.offsetTop - stackedGap;
  const stackedPreview = () => stacked && (shown || host.classList.contains("notes-out"));
  const notesLayout = () => shown || (!view.path && !view.fade && host.classList.contains("notes-out"));

  function layoutOf(node, notes) {
    const m = Math.min(W, H);
    if (isGarden(node)) {
      const { ext } = ground(node);
      const S = (m * (small ? 0.3 : 0.33) * 1.45) / ext;
      if (!notes) return { cx: W / 2, cy: H * (small ? 0.4 : 0.41), S };
      if (stacked) {
        const { top, bottom } = stackedBounds(node);
        const roomTop = small && !host.classList.contains("desktop") ? 96 : 52, roomBottom = stackedCut() - 16;
        const scale = Math.min(S * 0.82, Math.max(1, roomBottom - roomTop) / Math.max(1, bottom - top));
        return { cx: W / 2, cy: (roomTop + roomBottom - (top + bottom) * scale) / 2, S: scale };
      }
      const readerLeft = reader.offsetLeft;
      const free = readerLeft - 24;
      const groundDiagonal = 2 * ext * Math.SQRT2;
      return { cx: readerLeft / 2, cy: H * 0.43, S: Math.min(S * 0.92, free / groundDiagonal) };
    }
    return fitOf(node);
  }
  const fits = new Map();
  function fitOf(node) {
    let fit = fits.get(node);
    if (!fit || fit.W !== W || fit.H !== H) fits.set(node, fit = fitPlant(node));
    return fit;
  }
  // Critically damped: quick to start, gentle to settle, no overshoot. Returns the next [distance, speed].
  const settle = (x, v, w, dt) => { const b = v + w * x, e = Math.exp(-w * dt); return [(x + b * dt) * e, (v - w * b * dt) * e]; };
  // Between two concepts the layout follows the zoom exactly; any other change (notes, window size) eases in on its own.
  function moveLayout(notes, dt) {
    const a = layoutOf(view.path ? view.outer : view.node, notes), b = view.path ? layoutOf(view.inner, notes) : a, u = view.path ? view.u : 0;
    const to = [a.cx + (b.cx - a.cx) * u, a.cy + (b.cy - a.cy) * u, Math.log(a.S) + (Math.log(b.S) - Math.log(a.S)) * u];
    const from = `${a.cx},${a.cy},${a.S},${b.cx},${b.cy},${b.S}`;
    if (!lay.set || reduce) { lay.off = [0, 0, 0]; lay.vel = [0, 0, 0]; }
    else if (from !== lay.from) lay.off = [lay.cx - to[0], lay.cy - to[1], Math.log(lay.S) - to[2]];
    lay.from = from; lay.set = true;
    for (let i = 0; i < 3; i++) [lay.off[i], lay.vel[i]] = settle(lay.off[i], lay.vel[i], 8.5, dt);
    lay.cx = to[0] + lay.off[0]; lay.cy = to[1] + lay.off[1]; lay.S = Math.exp(to[2] + lay.off[2]);
    lay.moving = view.left > 0.06 || Math.abs(lay.off[0]) > 2 || Math.abs(lay.off[2]) > 0.01;
  }

  // Reading view: the plant turns slowly beside the text. Its size and place are set once so that it fits the
  // free space at every angle (it never meets the text, and never swells or drifts as it turns); it starts at the
  // angle where it and its leaf labels fit largest with the labels kept apart.
  function fitPlant(node) {
    const m = Math.min(W, H), Smax = stacked ? m * 0.3 : m * 0.34, pad = 28;
    // where the text starts in the reading view (left: 44% in garden.css), not where the reader is now:
    // arriving from the notes panel, it is still on the right while this runs
    const box = stacked
      ? { x0: 16, x1: W - 16, y0: 120, y1: Math.max(200, H * 0.42 - 20) }
      : { x0: 40, x1: Math.max(240, W * 0.44 - 48), y0: 120, y1: H - 70 };
    const aw = box.x1 - box.x0 - pad, ah = box.y1 - box.y0 - pad;
    const pl = scene(node).plants[0], P = figure(node), A = anchors(node);
    ctx.font = `400 ${small ? 11 : 12}px ${FONT}`;
    const labels = node.children.map((c) => [A.get(c.id), 12 + ctx.measureText(lower(c.title)).width]);
    const yaws = Array.from({ length: 48 }, (_, i) => view.yaw + (i < 24 ? i : i - 48) * (Math.PI / 24));
    const out = [0, 0, 0];
    let best = null;
    const all = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, lab: [] };
    for (const yaw of yaws) {
      const project = projector({ yaw, pitch: view.pitch }, 0, 0, 1), pt = (i) => project(P[i * 3] * pl.s + pl.pos[0], P[i * 3 + 1] * pl.s + pl.pos[1], P[i * 3 + 2] * pl.s + pl.pos[2], out);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < P.length / 3; i += 2) { pt(i); x0 = Math.min(x0, out[0]); x1 = Math.max(x1, out[0]); y0 = Math.min(y0, out[1]); y1 = Math.max(y1, out[1]); }
      const lab = labels.map(([i, w]) => (pt(i), [out[0], out[1], w]));
      all.x0 = Math.min(all.x0, x0); all.x1 = Math.max(all.x1, x1); all.y0 = Math.min(all.y0, y0); all.y1 = Math.max(all.y1, y1); all.lab.push(...lab);
      let S = Math.min(Smax, ah / (y1 - y0), aw / (x1 - x0)), right = x1 * S;
      for (let it = 0; it < 3; it++) {
        right = Math.max(x1 * S, ...lab.map(([x, , w]) => x * S + w));
        const over = right - x1 * S;
        S = Math.min(Smax, ah / (y1 - y0), Math.max(10, (aw - over) / (x1 - x0)));
      }
      right = Math.max(x1 * S, ...lab.map(([x, , w]) => x * S + w));
      let clash = 0;
      for (let a = 0; a < lab.length; a++) for (let b = a + 1; b < lab.length; b++) {
        const [ax, ay, aw] = lab[a], [bx, by, bw] = lab[b];
        if (Math.hypot((ax - bx) * S, (ay - by) * S) < Math.max(44, 0.2 * pl.s * S) || (Math.abs((ay - by) * S) < 17 && ax * S < bx * S + bw && bx * S < ax * S + aw)) clash++;
      }
      const turn = Math.abs(yaw - view.yaw), score = S * (1 - 0.05 * turn / Math.PI) * Math.pow(0.55, clash);
      if (!best || score > best.score) best = { score, yaw, S, cx: (box.x0 + box.x1) / 2 - (x0 * S + right) / 2, cy: (box.y0 + box.y1) / 2 - ((y0 + y1) / 2) * S };
    }
    // one layout that holds at every angle
    const { x0, x1, y0, y1, lab } = all, reach = (S) => Math.max(x1 * S, ...lab.map(([x, , w]) => x * S + w));
    let S = Math.min(Smax, ah / (y1 - y0), aw / (x1 - x0));
    for (let it = 0; it < 3; it++) S = Math.min(Smax, ah / (y1 - y0), Math.max(10, (aw - (reach(S) - x1 * S)) / (x1 - x0)));
    // centred in the free space, moved left only as far as its labels need to clear the text
    let cx = (box.x0 + box.x1) / 2 - ((x0 + x1) / 2) * S;
    cx = Math.max(Math.min(cx, box.x1 - pad / 2 - reach(S)), box.x0 + pad / 2 - x0 * S);
    return { node, W, H, yaw: best.yaw, S, cx, cy: (box.y0 + box.y1) / 2 - ((y0 + y1) / 2) * S, spin: false };
  }

  /* ---------------- drawing ---------------- */
  const tmp = [0, 0, 0];
  let targets = [], drawn = [], lastGroups = new Map();
  const heat = new Map(); // how lit each concept is under the pointer

  // The dashed ground: six cells a side, widened when what stands on it reaches past the edge.
  const reachOf = (node) => {
    const sc = scene(node);
    return 1.1 * Math.max(...sc.plants.map((p) => Math.hypot(p.pos[0], p.pos[2]) + figure(p.node).w * p.s), ...sc.plots.map((p) => Math.hypot(p.pos[0], p.pos[2]) + p.r));
  };
  const groundCache = new Map();
  const stackedBoundsCache = new Map();
  function stackedBounds(node) {
    if (stackedBoundsCache.has(node.id)) return stackedBoundsCache.get(node.id);
    const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    let top = Infinity, bottom = -Infinity;
    for (const plant of scene(node).plants) {
      const [ox, oy, oz] = plant.pos, points = figure(plant.node);
      for (const vertices of [points, points.dots]) {
        if (!vertices) continue;
        const stride = vertices === points ? 3 : 5;
        for (let i = 0; i < vertices.length; i += stride) {
          const y = (oy + vertices[i + 1] * plant.s) * -cp;
          const reach = Math.hypot(ox + vertices[i] * plant.s, oz + vertices[i + 2] * plant.s) * sp;
          top = Math.min(top, y - reach);
          bottom = Math.max(bottom, y + reach);
        }
      }
    }
    const bounds = { top, bottom };
    stackedBoundsCache.set(node.id, bounds);
    return bounds;
  }

  function ground(node) {
    if (groundCache.has(node.id)) return groundCache.get(node.id);
    const g = { ext: Math.max(1.45, reachOf(node)), n: 6 };
    groundCache.set(node.id, g);
    return g;
  }
  const tmp2 = [0, 0, 0];
  function floor(project, ly, alpha = 1) {
    const { ext, n } = ground(ly.node), th = pal();
    const ox = ly.off[0], oy = FLOOR * ly.scale + ly.off[1], oz = ly.off[2], sc = ly.scale;
    ctx.strokeStyle = `rgba(${th.floor},${th.floorK * ly.alpha * alpha})`; ctx.lineWidth = 1; ctx.setLineDash([7, 7]);
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const v = -ext + (2 * ext * i) / n;
      project(v * sc + ox, oy, -ext * sc + oz, tmp);
      project(v * sc + ox, oy, ext * sc + oz, tmp2);
      ctx.moveTo(tmp[0], tmp[1]); ctx.lineTo(tmp2[0], tmp2[1]);
      project(-ext * sc + ox, oy, v * sc + oz, tmp);
      project(ext * sc + ox, oy, v * sc + oz, tmp2);
      ctx.moveTo(tmp[0], tmp[1]); ctx.lineTo(tmp2[0], tmp2[1]);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // A nested garden’s dashed plot.
  function plot(project, ly, pl) {
    const r = (pl.r * ground(pl.node).ext) / 1.45, [x, y, z] = pl.pos, th = pal(), a = ly.alpha * (pl.nested ? 0.22 : 0.4) * th.plotK;
    const sc = ly.scale, ox = ly.off[0], oy = (y + 0.002) * sc + ly.off[1], oz = ly.off[2];
    ctx.strokeStyle = `rgba(${th.floor},${a})`; ctx.lineWidth = 1; ctx.setLineDash([4, 5]);
    ctx.beginPath();
    project((x - r) * sc + ox, oy, (z - r) * sc + oz, tmp); ctx.moveTo(tmp[0], tmp[1]);
    project((x + r) * sc + ox, oy, (z - r) * sc + oz, tmp); ctx.lineTo(tmp[0], tmp[1]);
    project((x + r) * sc + ox, oy, (z + r) * sc + oz, tmp); ctx.lineTo(tmp[0], tmp[1]);
    project((x - r) * sc + ox, oy, (z + r) * sc + oz, tmp); ctx.lineTo(tmp[0], tmp[1]);
    ctx.closePath(); ctx.stroke();
    ctx.setLineDash([]);
  }

  const labelFont = (big) => `${big || labelStyle === "glow" ? 500 : 400} ${big ? (small ? 12 : 13.5) : (small ? 11 : 12)}px ${FONT}`;
  on(document.fonts, "loadingdone", () => { fits.clear(); });
  function placeLabels(items, notes, inPlant) {
    const placed = [];
    const edge = stacked ? W - 8 : notes ? reader.offsetLeft - 12 : inPlant ? W * 0.44 - 16 : W - 8;
    for (const it of [...items].sort((a, b) => a.y - b.y)) {
      const h = it.big ? 17 : 16;
      ctx.font = labelFont(it.big);
      const width = ctx.measureText(lower(it.n.title)).width;
      it.w = Math.min(width, edge - 8);
      it.maxWidth = it.w < width ? it.w : undefined;
      const right = it.x + 12, left = it.x - 12 - it.w;
      const fitsRight = right >= 8 && right + it.w <= edge;
      const fitsLeft = left >= 8 && left + it.w <= edge;
      const x0 = fitsRight ? right : fitsLeft ? left : Math.max(8, Math.min(it.x - it.w / 2, edge - it.w));
      const x1 = x0 + it.w;
      let ly = fitsRight || fitsLeft ? it.y : it.y - h;
      for (let guard = 0; guard < items.length; guard++) {
        const hit = placed.find((b) => x0 < b[2] + 6 && b[0] < x1 + 6 && ly - h / 2 < b[3] && b[1] < ly + h / 2);
        if (!hit) break;
        ly = hit[3] + h / 2 + 1;
        if (!fitsRight && !fitsLeft && Math.abs(ly - it.y) < h) ly = it.y + h;
      }
      it.lx = x0;
      it.ly = ly;
      placed.push([x0, ly - h / 2, x1, ly + h / 2]);
    }
  }
  function cross({ x, y, n, big, lx, ly, w, maxWidth }, hot, bare) {
    const arm = hot ? 8 : 6, th = pal();
    ctx.strokeStyle = th.red; ctx.lineWidth = 1.45;
    ctx.beginPath(); ctx.moveTo(x - arm, y); ctx.lineTo(x + arm, y); ctx.moveTo(x, y - arm); ctx.lineTo(x, y + arm); ctx.stroke();
    const label = lower(n.title);
    if (!label || bare) return;
    if (Math.abs(ly - y) > 1) {
      ctx.lineWidth = 0.8; ctx.strokeStyle = th.redLine;
      const side = x <= lx ? 1 : x >= lx + w ? -1 : 0;
      const vertical = side === 0 ? Math.sign(ly - y) : 0;
      ctx.beginPath();
      ctx.moveTo(x + side * (arm + 1), y + vertical * (arm + 1));
      ctx.lineTo(side === 1 ? lx - 3 : side === -1 ? lx + w + 3 : x, ly - vertical * 8);
      ctx.stroke();
    }
    ctx.font = labelFont(big); ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.save();
    if (labelStyle === "outline") {
      ctx.lineJoin = "round"; ctx.lineWidth = 3; ctx.strokeStyle = th.labelHalo;
      if (maxWidth === undefined) ctx.strokeText(label, lx, ly);
      else ctx.strokeText(label, lx, ly, maxWidth);
    }
    if (labelStyle === "glow" && dark) {
      ctx.shadowColor = LABEL_GLOW;
      ctx.shadowBlur = 5 * DPR;
    }
    ctx.fillStyle = hot ? th.labelHot : labelInk(th);
    if (maxWidth === undefined) ctx.fillText(label, lx, ly);
    else ctx.fillText(label, lx, ly, maxWidth);
    ctx.restore();
  }

  let paused = false, lastDraw = 0;
  const WIRE_BUCKETS = 8;
  const SEG_LEN = L / 4;
  const SEG_FLOATS = (SEG_LEN + 1) * 2;
  let bucketBufs = Array.from({ length: WIRE_BUCKETS }, () => new Float32Array(256 * SEG_FLOATS));
  const bucketCounts = new Int32Array(WIRE_BUCKETS);
  const segScratch = new Float32Array(SEG_FLOATS);
  const segmentViews = Array.from({ length: SEG_FLOATS + 1 }, (_, len) => segScratch.subarray(0, len));
  const wireErrors = new WeakMap();

  // Orthographic projection can only shrink the 3D error before the screen scale is applied.
  function pointErrors(P) {
    if (wireErrors.has(P)) return wireErrors.get(P);
    const errors = new Float32Array(P.k * L);
    function split(a, b, limit) {
      if (b <= a + 1) return;
      const mid = (a + b) >> 1;
      let worst = 0;
      for (let i = a + 1; i < b; i++) {
        const t = (i - a) / (b - a);
        let dist = 0;
        for (let axis = 0; axis < 3; axis++) {
          const start = P[3 * a + axis];
          const delta = P[3 * i + axis] - start - t * (P[3 * b + axis] - start);
          dist += delta * delta;
        }
        worst = Math.max(worst, dist);
      }
      errors[mid] = Math.min(limit, worst);
      split(a, mid, errors[mid]);
      split(mid, b, errors[mid]);
    }
    for (let start = 0; start < errors.length; start += L) {
      for (let a = start; a < start + L; a += SEG_LEN) {
        const b = Math.min(a + SEG_LEN, start + L - 1);
        errors[a] = errors[b] = Infinity;
        split(a, b, Infinity);
      }
    }
    wireErrors.set(P, errors);
    return errors;
  }

  function pushBucket(b, len) {
    const off = bucketCounts[b];
    let buf = bucketBufs[b];
    if (off + len + 1 > buf.length) {
      const next = new Float32Array(Math.max(buf.length * 2, off + len + 1));
      next.set(buf);
      bucketBufs[b] = buf = next;
    }
    buf[off] = len;
    buf.set(segmentViews[len], off + 1);
    bucketCounts[b] = off + len + 1;
  }

  function draw(now) {
    if (paused) { raf = 0; return; }
    const dtScale = lastDraw ? Math.min(3, (now - lastDraw) / 16.667) : 1;
    lastDraw = now;
    const dt = dtScale * 0.016667;
    view.step(Math.min(0.034, dt));
    if (arriving && view.left < 0.13) annotate();
    const notes = notesLayout(), fit = reading() ? fitOf(view.node) : null;
    moveLayout(notes, Math.min(0.034, dt));
    // a garden always turns; an open plant first settles at its best angle, then turns, holding still
    // while the pointer is on it, a creature is caught, or you are typing
    if (fit && !drag && !fit.spin) {
      const [away, speed] = reduce ? [0, 0] : settle(view.yaw - fit.yaw, lay.turn, view.path ? view.rate : 7.4, Math.min(0.034, dt));
      view.yaw = fit.yaw + away; lay.turn = speed;
      if (!reduce && !view.path && Math.abs(away) < 0.002) { fit.spin = true; lay.idle = 0; }
    } else lay.turn = 0;
    const turning = !drag && !reduce && !caught && !creatureHeld && !hover && (!fit || (fit.spin && !typing()));
    lay.idle = turning ? Math.min(1, lay.idle + 0.02 * dtScale) : 0;
    view.yaw += 0.0012 * dtScale * lay.idle;
    const project = projector(view, lay.cx, lay.cy, lay.S);
    const layers = view.layers(now), settled = !view.path && !view.fade;
    const front = view.path && view.u > 0.45 ? 1 : 0; // the layer that hover and clicks act on

    const th = pal();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H);
    if (stackedPreview()) {
      lay.previewCut = stackedCut();
      lay.previewFade = 1;
    } else {
      lay.previewFade = stacked && !reading() ? lay.previewFade * (reduce ? 0 : 0.88) : 0;
    }
    lay.dim += ((notes ? 1 : 0) - lay.dim) * (reduce ? 1 : Math.min(1, 0.15 * dtScale));
    for (const ly of layers) if (ly.alpha > 0.01) {
      floor(project, ly, 1 - 0.55 * Math.max(lay.dim, lay.previewFade, isGarden(ly.node) ? 0 : 1));
      for (const pl of scene(ly.node).plots) plot(project, ly, pl);
    }
    // Fade the ground before it reaches the reader.
    const open = (ly) => (isGarden(ly.node) ? 0 : 1), shade = view.path ? open(layers[0]) + (open(layers[1]) - open(layers[0])) * ramp(0.1, 0.8, view.u) : open(layers[0]);
    if (shade > 0.01) {
      const cut = stacked ? H * 0.42 - 8 : W * 0.44 - 24;
      const fade = stacked ? ctx.createLinearGradient(0, cut - 40, 0, cut) : ctx.createLinearGradient(cut - 60, 0, cut, 0);
      fade.addColorStop(0, th.bgFade0); fade.addColorStop(1, th.bg);
      ctx.fillStyle = fade; ctx.globalAlpha = shade;
      if (stacked) ctx.fillRect(0, cut - 40, W, H - cut + 40); else ctx.fillRect(cut - 60, 0, W - cut + 60, H);
      ctx.globalAlpha = 1;
    }

    wctx.lineJoin = "round"; wctx.lineCap = "round";
    for (const [n, h] of heat) if (n !== hover && h < 0.02) heat.delete(n); else heat.set(n, h + ((n === hover ? 1 : 0) - h) * (reduce ? 1 : Math.min(1, 0.3 * dtScale)));
    if (hover && !heat.has(hover)) heat.set(hover, reduce ? 1 : 0.3);
    // Opening a plant from its garden: it is one plant in both layers, drawn once.
    const shared = view.path && isGarden(view.outer) && !isGarden(view.inner) ? view.inner : null;
    for (const ly of layers) {
      const groups = ly.groups = new Map(); // bounding boxes of each top-level concept, for labels and taps
      for (const pl of scene(ly.node).plants) {
        if (pl.node === shared && ly.node !== shared && !pl.nested) continue;
        const [grown, strength] = growth(pl, ly);
        if (strength < 0.01 && !(pl.crosses && glides.some((g) => !g.to))) continue;
        const shape = figure(pl.node), P = live(shape, now), s = pl.s * ly.scale;
        const ox = pl.pos[0] * ly.scale + ly.off[0], oy = pl.pos[1] * ly.scale + ly.off[1], oz = pl.pos[2] * ly.scale + ly.off[2];
        const lit = pl.crosses ? 0 : heat.get(pl.top) || 0;
        const base = pl.nested ? 0.8 : 1;
        const order = grown < 1 ? starts(shape) : null;
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        const plain = pl.nested ? 0.75 : 0.9;
        wctx.lineWidth = plain + (1.2 - plain) * lit;
        {
          bucketCounts.fill(0);
          const errors = P === shape ? pointErrors(P) : null;
          const toleranceSq = (0.2 / (s * lay.S)) ** 2;
          const invScale = 1 / Math.max(0.2, s), middle = project(ox, oy, oz, tmp)[2];
          for (let k = 0; k < P.k; k++) for (let seg = 0; seg < 4; seg++) {
            const i0 = k * L + seg * SEG_LEN, i1 = Math.min(k * L + L - 1, i0 + SEG_LEN);
            let from = i0, to = i1;
            if (order) {
              const part = Math.round(clamp01((grown * (1 + STRAND_TIME) - order.at[k]) / STRAND_TIME) * (L - 1));
              if (order.flip[k]) from = Math.max(i0, k * L + L - 1 - part); else to = Math.min(i1, k * L + part);
            }
            let zsum = 0, sp = 0;
            for (let i = i0; i <= i1; i++) {
              project(P[i * 3] * s + ox, P[i * 3 + 1] * s + oy, P[i * 3 + 2] * s + oz, tmp);
              if (i >= from && i <= to && (!errors || errors[i] >= toleranceSq || i === from || i === to)) {
                segScratch[sp++] = tmp[0];
                segScratch[sp++] = tmp[1];
              }
              zsum += tmp[2];
              if (tmp[0] < x0) x0 = tmp[0]; if (tmp[0] > x1) x1 = tmp[0]; if (tmp[1] < y0) y0 = tmp[1]; if (tmp[1] > y1) y1 = tmp[1];
            }
            if (from >= to) continue;
            const z = (zsum / (i1 - i0 + 1) - middle) * invScale;
            const normZ = Math.max(-1, Math.min(1, z));
            const bucket = Math.min(WIRE_BUCKETS - 1, Math.max(0, Math.floor(((normZ + 1) * 0.5) * WIRE_BUCKETS)));
            pushBucket(bucket, sp);
          }
          for (let b = 0; b < WIRE_BUCKETS; b++) {
            const count = bucketCounts[b];
            if (!count) continue;
            const buf = bucketBufs[b];
            const midZ = -1 + ((b + 0.5) / WIRE_BUCKETS) * 2;
            wctx.beginPath();
            for (let pos = 0; pos < count;) {
              const len = buf[pos++];
              wctx.moveTo(buf[pos], buf[pos + 1]);
              for (let p = 2; p < len; p += 2) wctx.lineTo(buf[pos + p], buf[pos + p + 1]);
              pos += len;
            }
            wctx.strokeStyle = `rgba(${th.wire},${(strength * base * (th.wireBase + th.wireDepth * midZ + (th.wireLit - th.wireBase - th.wireDepth * midZ) * lit)).toFixed(3)})`;
            wctx.stroke();
          }
        }
        if (P.dots && P.dots.length) {
          const dots = P.dots;
          const phase = reduce ? 0 : now * 0.0009;
          const dotAlpha = strength * base * (0.78 + (th.wireLit - 0.78) * lit);
          const scaleK = Math.max(0.45, Math.min(1.6, s * 0.85));
          const glows = [];
          wctx.fillStyle = `rgba(${th.wire},${dotAlpha.toFixed(3)})`;
          wctx.beginPath();
          for (let di = 0; di < dots.length; di += 5) {
            if (P.glow && dots[di + 3] <= 0.03) continue;
            const out = order ? clamp01((grown * (1 + STRAND_TIME) - (dots[di + 1] - order.low) / order.span) / STRAND_TIME * 2 - 1) : 1;
            if (!out) continue;
            const drift = reduce || P.glow ? 0 : Math.sin(phase + di * 0.37) * 0.012;
            project(dots[di] * s + ox, (dots[di + 1] + drift) * s + oy, dots[di + 2] * s + oz, tmp);
            const r = Math.max(P.glow ? 0.3 : 0.75, dots[di + 3] * scaleK) * out;
            if (P.glow && P.glow[di / 5] > 0.02) glows.push(tmp[0], tmp[1], r, P.glow[di / 5]);
            wctx.moveTo(tmp[0] + r, tmp[1]);
            wctx.arc(tmp[0], tmp[1], r, 0, Math.PI * 2);
          }
          wctx.fill();
          for (let gi = 0; gi < glows.length; gi += 4) {
            const [gx, gy, r, k] = glows.slice(gi, gi + 4), halo = r * 5 + 3, g = wctx.createRadialGradient(gx, gy, 0, gx, gy, halo);
            g.addColorStop(0, `rgba(${th.wire},${(0.4 * k * strength).toFixed(3)})`);
            g.addColorStop(1, `rgba(${th.wire},0)`);
            wctx.fillStyle = g;
            wctx.fillRect(gx - halo, gy - halo, 2 * halo, 2 * halo);
          }
        }
        const g = groups.get(pl.top) || { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity, pl: null, s, ox, oy, oz };
        g.x0 = Math.min(g.x0, x0); g.y0 = Math.min(g.y0, y0); g.x1 = Math.max(g.x1, x1); g.y1 = Math.max(g.y1, y1);
        if (!pl.nested && pl.node === pl.top) Object.assign(g, { pl, s, ox, oy, oz });
        groups.set(pl.top, g);
        if (pl.node === shared && ly.node === shared) layers[0].groups.set(shared, { ...g, pl: scene(view.outer).plants.find((p) => p.node === shared && !p.nested) });
      }
    }
    const main = layers[layers.length > 1 && layers[1].node === view.node ? 1 : 0];
    lastGroups = main.groups;
    drawFauna(now, main, project, settled);

    // Red crosses: one per plant or plot in a garden; on a single plant, one per concept inside it.
    targets = []; drawn = [];
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    layers.forEach((ly, layer) => {
    const items = [];
    if (ly.labels > 0.01 || layer === front || glides.some((g) => !g.to)) for (const [top, g] of ly.groups) {
      if (g.pl && g.pl.crosses) {
        const P = figure(top), A = anchors(top);
        for (const c of top.children) {
          const i = A.get(c.id), [x, y] = project(P[i * 3] * g.s + g.ox, P[i * 3 + 1] * g.s + g.oy, P[i * 3 + 2] * g.s + g.oz, [0, 0, 0]);
          items.push({ n: c, x, y, big: false, plant: g });
        }
      } else {
        // label each plant or mini garden once, above its highest point
        let x, y;
        if (g.pl) { const P = figure(top), i = P.top; [x, y] = project(P[i * 3] * g.s + g.ox, P[i * 3 + 1] * g.s + g.oy, P[i * 3 + 2] * g.s + g.oz, [0, 0, 0]); y = Math.min(y, g.y0) - 8; }
        else { x = (g.x0 + g.x1) / 2; y = g.y0 - 10; }
        items.push({ n: top, x, y, big: true, box: g });
      }
    }
    placeLabels(items, notes, !isGarden(ly.node));
    // places only passed through on the way keep their labels hidden
    if (view.path && ly.node !== view.path[0] && ly.node !== view.node) ly.labels *= Math.max(0, 1 - (now - setOff) / 150);
    ctx.globalAlpha = ly.labels;
    for (const it of items) {
      it.alpha = ly.labels; drawn.push(it);
      if (ly.labels > 0.01) cross(it, hover === it.n, glides.some((g) => !g.gone && g.n === it.n));
      if (layer === front) targets.push({ n: it.n, x: it.x, y: it.y, r: small ? 30 : it.big ? 22 : 20, box: it.box, plant: it.plant, label: [it.lx - 4, it.ly - 12, it.lx + it.w + 4, it.ly + 12] });
    }
    ctx.globalAlpha = 1;
    });
    drawGlides(now);
    if (lay.previewFade > 0.01) {
      const cut = lay.previewCut, fade = ctx.createLinearGradient(0, cut - 40, 0, cut);
      fade.addColorStop(0, th.bgFade0); fade.addColorStop(1, th.bg);
      ctx.globalAlpha = lay.previewFade;
      ctx.fillStyle = fade;
      ctx.fillRect(0, cut - 40, W, H - cut + 40);
      ctx.globalAlpha = 1;
    }
    raf = requestAnimationFrame(draw);
  }

  /* ---------------- fauna: creatures and connectors carry each connection between related concepts ---------------- */
  // Connectors draw every mark in the garden's wire colour, keeping each mark's own transparency.
  const inked = (ctx, rgb) => new Proxy(ctx, {
    get: (target, key) => { const value = target[key]; return typeof value === "function" ? value.bind(target) : value; },
    set: (target, key, value) => {
      if (key === "strokeStyle" || key === "fillStyle") {
        const text = String(value), parts = text.match(/[\d.]+/g) || [];
        value = `rgba(${rgb},${!text.startsWith("#") && parts.length > 3 ? parts[3] : 1})`;
      }
      target[key] = value;
      return true;
    },
  });
// A connection is carried by something that belongs with the plants it joins: water beside sea life, bees and butterflies among flowers.
  const HABITATS = [
    { carriers: ["ebb-channel", "skipping", "process-braided-meltwater"], species: ["anemone", "creature-bell-jelly", "creature-kettle-crab", "creature-reef-loom", "creature-tide-ray", "mono-tufa-spring"] },
    { carriers: ["dragonfly", "skipping", "process-braided-meltwater"], species: ["axolotl", "sporeFountain"] },
    { carriers: ["butterfly", "bee", "bird"], species: ["artichoke", "chrysanthemum", "crownImperial", "dandelion", "foxglove", "hogweed", "lily", "passionflower", "sunflower"] },
    { carriers: ["firefly", "moth"], species: ["creature-button-snail", "fern", "filter-fungus", "horsetail", "mushroom"] },
    { carriers: ["bird", "moth"], species: [] },
  ];
  const habitat = (n) => { const i = HABITATS.findIndex((h) => h.species.includes(speciesOf(n))); return i < 0 ? HABITATS.length - 1 : i; };
  // The plant a concept is seen as in this view: its own, or the one it sits inside.
  function seenAs(id, ly) {
    const sc = scene(ly.node);
    for (let n = byId[id]; n && n !== ly.node; n = byId[n.parent]) if (sc.plants.some((pl) => pl.node === n)) return n;
    return ly.node;
  }
  function carrier(a, b, ly) {
    const ends = reading() ? [view.node] : [seenAs(a, ly), seenAs(b, ly)];
    const { carriers } = HABITATS[Math.min(...ends.map(habitat))];
    return carriers[hash([a, b].sort().join("|")) % carriers.length];
  }
  const waterConnectors = new Set(["ebb-channel", "process-braided-meltwater"]);
  let fauna = [], faunaNode = null, nextSpawn = 0, nextPair = 0;
  // While one concept is open, a connection crosses at most once a minute.
  const READING_PAUSE = 60000;
  let nextReadingSpawn = 0;

  // Where a concept is on screen in the settled garden: its plant's crown, its leaf on a plant, or its plot.
  function spot(id, ly, project) {
    const sc = scene(ly.node), W3 = (pl, i) => {
      const P = figure(pl.node), s = pl.s * ly.scale;
      return project(P[i * 3] * s + pl.pos[0] * ly.scale + ly.off[0], P[i * 3 + 1] * s + pl.pos[1] * ly.scale + ly.off[1], P[i * 3 + 2] * s + pl.pos[2] * ly.scale + ly.off[2], [0, 0, 0]);
    };
    for (let n = byId[id]; n && n !== ly.node; n = byId[n.parent]) {
      const own = sc.plants.find((pl) => pl.node === n);
      if (own) return W3(own, figure(n).top);
      const host = sc.plants.find((pl) => pl.node.id === n.parent && !pl.representative);
      if (host) { const i = anchors(host.node).get(n.id); if (i != null) return W3(host, i); }
      const plot = sc.plots.find((pt) => pt.node === n);
      if (plot) return project(plot.pos[0] * ly.scale + ly.off[0], (plot.pos[1] + 0.25) * ly.scale + ly.off[1], plot.pos[2] * ly.scale + ly.off[2], [0, 0, 0]);
    }
    return null;
  }

  function spawn(now, ly, project) {
    const n = view.node, pairs = [];
    if (reading()) {
      // from the plant's crown to the connection in the text, or back, by the connection's direction
      const g = [...lastGroups.values()][0];
      if (!g) return;
      n.links.forEach((l) => {
        const crown = (_, project) => { const g = lastGroups.get(n); if (!g) return null; const P = figure(n), i = P.top; return project(P[i * 3] * g.s + g.ox, P[i * 3 + 1] * g.s + g.oy, P[i * 3 + 2] * g.s + g.oz, [0, 0, 0]); };
        const item = () => {
          const b = $("r-connections").querySelector(`[data-id="${l.id}"]`); if (!b) return null;
          const r = b.closest("li").getBoundingClientRect(), box = $("r-scroll").getBoundingClientRect(), y = r.top + r.height / 2;
          return r.width && y > box.top && y < box.bottom ? [r.left - 16, y] : null; // only while scrolled into view
        };
        pairs.push(l.dir === "out" ? [crown, item, n.id, l.id] : [item, crown, l.id, n.id]);
      });
    } else {
      const inside = new Set(subtree(n).map((m) => m.id));
      for (const a of inside) for (const l of byId[a].links) if (l.dir === "out" && inside.has(l.id)) {
        const A = (layer, p) => spot(a, layer, p), B = (layer, p) => spot(l.id, layer, p);
        const pa = A(ly, project), pb = B(ly, project);
        if (pa && pb && Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) > 12) pairs.push([A, B, a, l.id]);
      }
    }
    if (!pairs.length) return;
    const [from, to, a, b] = pairs[nextPair++ % pairs.length];
    const kind = carrier(a, b, ly);
    const dur = CONNECTORS.includes(kind) ? connectorTiming(kind, [0, 0], [1, 0], 0).seconds * 1000 : 4200 + Math.random() * 2600;
    const source = reading() ? n : byId[a];
    creatureButton.setAttribute("aria-label", "Show connections: " + source.links.map(l => byId[l.id].title).join(", "));
    fauna.push({ from, to, source, kind, t0: now, dur, seed: Math.random() * 1000, side: Math.random() < 0.5 ? -1 : 1 });
  }

  let caught = null, lastFrame = 0, activeCreature = null;
  const creatureButton = $("creature");
  let creatureHeld = false;
  const holdCreature = (e) => { creatureHeld = e.type === "pointerenter" || e.type === "focus"; };
  for (const event of ["pointerenter", "pointerleave", "focus", "blur"]) on(creatureButton, event, holdCreature);
  on(creatureButton, "click", () => {
    if (!activeCreature) return;
    if (activeCreature === caught) release(); else catchCreature(activeCreature);
  });
  function drawFauna(now, ly, project, settled) {
    const dt = now - (lastFrame || now); lastFrame = now;
    activeCreature = null;

    if (faunaNode !== view.node || !settled) { if (faunaNode !== view.node) { fauna = []; nextPair = 0; creatureHeld = false; release(); } faunaNode = view.node; nextSpawn = Math.max(nextSpawn, now + 1400); if (!settled) { creatureButton.hidden = true; return; } }
    const held = caught || ((creatureHeld || reduce) && fauna[0]);
    if (held) held.t0 += dt;
    if (now > nextSpawn && !fauna.length && !(reading() && now < nextReadingSpawn)) {
      spawn(now, ly, project);
      nextSpawn = now + 7000 + Math.random() * 8000;
      if (reading() && fauna.length) nextReadingSpawn = now + READING_PAUSE;
    }
    fauna = fauna.filter((c) => now - c.t0 < c.dur);
    for (const c of fauna) {
      const A = c.from(ly, project), B = c.to(ly, project);
      if (!A || !B) continue;
      if (CONNECTORS.includes(c.kind)) {
        const time = reduce ? c.dur * 0.0006 : (now - c.t0) / 1000, thf = pal();
        const env = reduce || c === caught ? 1 : Math.max(0, Math.min(1, (now - c.t0) / 400, (c.t0 + c.dur - now) / 400));
        const k = waterConnectors.has(c.kind) ? 1.3 : 1.8, a = [A[0] / k, A[1] / k], b = [B[0] / k, B[1] / k];
        wctx.save(); wctx.globalAlpha = env; wctx.scale(k, k);
        drawConnector(inked(wctx, thf.wire), c.kind, a, b, time, { fauna: thf.wire, wake: thf.wire });
        wctx.restore();
        const at = connectorTiming(c.kind, a, b, time).at, x = at[0] * k, y = at[1] * k;
        c.x = x; c.y = y;
        if (c === caught) {
          const [bx, by] = bloomPosition(x, y);
          $("bloom").style.transform = `translate(${bx}px, ${by}px)`;
        }
        if (env > 0.25 && x > 10 && x < W - 10 && y > 10 && y < H - 10) {
          activeCreature = c;
          creatureButton.dataset.kind = c.kind;
          creatureButton.style.transform = `translate(${x}px, ${y}px)`;
        }
        continue;
      }
      const u = reduce ? 0.5 : (now - c.t0) / c.dur;
      let e = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
      if (c.kind === "dragonfly") { const k = Math.min(3, Math.floor(u * 4)), f = u * 4 - k; e = (k + (f < 0.45 ? 0 : 1 - Math.pow(1 - (f - 0.45) / 0.55, 3))) / 4; } // hovers, then darts
      const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
      const lift = Math.min(160, Math.max(32, 0.35 * d)), C = [(A[0] + B[0]) / 2 + nx * c.side * 0.2 * d, (A[1] + B[1]) / 2 - lift];
      const at = (t) => {
        const q = 1 - t; let x = q * q * A[0] + 2 * q * t * C[0] + t * t * B[0], y = q * q * A[1] + 2 * q * t * C[1] + t * t * B[1];
        const w = c.kind === "bee" ? 5 * Math.sin(t * 46 + c.seed) : c.kind === "butterfly" || c.kind === "moth" ? 9 * Math.sin(t * 15 + c.seed) : c.kind === "firefly" ? 14 * Math.sin(t * 7 + c.seed) : 0;
        return [x + nx * w, y + ny * w + (c.kind === "butterfly" ? 4 * Math.sin(t * 31 + c.seed) : c.kind === "firefly" ? 6 * Math.sin(t * 11 + c.seed) : 0)];
      };
      const env = reduce || c === caught ? 1 : Math.min(1, u / 0.12, (1 - u) / 0.12), thf = pal();
      // the connection it carries: a faint dotted wake behind it
      wctx.fillStyle = `rgba(${thf.wire},${0.53 * env})`;
      wctx.beginPath();
      for (let k = 0; k <= 23; k++) { const [x, y] = at((k / 23) * e); wctx.moveTo(x + 0.65, y); wctx.arc(x, y, 0.65, 0, Math.PI * 2); }
      wctx.fill();
      const t = reduce ? 1 : now / 1000 + c.seed, hover = c.kind === "dragonfly" ? 1.5 * Math.sin(t * 9) : 0;
      let [x, y] = at(e); y += hover;
      const [x2, y2] = at(Math.min(1, e + 0.01)), th = Math.atan2(y2 + hover - y, x2 - x);
      c.x = x; c.y = y;
      if (c === caught) {
        const [bx, by] = bloomPosition(x, y);
        $("bloom").style.transform = `translate(${bx}px, ${by}px)`;
      }
      if (env > 0.25 && x > 10 && x < W - 10 && y > 10 && y < H - 10) {
        activeCreature = c;
        creatureButton.dataset.kind = c.kind;
        creatureButton.style.transform = `translate(${x}px, ${y}px)`;
      }
      wctx.save(); wctx.translate(x, y); wctx.rotate(th); wctx.scale(1.6, 1.6);
      wctx.strokeStyle = `rgba(${thf.fauna},${thf.faunaK * env})`; wctx.lineWidth = 0.7;
      wctx.beginPath();
      if (c.kind === "bird" || c.kind === "butterfly" || c.kind === "moth") {
        // the same bird and butterflies as the iPhone garden
        wctx.scale(0.8, 0.8); wctx.lineWidth = 0.9 / 1.28; wctx.strokeStyle = `rgba(${thf.wire},${env})`;
        const flutter = 0.44 + 0.56 * Math.abs(Math.sin(t * (c.kind === "bird" ? 17 : 24)));
        wctx.moveTo(-5.5, 0); wctx.lineTo(4.5, 0);
        for (const sd of [-1, 1]) {
          if (c.kind === "bird") {
            wctx.moveTo(2.8, 0);
            wctx.quadraticCurveTo(3, sd * 5 * flutter, -4.8, sd * 10 * flutter);
            wctx.quadraticCurveTo(-5, sd * 5 * flutter, -2, sd * 1.6);
          } else for (const [bx, radius] of [[2, 5.5], [-2.5, 4.1]]) {
            wctx.moveTo(bx, 0);
            wctx.quadraticCurveTo(bx + 5.8, sd * radius * flutter, bx - 2.4, sd * radius * flutter * 1.7);
            wctx.quadraticCurveTo(bx - 6, sd * radius * flutter, bx, 0);
          }
        }
      } else if (c.kind === "dragonfly") {
        // a long thin tail, and two pairs of narrow wings that blur as they beat
        wctx.moveTo(-9, 0); wctx.lineTo(2, 0);
        wctx.moveTo(3.6, 0); wctx.arc(2.8, 0, 0.8, 0, Math.PI * 2);
        const f = 0.55 + 0.45 * Math.abs(Math.sin(t * 70));
        for (const sd of [-1, 1]) for (const [bx, ang] of [[1.2, 0.4], [-0.4, -0.35]]) {
          const len = 4.6 * f, cx = bx + Math.sin(ang) * len, cy = sd * Math.cos(ang) * len, rot = -sd * ang;
          wctx.moveTo(cx + Math.cos(rot) * 1.0, cy + Math.sin(rot) * 1.0); wctx.ellipse(cx, cy, 1.0, len, rot, 0, Math.PI * 2);
        }
      } else if (c.kind === "firefly") {
        // a small body under a slow pulse of light
        const glow = (0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * 2.6)), 2)) * env, g = wctx.createRadialGradient(-1.5, 0, 0, -1.5, 0, 7);
        g.addColorStop(0, `rgba(${thf.firefly},${thf.fireflyK * glow})`); g.addColorStop(1, `rgba(${thf.firefly},0)`);
        wctx.fillStyle = g; wctx.fillRect(-9, -8, 15, 16);
        wctx.moveTo(2, 0); wctx.ellipse(0, 0, 2, 0.9, 0, 0, Math.PI * 2);
        const f = 0.4 + 0.6 * Math.abs(Math.sin(t * 40));
        for (const sd of [-1, 1]) { wctx.moveTo(0.5, sd * 0.6); wctx.lineTo(-1.5, sd * (0.6 + 2.6 * f)); }
      } else if (c.kind === "bee") {
        wctx.arc(0, 0, 1.6, 0, Math.PI * 2);
        const f = 0.4 + 0.6 * Math.abs(Math.sin(t * 60));
        for (const sd of [-1, 1]) { wctx.moveTo(0.6 + 1.6, sd * 2.6 * f); wctx.ellipse(0.6, sd * 2.6 * f, 1.6, 1.6 * f + 0.2, 0, 0, Math.PI * 2); }
      } else {
        const f = 0.15 + 0.85 * Math.abs(Math.sin(t * (c.kind === "moth" ? 13 : 9))), big = c.kind === "moth" ? 0.8 : 1;
        wctx.moveTo(-3, 0); wctx.lineTo(3, 0);
        for (const sd of [-1, 1]) {
          wctx.moveTo(1.2 + 3.4 * big, sd * 3.4 * f * big); wctx.ellipse(1.2, sd * 3.4 * f * big, 3.4 * big, 3.4 * f * big + 0.2, 0, 0, Math.PI * 2);
          wctx.moveTo(-1.8 + 2.4 * big, sd * 2.4 * f * big); wctx.ellipse(-1.8, sd * 2.4 * f * big, 2.4 * big, 2.4 * f * big + 0.2, 0, 0, Math.PI * 2);
        }
      }
      wctx.stroke(); wctx.restore();
    }
    creatureButton.hidden = !activeCreature;
  }

  const bloomPosition = (x, y) => [
    Math.min(W - Math.min(275, W * 0.44), Math.max(Math.min(275, W * 0.44), x)),
    Math.min(H - 112, Math.max(112, y)),
  ];
  function catchCreature(c) {
    release(true);
    const links = c.source.links.filter(l => l.id !== c.source.id && byId[l.id]);
    if (!links.length) return;
    caught = c;
    const n = links.length, r = small ? 58 : 74;
    const labels = links.map(l => relation(l.type, l.dir === "out"));
    const shared = labels.every(label => label === labels[0]);
    const el = $("bloom");
    el.innerHTML = `<div class="hush"></div><div class="ring"></div>`
      + (shared ? `<span class="bloom-relation">${labels[0]}</span>` : "")
      + links.map(({ id }, i) => {
        const a = (small ? -Math.PI / 2 : Math.PI) + (i / n) * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r, left = Math.cos(a) < -0.3, mid = Math.abs(Math.cos(a)) <= 0.3;
        const label = shared ? "" : `<span class="link-type">${labels[i]}</span>`;
        return `<button type="button" class="opt${left ? " left" : ""}" data-id="${id}" style="--x:${x.toFixed(1)}px;--y:${y.toFixed(1)}px;--ax:${left ? "-100%" : mid ? "-50%" : "0%"};--d:${(0.08 * i).toFixed(2)}s">${label}${esc(lower(byId[id].title))}</button>`;
      }).join("");
    const [x, y] = bloomPosition(c.x, c.y);
    el.style.transform = `translate(${x}px, ${y}px)`;
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("open")));
  }
  function release(now) {
    if (!caught) return;
    caught = null;
    const el = $("bloom");
    el.classList.remove("open");
    clearTimeout(release.t);
    if (now) el.innerHTML = ""; else release.t = setTimeout(() => { if (!caught) el.innerHTML = ""; }, 600);
  }
  const creatureAt = (x, y) => fauna.find((c) => c.x != null && Math.hypot(c.x - x, c.y - y) < (small ? 26 : 20));
  on($("bloom"), "click", (e) => { if (e.target.closest("[data-id]")) release(); });
  // creatures fly over the text too: catch them there unless the click lands on something to use
  on(reader, "pointerdown", (e) => {
    if (e.target.closest("a, button, input, select, [contenteditable]")) return;
    const c = creatureAt(e.clientX, e.clientY);
    if (c) {
      e.preventDefault();
      if (c === caught) release(); else catchCreature(c);
    } else if (caught) release();
  });

  /* ---------------- input ---------------- */
  let hover = null, drag = null, tapped = { x: 0, y: 0, t: -1e9 };
  const pick = (x, y) => {
    if (stackedPreview() && y >= stackedCut()) return null;
    let best = null, bd = Infinity;
    for (const t of targets) { const d = Math.hypot(t.x - x, t.y - y); if (d < t.r && d < bd) { bd = d; best = t.n; } }
    if (best) return best;
    const inside = (b, pad) => b && x > b[0] - pad && x < b[2] + pad && y > b[1] - pad && y < b[3] + pad;
    for (const t of targets) if (inside(t.label, 2)) return t.n;
    for (const t of targets) if (t.box && inside([t.box.x0, t.box.y0, t.box.x1, t.box.y1], 8)) return t.n;
    // anywhere on a plant in the reading view: the leaf nearest the pointer
    for (const t of targets) if (t.plant && inside([t.plant.x0, t.plant.y0, t.plant.x1, t.plant.y1], 12)) {
      const d = Math.hypot(t.x - x, t.y - y); if (d < bd) { bd = d; best = t.n; }
    }
    return best;
  };
  on(cv, "pointerdown", (e) => {
    clearTimeout(dwell.t);
    drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, moved: 0 };
    cv.setPointerCapture(e.pointerId);
  });
  on(cv, "pointermove", (e) => {
    if (drag) {
      const dx = e.clientX - drag.x;
      drag.moved = Math.max(drag.moved, Math.hypot(dx, e.clientY - drag.y));
      view.yaw = drag.yaw + dx * 0.008;
      return;
    }
    hover = pick(e.clientX, e.clientY); keyPick = null; markSel(); dwell(hover); cv.style.cursor = hover || creatureAt(e.clientX, e.clientY) ? "pointer" : "grab";
  });
  on(cv, "pointerleave", () => clearTimeout(dwell.t));
  on(cv, "pointercancel", () => { drag = null; });
  on(cv, "pointerup", (e) => {
    const moved = drag?.moved ?? 0; drag = null;
    if (moved >= 5 && reading()) fitOf(view.node).spin = true; // keep the user's angle and turn on from there
    if (moved < 5) {
      if (now() - tapped.t < 350 && Math.hypot(e.clientX - tapped.x, e.clientY - tapped.y) < 10) return; // the second half of a double click
      const c = creatureAt(e.clientX, e.clientY);
      if (c) return c === caught ? release() : catchCreature(c);
      const n = pick(e.clientX, e.clientY);
      if (!n) closeNotes();
      if (caught) release();
      else if (n) { tapped = { x: e.clientX, y: e.clientY, t: now() }; go(n, [e.clientX, e.clientY]); }
    }
  });

  on(window, "resize", resize);
  if (camera && byId[camera.id]) view.set(byId[camera.id]);
  resize(); annotate();
  const start = !camera && byId[location.hash.slice(1)];
  if (start && start !== root) {
    const chain = []; for (let p = start; p && p !== root; p = byId[p.parent]) chain.unshift(p);
    chain.forEach((n, i) => setTimeout(() => go(n), 700 + i * 1300));
  }
  const setPaused = (next) => {
    const want = Boolean(next) || document.hidden;
    if (want === paused) return;
    paused = want;
    if (paused) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (!raf && !signal.aborted) {
      lastDraw = lastFrame = 0;
      raf = requestAnimationFrame(draw);
    }
  };
  let externalPause = false;
  on(document, "visibilitychange", () => setPaused(externalPause));
  if (!document.hidden) raf = requestAnimationFrame(draw);

  const stop = () => {
    store.flush();
    controller.abort();
    cancelAnimationFrame(raf);
    raf = 0;
    for (const id of timers) clearTimeout(id);
  };
  return Object.assign(stop, {
    camera: () => ({ id: view.node.id, yaw: view.yaw }),
    find: openFind,
    setPaused: (value) => { externalPause = Boolean(value); setPaused(externalPause); },
  });
}
