import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { prepareContent } from './content.mjs';
import { createTypstRenderer } from './typst.mjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'website-content-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (file, text) => {
    const target = path.join(root, 'content', file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, text);
  };
  return { root, write };
}

test('post-local images work in Markdown, raw HTML, and encoded filenames', async (t) => {
  const { root, write } = fixture(t);
  write('personal/posts/2026-09-16/index.md', '![Photo](<./my photo.jpg>)\n\n<img src="./my photo.jpg" alt="Photo">');
  write('personal/posts/2026-09-16/my photo.jpg', 'image');
  const [post] = await prepareContent(root);
  assert.equal(post.date, '2026-09-16');
  assert.equal(post.html.match(/\/_content\/personal\/posts\/2026-09-16\/my%20photo.jpg/g).length, 2);
  assert.ok(fs.existsSync(path.join(root, 'public/_content/personal/posts/2026-09-16/my photo.jpg')));
});

test('Typst drafts preview locally but neither their text nor assets publish', async (t) => {
  const { root, write } = fixture(t);
  write('blog/posts/draft/index.typ', 'Hello $x^2$.');
  write('blog/posts/draft/post.json', JSON.stringify({ title: 'Draft', date: '2026-09-16', draft: true }));
  write('blog/posts/draft/photo.jpg', 'image');
  assert.equal((await prepareContent(root, { includeDrafts: true })).length, 1);
  assert.equal((await prepareContent(root)).length, 0);
  assert.ok(!fs.existsSync(path.join(root, 'public/_content/blog/posts/draft/photo.jpg')));
});

test('audio markers use the track in their own post folder', async (t) => {
  const { root, write } = fixture(t);
  write('personal/posts/2026-09-16/index.md', 'A paragraph.\n\n[tanemi]');
  write('personal/posts/2026-09-16/tanemi.mp3', 'audio');
  const [post] = await prepareContent(root);
  assert.match(post.html, /data-audio-src="\/_content\/personal\/posts\/2026-09-16\/tanemi.mp3"/);
  assert.match(post.html, /<\/p><div data-audio-control><\/div>/);
});

test('missing files, invalid Typst, and invalid dates fail the build', async (t) => {
  const { root, write } = fixture(t);
  write('blog/posts/example/index.typ', 'Hello');
  write('blog/posts/example/post.json', JSON.stringify({ title: 'Example', date: '2026-02-30' }));
  await assert.rejects(prepareContent(root), /date must be YYYY-MM-DD/);
  write('blog/posts/example/post.json', JSON.stringify({ title: 'Example', date: '2026-02-28' }));
  write('blog/posts/example/index.typ', '#image("missing.png")');
  await assert.rejects(prepareContent(root), /Typst:.*file not found/);
  write('blog/posts/example/index.typ', '#unknowncommand()');
  await assert.rejects(prepareContent(root), /Typst: unknown variable/);
});

test('post ordering and asset removal stay in sync after edits', async (t) => {
  const { root, write } = fixture(t);
  for (const [slug, date] of [['older', '2026-01-01'], ['newer', '2026-09-16']]) {
    write(`blog/posts/${slug}/index.typ`, 'Text');
    write(`blog/posts/${slug}/post.json`, JSON.stringify({ title: slug, date }));
  }
  write('blog/posts/newer/unused.png', 'image');
  assert.deepEqual((await prepareContent(root)).map((post) => post.slug), ['newer', 'older']);
  fs.unlinkSync(path.join(root, 'content/blog/posts/newer/unused.png'));
  await prepareContent(root);
  assert.ok(!fs.existsSync(path.join(root, 'public/_content/blog/posts/newer/unused.png')));
});

test('reading time follows the prose as it changes, excluding HTML figure markup', async (t) => {
  const { root, write } = fixture(t);
  write('blog/posts/example/post.json', JSON.stringify({ title: 'Example', date: '2026-10-31' }));
  write('blog/posts/example/figure.html', `<figure>${'0 1 '.repeat(1000)}</figure>`);
  write('blog/posts/example/index.typ', 'word '.repeat(750) + '\n\n#html("figure.html")');
  assert.equal((await prepareContent(root))[0].readingMinutes, 3);
  write('blog/posts/example/index.typ', 'word '.repeat(1250));
  assert.equal((await prepareContent(root))[0].readingMinutes, 5);
  write('blog/posts/example/index.typ', 'A short post.');
  assert.equal((await prepareContent(root))[0].readingMinutes, 1);
});

test('native Typst handles prose, math, show rules, tables, and subsequent edits', async (t) => {
  const { root } = await fixture(t);
  const render = createTypstRenderer(root);
  const source = '= Heading\n\n*Bold* and $alpha + beta$.\n\n#table(columns: 2, [A], [B], [1], [2])';
  const first = render(source);
  assert.match(first.html, /<svg/);
  assert.match(first.html, /foreignObject/);
  const edited = render(source + '\n\nAn edit.');
  assert.notEqual(edited.html, first.html);
  assert.throws(() => render('#unknowncommand()'), /Typst: unknown variable/);
  assert.match(render(source).html, /<svg/);
});

