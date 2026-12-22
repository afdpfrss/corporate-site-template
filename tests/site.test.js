// 依存なしのサイト検証。 npm test(Node 18 以上)
// リンク切れ・画像の alt・見出し構造・meta・JSON-LD・sitemap を確かめる。
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
// legacy/ は「古いサイト風」の見本なので、わざと検証の対象外にする
const htmlFiles = fs.readdirSync(root).filter((f) => f.endsWith('.html'));
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('HTML ファイルが 7 ページ以上ある', () => {
  assert.ok(htmlFiles.length >= 7, htmlFiles.join(','));
});

for (const file of htmlFiles) {
  const html = read(file);
  const noScript = html.replace(/<script[\s\S]*?<\/script>/g, '');

  test(`${file}: 基本の meta(lang / viewport / title / description / canonical / OGP)`, () => {
    assert.match(html, /<html lang="ja">/);
    assert.match(html, /<meta name="viewport"/);
    assert.match(html, /<title>[^<]{5,}<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]{20,}"/);
    assert.match(html, /<link rel="canonical" href="https:\/\/afdpfrss\.github\.io\/corporate-site-template\//);
    for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) assert.ok(html.includes(`property="${p}"`), p);
  });

  test(`${file}: h1 は 1 つ、見出しの階層を飛ばさない`, () => {
    const hs = [...noScript.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    if (file !== '404.html') assert.strictEqual(hs.filter((h) => h === 1).length, 1, 'h1 の数');
    for (let i = 1; i < hs.length; i++) assert.ok(hs[i] - hs[i - 1] <= 1, `見出しが ${hs[i - 1]} から ${hs[i]} に飛んでいます`);
  });

  test(`${file}: すべての img に alt と width/height がある`, () => {
    for (const m of noScript.matchAll(/<img\b[^>]*>/g)) {
      assert.match(m[0], /\balt="/, m[0]);
      assert.match(m[0], /\bwidth="\d+"/, m[0]);
      assert.match(m[0], /\bheight="\d+"/, m[0]);
    }
  });

  test(`${file}: input / textarea にラベルがある`, () => {
    for (const m of noScript.matchAll(/<(input|textarea)\b[^>]*\bid="([^"]+)"[^>]*>/g)) {
      if (/type="(hidden|submit)"/.test(m[0])) continue;
      assert.ok(new RegExp(`for="${m[2]}"`).test(html) || /aria-label=/.test(m[0]), `${m[2]} にラベルがありません`);
    }
  });

  test(`${file}: 内部リンクと画像・CSS・JS の参照先が存在する`, () => {
    const ids = new Set([...noScript.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const m of noScript.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const u = m[1];
      if (/^(https?:|mailto:|tel:|data:)/.test(u) || u === '#') continue;
      if (u.startsWith('#')) { assert.ok(ids.has(u.slice(1)), `アンカー ${u}`); continue; }
      if (u.startsWith('/corporate-site-template/')) { // 404.html のみ(Pages の絶対パス)
        const rel = u.replace('/corporate-site-template/', '') || 'index.html';
        assert.ok(fs.existsSync(path.join(root, rel)), `リンク切れ: ${u}`);
        continue;
      }
      assert.ok(!u.startsWith('/'), `絶対パスは使わない: ${u}`);
      const p = u.split('#')[0].split('?')[0];
      assert.ok(fs.existsSync(path.join(root, p)), `リンク切れ: ${u}`);
    }
  });
}

test('JSON-LD が正しい JSON である', () => {
  let n = 0;
  for (const f of htmlFiles) {
    for (const m of read(f).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const j = JSON.parse(m[1]);
      assert.strictEqual(j['@context'], 'https://schema.org');
      n++;
    }
  }
  assert.ok(n >= 2);
});

test('sitemap.xml の URL がすべて実在するページを指す', () => {
  const xml = read('sitemap.xml');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length >= 6);
  for (const l of locs) {
    const rel = l.replace('https://afdpfrss.github.io/corporate-site-template/', '') || 'index.html';
    assert.ok(fs.existsSync(path.join(root, rel)), l);
  }
});

test('OGP 画像と favicon が存在する', () => {
  for (const f of ['images/ogp.png', 'images/favicon.svg']) assert.ok(fs.existsSync(path.join(root, f)), f);
});

test('CSS・JS が軽く、写真は 1 枚 250KB 以下の WebP、外部ライブラリなし', () => {
  const size = (p) => fs.statSync(path.join(root, p)).size;
  const code = fs.readdirSync(path.join(root, 'css')).concat(fs.readdirSync(path.join(root, 'js')));
  assert.ok(size('css/style.css') + size('js/main.js') < 60 * 1024, `${code} が大きすぎます`);
  const photos = fs.readdirSync(path.join(root, 'images/photos'));
  assert.ok(photos.length >= 20, `写真が少ない: ${photos.length}`);
  for (const f of photos) {
    assert.ok(f.endsWith('.webp'), `${f} は WebP ではありません`);
    assert.ok(size(`images/photos/${f}`) <= 250 * 1024, `${f} が 250KB を超えています`);
  }
  for (const f of htmlFiles) assert.ok(!/<script[^>]+src="https?:/.test(read(f)), `${f} に外部スクリプト`);
});

test('写真まわり: srcset の参照先が存在し、CREDITS.md に使った写真がすべて載っている', () => {
  const credits = read('CREDITS.md');
  const used = new Set();
  for (const f of htmlFiles) {
    for (const m of read(f).matchAll(/images\/photos\/([a-z0-9]+)-(?:640|800|1200|1600)\.webp/g)) {
      assert.ok(fs.existsSync(path.join(root, m[0])), `${f}: ${m[0]} がありません`);
      used.add(m[1]);
    }
  }
  assert.ok(used.size >= 10, `使った写真: ${used.size}`);
  for (const n of used) assert.ok(credits.includes(`| ${n}-*`), `CREDITS.md に ${n} がありません`);
  assert.match(credits, /Pexels License/);
});

test('ファーストビューの写真は遅延読み込みしない・それ以外の写真は遅延読み込みする', () => {
  const idx = read('index.html');
  const hero = idx.match(/<img[^>]*hero-1600[^>]*>/)[0];
  assert.ok(!/loading="lazy"/.test(hero) && /fetchpriority="high"/.test(hero));
  for (const f of ['works.html', 'business.html']) {
    const imgs = [...read(f).matchAll(/<img[^>]*images\/photos\/[^>]*>/g)].map((m) => m[0]).filter((x) => !/alt=""/.test(x));
    assert.ok(imgs.length > 0 && imgs.every((x) => /loading="lazy"/.test(x)), f);
  }
});

test('動き: reduced-motion に対応し、施工事例の写真は拡大リンクになっている', () => {
  assert.match(read('css/style.css'), /prefers-reduced-motion: reduce/);
  assert.match(read('js/main.js'), /prefers-reduced-motion: reduce/);
  const works = read('works.html');
  assert.strictEqual([...works.matchAll(/<a class="zoom" href="images\/photos\/[a-z0-9]+-1200\.webp"/g)].length, 6);
});
