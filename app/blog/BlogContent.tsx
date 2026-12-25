"use client";

import { useLayoutEffect, useRef } from "react";
import { currentLayout, LAYOUT_QUERIES, loadLayout, type Layouts } from "./layouts";

// Runs as the page's HTML is parsed, so the article starts downloading before the site's scripts have loaded.
const BOOT = `<script>(()=>{const e=document.currentScript.parentElement,l=JSON.parse(e.dataset.layouts),q=${JSON.stringify(LAYOUT_QUERIES)},u=l[(q.find(([,m])=>matchMedia(m).matches)||q[2])[0]],c=window.__blogLayouts||(window.__blogLayouts={}),i=e.querySelector("[data-inline-layout]");if(i&&i.dataset.inlineLayout===u){e.dataset.shown=u;return}c[u]=c[u]||fetch(u).then(r=>{if(!r.ok)throw r.status;return r.text()});c[u].then(h=>{if(e.isConnected&&!e.dataset.shown){e.innerHTML=h;e.dataset.shown=u}},()=>{})})()</script>`;

export default function BlogContent({ layouts, others }: { layouts: Layouts; others: Layouts[] }) {
  const host = useRef<HTMLDivElement>(null);

  // Before the browser paints, so an article that is already loaded appears with its title.
  useLayoutEffect(() => {
    let cancelled = false;
    let idle = 0;
    const show = () => {
      const element = host.current;
      const url = currentLayout(layouts);
      if (!element || element.dataset.shown === url) return;
      element.dataset.wanted = url;
      loadLayout(url).then((markup) => {
        if (cancelled || element.dataset.wanted !== url || element.dataset.shown === url) return;
        element.innerHTML = markup;
        element.dataset.shown = url;
      }, () => { delete window.__blogLayouts?.[url]; });
    };
    show();
    // Fetch the other articles once this one is in, so moving between them shows no gap.
    loadLayout(currentLayout(layouts)).catch(() => {}).finally(() => {
      if (cancelled) return;
      idle = window.setTimeout(() => others.forEach((entry) => loadLayout(currentLayout(entry)).catch(() => {})), 300);
    });
    const lists = LAYOUT_QUERIES.map(([, query]) => window.matchMedia(query));
    lists.forEach((list) => list.addEventListener("change", show));
    return () => {
      cancelled = true;
      clearTimeout(idle);
      lists.forEach((list) => list.removeEventListener("change", show));
    };
  }, [layouts, others]);

  return <div ref={host} className="blog-content" data-layouts={JSON.stringify(layouts)} dangerouslySetInnerHTML={{ __html: BOOT }} suppressHydrationWarning />;
}
