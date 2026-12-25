import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeCompiler } from '@myriaddreamin/typst-ts-node-compiler';
import { planLines } from './good-rag/index.mjs';

// Let Typst decide which calls are active, retaining scope and counters across figures.
const htmlBlock = `#let html(file) = {
  pagebreak(weak: true)
  context [#metadata((here().page(), file)) <blog-html-figure>]
  box(width: 1pt, height: 1pt)
  pagebreak(weak: true)
}
`;

function interleaveFigures(svg, figures, load) {
  if (!figures.size) return `<div class="typst-document">${svg}</div>`;
  // The compiler emits one translated group per page, with shared glyph definitions.
  const pages = [...svg.matchAll(/<g class="typst-page" [^>]*data-page-width="([\d.]+)" data-page-height="([\d.]+)"[^>]*>/g)];
  if (!pages.length || [...figures.keys()].some(page => !pages[page - 1])) {
    throw new Error('Could not locate the HTML figures in the compiled document.');
  }
  const start = svg.indexOf('>') + 1;
  const header = svg.slice(0, start);
  let definitions = svg.slice(start, pages[0].index);
  return pages.map((page, index) => {
    if (figures.has(index + 1)) return load(figures.get(index + 1));
    const [, width, height] = page;
    const tag = header.replace(/viewBox="[^"]*"/, `viewBox="0 0 ${width} ${height}"`)
      .replace(/(width|height)="[^"]*"/g, (_, axis) => `${axis}="${axis === 'width' ? width : height}"`);
    const group = svg.slice(page.index, pages[index + 1]?.index ?? svg.lastIndexOf('</svg>'))
      .replace(/ transform="translate\([^)]+\)"/, '');
    const fragment = `<div class="typst-document">${tag}${definitions}${group}</svg></div>`;
    definitions = '';
    return fragment;
  }).join('');
}

export function createTypstRenderer(directory, { fontDirectory } = {}) {
  const workspace = path.resolve(directory);
  const fontPaths = [fileURLToPath(new URL('../public/fonts/personal-sans', import.meta.url)), fileURLToPath(new URL('../public/fonts/inter', import.meta.url)), fontDirectory].filter((directory) => directory && fs.existsSync(directory));
  const compiler = NodeCompiler.create({ workspace, fontArgs: [{ fontPaths }] });
  const main = path.join(workspace, '.preview.typ');
  compiler.mapShadow(path.join(workspace, '.good-rag.typ'), fs.readFileSync(new URL('./good-rag/good-rag.typ', import.meta.url)));
  const loadFigure = (name) => {
    const localFile = (name, directory = workspace) => {
      const file = path.resolve(directory, name);
      if (!file.startsWith(workspace + path.sep) || !fs.realpathSync(file).startsWith(fs.realpathSync(workspace) + path.sep)) {
        throw new Error('HTML include: keep files inside the post folder.');
      }
      return file;
    };
    const file = localFile(name);
    const figure = fs.readFileSync(file, 'utf8').replace(/(<img\b[^>]*?\ssrc\s*=\s*)(["'])([^"']+)\2/gi, (match, prefix, quote, source) => {
      if (/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(source)) return match;
      const image = localFile(decodeURIComponent(source), path.dirname(file));
      const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif' }[path.extname(image).toLowerCase()];
      if (!mime) throw new Error('HTML include: choose a supported image format.');
      return `${prefix}${quote}data:${mime};base64,${fs.readFileSync(image).toString('base64')}${quote}`;
    });
    return `<div class="typst-html" style="margin:28px 0;font:inherit;color:inherit">${figure}</div>`;
  };
  return (source, { width = 600, article = false } = {}) => {
    if (typeof source !== 'string') throw new Error('Typst source must be text.');
    const pixels = Math.min(1200, Math.max(240, Math.round(Number(width) || 600)));
    const fonts = ['Personal Sans', 'Inter', 'Libertinus Serif'];
    if (/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(source)) fonts.push('Hiragino Sans', 'Noto Sans CJK JP');
    if (/\p{Script=Han}/u.test(source)) fonts.push('PingFang SC', 'Noto Sans CJK SC');
    if (/\p{Script=Hangul}/u.test(source)) fonts.push('Apple SD Gothic Neo', 'AppleGothic', 'Noto Sans CJK KR', 'Noto Sans KR');
    if (/\p{Script=Devanagari}/u.test(source)) fonts.push('Kohinoor Devanagari', 'Devanagari Sangam MN', 'Noto Sans Devanagari');
    const preamble = `#set page(width: ${pixels * 0.75}pt, height: auto, margin: 0pt, fill: none)\n#set text(font: (${fonts.map((font) => JSON.stringify(font)).join(", ")}), size: 13.5pt, fill: rgb("#333333"), hyphenate: false)\n#set par(leading: 0.9em, spacing: 2em, justify: false)\n#show heading: set block(above: 31pt, below: 15pt)\n#show heading.where(level: 2): set block(below: 18pt)\n#show link: underline.with(stroke: 0.75pt + rgb("#245880"), offset: 3.5pt)\n#show figure.caption: set text(size: 10.5pt, fill: rgb("#666666"))\n#show quote.where(block: true): it => block(inset: (left: 12pt, y: 2pt), stroke: (left: 1.5pt + rgb("#999999")), text(style: "italic", fill: rgb("#666666"), it.body))\n`;
    const files = new Set(Array.from(source.matchAll(/^[ \t]*#html\("([^"\r\n]+\.html)"\)[ \t]*$/gm), match => match[1]));
    const compile = (rag = '') => {
      compiler.mapShadow(main, Buffer.from(preamble + (files.size ? htmlBlock : '') + rag + source));
      const result = compiler.compile({ mainFilePath: main, resetRead: true });
      if (result.hasError()) {
        const error = result.takeError();
        const diagnostics = compiler.fetchDiagnostics(error);
        const messages = diagnostics.map((item) => item.message).filter(Boolean);
        throw new Error(messages.join('; ') || error.shortDiagnostics.map((item) => item.message).join('; ') || 'Invalid Typst syntax.');
      }
      return result;
    };
    const started = performance.now();
    try {
      let result;
      if (article) {
        const rag = (options) => `#import ".good-rag.typ": good-rag\n#show: good-rag${options}\n`;
        const paragraphs = compiler.query(compile(rag('')).result, { selector: '<good-rag>', field: 'value' });
        const plans = JSON.stringify(JSON.stringify(planLines(paragraphs, pixels * 0.75)));
        result = compile(rag(`.with(plans: json(bytes(${plans})), width: ${pixels * 0.75}pt)`));
      } else result = compile();
      const figures = files.size ? new Map(compiler.query(result.result, { selector: "<blog-html-figure>", field: "value" })) : new Map();
      for (const name of figures.values()) {
        if (!files.has(name)) throw new Error("HTML include: use a standalone #html call with a local HTML file.");
      }
      const html = interleaveFigures(compiler.svg(result.result), figures, loadFigure);
      return { html, compileMs: Number((performance.now() - started).toFixed(1)) };
    } catch (error) {
      throw new Error(`Typst: ${error.message}`);
    } finally {
      compiler.evictCache(10);
    }
  };
}

export function renderTypstPost(source, directory, options) {
  const render = createTypstRenderer(directory, options);
  const layouts = [['small', 360], ['medium', 520], ['large', 680]];
  return Object.fromEntries(layouts.map(([name, width]) => [name, render(source, { width, article: true }).html]));
}