test('archived blog content and its media are excluded from builds', async (t) => {
  const { root } = await fixture(t);
  const archive = path.join(root, 'archive/blog/old-post');
  fs.mkdirSync(archive, { recursive: true });
  fs.writeFileSync(path.join(archive, 'index.md'), '---\ntitle: Old\ndate: 2025-01-01\n---\nArchived');
  fs.writeFileSync(path.join(archive, 'photo.png'), 'image');
  assert.deepEqual(await prepareContent(root, { includeDrafts: true }), []);
  assert.equal(fs.existsSync(path.join(root, 'public/_content/blog/posts/old-post/photo.png')), false);
});

test('HTML figures preserve Typst scope and consecutive figures in document order', (t) => {
  const { root, write } = fixture(t);
  write('blog/posts/example/first.html', '<figure>First</figure>');
  write('blog/posts/example/second.html', '<figure>Second</figure>');
  const render = createTypstRenderer(path.join(root, 'content/blog/posts/example'));
  const source = [
    '#let sentence = [After the figures.]',
    '#set heading(numbering: "1.")',
    '= Before',
    '#html("first.html")',
    '#html("second.html")',
    '= After',
    '#sentence',
  ].join('\n\n');
  for (const width of [360, 520, 680]) {
    const { html } = render(source, { width });
    assert.deepEqual([...html.matchAll(/class="typst-(document|html)"/g)].map((match) => match[1]),
      ['document', 'html', 'html', 'document']);
    const [before, after] = html.split('<figure>First</figure>');
    assert.match(before, /Before/);
    assert.match(after, /<figure>Second<\/figure>[\s\S]*After[\s\S]*figures/);
    for (const tag of html.matchAll(/<svg [^>]+>/g)) {
      assert.ok(tag[0].includes('data-width="' + width * 0.75 + '"'));
    }
  }
  const fragments = render('#html("second.html")\n#html("first.html")').html;
  assert.doesNotMatch(fragments, /<svg/);
  assert.match(fragments, /Second[\s\S]*First/);
});

test('HTML examples inside raw blocks and comments stay literal and do not read files', (t) => {
  const { root, write } = fixture(t);
  write('blog/posts/example/real.html', '<figure>Active</figure>');
  const render = createTypstRenderer(path.join(root, 'content/blog/posts/example'));
  const literal = '#html("missing.html")';
  for (const example of [
    ['```typ', literal, '```'],
    ['````', '```', literal, '```', '````'],
    ['/* outer', '/* nested */', literal, '*/'],
  ]) {
    const source = example.join('\n');
    assert.doesNotMatch(render(source).html, /class="typst-html"/);
    const { html } = render(source + '\n\n#html("real.html")');
    assert.equal(html.match(/class="typst-html"/g)?.length, 1);
    assert.match(html, /<figure>Active<\/figure>/);
  }
  assert.throws(() => render(literal), /missing\.html/);
});

test('macOS script fallbacks keep Hangul and Devanagari glyphs distinct', { skip: process.platform !== 'darwin' }, (t) => {
  const { root } = fixture(t);
  const render = createTypstRenderer(root);
  for (const source of ['= 한글 제목', '= हिन्दी']) {
    const glyphs = [...render(source).html.matchAll(/<use [^>]*href="([^"]+)"/g)].map((match) => match[1]);
    assert.ok(new Set(glyphs).size >= 3, source);
  }
});

test('article lines are evened out without changing the words', async (t) => {
  const { root } = fixture(t);
  const render = createTypstRenderer(root);
  const words = (html) => [...html.matchAll(/class="tsel"[^>]*>([^<]*)</g)].map(([, text]) => text);
  const prose = 'The past three years have stirred a dizzying number of "questions" about which tasks AI *should* do. '
    + "Should we let it write our emails? I've had friends who hold _strong_ positions on $x^2$ and #link(\"https://example.com\")[how it helped them]. "
    + 'Should it create poster art? What about a couple of mathematical proofs, or even one-click letters?';
  const source = `== Heading\n\n${prose}\n\n- One\n- Two\n\n${prose}`;
  for (const width of [360, 520, 680]) {
    const plain = words(render(source, { width }).html);
    const article = words(render(source, { width, article: true }).html);
    assert.equal(article.join('').replace(/\s+/g, ''), plain.join('').replace(/\s+/g, ''));
    assert.notDeepEqual(article, plain);
  }
});

test('paragraphs only Typst can set are left as they were', async (t) => {
  const { root } = fixture(t);
  const render = createTypstRenderer(root);
  const long = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen '.repeat(2);
  for (const source of [
    `#text(fill: red)[${long}] and ${long}`,
    `${long} $a + b + c + d + e + f + g + h + i + j + k + l + m + n + o + p$ ${long}`,
    `- ${long}\n- ${long}`,
    `${long} \\\n${long}`,
  ]) assert.equal(render(source, { width: 360, article: true }).html, render(source, { width: 360 }).html);
});
