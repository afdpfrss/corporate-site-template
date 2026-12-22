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

test('画像・CSS・JS が軽い(合計 150KB 未満、外部ライブラリなし)', () => {
  let total = 0;
  for (const d of ['css', 'js', 'images']) for (const f of fs.readdirSync(path.join(root, d))) total += fs.statSync(path.join(root, d, f)).size;
  assert.ok(total < 150 * 1024, `${total} bytes`);
  for (const f of htmlFiles) assert.ok(!/<script[^>]+src="https?:/.test(read(f)), `${f} に外部スクリプト`);
});
