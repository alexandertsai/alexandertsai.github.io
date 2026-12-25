export type Layouts = { small: string; medium: string; large: string };

export const LAYOUT_QUERIES = [
  ["small", "(max-width: 567px)"],
  ["medium", "(min-width: 568px) and (max-width: 727px)"],
  ["large", "(min-width: 728px)"],
] as const;

type Cache = Record<string, Promise<string>>;
declare global { interface Window { __blogLayouts?: Cache } }

export function loadLayout(url: string) {
  const loaded = window.__blogLayouts ??= {};
  return loaded[url] ??= fetch(url).then((response) => {
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    return response.text();
  }).catch((error) => { delete loaded[url]; throw error; });
}

export function currentLayout(layouts: Layouts) {
  const match = LAYOUT_QUERIES.find(([, query]) => window.matchMedia(query).matches);
  return layouts[(match ?? LAYOUT_QUERIES[2])[0]];
}
