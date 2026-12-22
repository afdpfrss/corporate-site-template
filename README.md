# 中小企業向けコーポレートサイトのひな形(ほしの木工務店・架空)

スマホ対応・表示が速い・更新しやすい会社サイトのひな形です。全面の写真のヒーロー、スクロールで現れる動き、数字のカウントアップ、写真を拡大できる施工事例など、見た目にこだわった v2 です。「古い会社サイトを刷新したい」というご依頼を想定した見本で、フレームワークなしの素の HTML / CSS / 少しの JavaScript で作っています。

- デモ: https://afdpfrss.github.io/corporate-site-template/
- 刷新前(自作の古いサイト風)と刷新後の比較: `before-after.html`

| PC | スマホ |
|---|---|
| ![トップ(PC)](docs/images/index-pc.png) | ![トップ(スマホ)](docs/images/index-sp.png) |

| 刷新前(古いサイト風・スマホ) | 刷新後(スマホ) |
|---|---|
| ![刷新前](docs/images/legacy-sp.png) | ![刷新後](docs/images/index-sp.png) |

その他の画面: [事業紹介](docs/images/business-pc.png) / [施工事例](docs/images/works-pc.png) / [会社概要](docs/images/company-pc.png) / [お問い合わせ](docs/images/contact-pc.png) / [比較ページ](docs/images/before-after-pc.png)

## こんな業務・ご依頼に
- 十数年前に作った会社サイトが、スマホで崩れる・表示が遅い・自分たちで更新できない。ので作り直したい
- 工務店・町工場・士業・クリニックなど、5〜10 ページ程度の会社案内サイトを新しく作りたい
- 検索や SNS で共有したときの見え方(OGP・構造化データ)まで整えたい。WordPress などに載せる前の、デザイン・構成の叩き台がほしい

## アピールする技術
| 技術 | この作品のどこで使っているか |
|---|---|
| HTML(セマンティック) | `header` / `nav` / `main` / `footer`、h1〜h3 の階層、パンくず、`dl` の会社情報表、スキップリンク |
| CSS(レスポンシブ) | CSS 変数で色を集約、Grid / Flexbox、`max-width: 760px` で PC とスマホのレイアウトを切替、フォーカス表示、`prefers-reduced-motion` |
| JavaScript(素) | スマホ用メニュー(Esc で閉じる)、施工事例の絞り込みとライトボックス(`<dialog>`、矢印キー・Esc 対応)、フォームの入力チェック。JS が無効でも全ページが読め、写真は拡大リンクとして開く |
| アクセシビリティ | alt テキスト、ラベルとエラーメッセージの関連付け(`aria-describedby`)、コントラスト、キーボード操作 |
| 写真と表示の速さ | Pexels の無料写真 12 枚を WebP に変換・縮小(1 枚 250KB 以下)、`srcset` / `sizes` で画面幅に合う大きさを配信、`width`/`height` 指定(レイアウトずれなし)、画面外は `loading="lazy"`、ファーストビューは `fetchpriority`、外部フォント・ライブラリなし |
| 動き(CSS + 少しの JS) | ヒーロー写真のゆっくりしたズーム、`IntersectionObserver` によるフェードイン・数字のカウントアップ・固定して切り替わる「家ができるまで」(sticky)、スクロール視差、ホバーの拡大。`prefers-reduced-motion` では止まる |
| SEO・共有 | ページごとの title / description、canonical、OGP、JSON-LD(`HomeAndConstructionBusiness`)、sitemap.xml、robots.txt |
| テスト・公開 | 依存なしの Node テスト、GitHub Actions(テスト後に GitHub Pages へ公式の `deploy-pages` で配信) |

## 機能一覧
- トップ / 事業紹介 / 施工事例 / 会社概要 / お問い合わせ / 刷新前後の比較 / 404 の 7 ページ
- 施工事例のカテゴリ絞り込みと、写真のライトボックス(前後の写真へ移動可能)
- トップ: 全面写真のヒーロー / 数字(架空)のカウントアップ / 固定して切り替わる「家ができるまで」 / 写真つきカード / 視差の帯
- お問い合わせフォーム(見た目と入力チェックのみのデモ。送信はしません)
- 自作の「古いサイト風」ページ(`legacy/`)と、並べて比較するページ

## 使い方
ビルド不要です。`index.html` をブラウザで開くか、次で配信します。
```
npm start          # http://localhost:4312/
npm test           # サイトの検証
```
スクリーンショットの再生成(任意): `npm i -D playwright && npx playwright install chromium` のあと、`npm start` を起動した状態で `npm run screenshots`。

GitHub Pages では、リポジトリの Settings > Pages で Source を「GitHub Actions」にすると、`main` への push で自動公開されます(`.github/workflows/deploy.yml`)。すべて相対パスなので、サブディレクトリ(`/corporate-site-template/`)でも独自ドメインでも動きます。

## 構成
```
index.html business.html works.html company.html contact.html before-after.html 404.html
css/style.css      共通スタイル(1 ファイル)
js/main.js         メニュー・絞り込み・ライトボックス・各種の動き・フォームチェック(1 ファイル)
images/photos/     写真(WebP・2 サイズ)。クレジットは CREDITS.md
images/            favicon、ロゴ、OGP 画像、legacy 用の hero.svg
legacy/index.html  「古いサイト風」の自作ページ(比較用)
tests/             検証テスト
tools/             配信サーバー、スクリーンショット生成
```
更新しやすさのため、共通部分(ヘッダー・フッター)は各ページにそのまま書いています。ページ数が増える場合は、静的サイトジェネレーターや WordPress への移行も検討できます。

## テスト
- `npm test`(43 項目・すべて通過): 各ページの meta / OGP、h1 が 1 つで見出しを飛ばさないこと、画像の alt と width/height、フォームのラベル、リンク切れ(内部リンク・画像・CSS・JS・アンカー)、JSON-LD の構文、sitemap の URL、CSS+JS の軽さ(60KB 未満)・写真は WebP で 1 枚 250KB 以下・外部スクリプトなし、写真の参照先と CREDITS.md の対応、ファーストビューだけ遅延読み込みしないこと、reduced-motion 対応、施工事例の拡大リンク
- Lighthouse 12(`npx lighthouse`、デスクトップ設定の既定、**公開 URL(GitHub Pages)で 2026-12-22 に計測**)

| ページ | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| トップ | 100 | 100 | 100 | 100 |
| 施工事例 | 100 | 100 | 100 | 100 |
| お問い合わせ | 100 | 100 | 100 | 100 |

(LCP 1.1〜1.9 秒、CLS 0。トップを 3 回計った中で 1 回だけ CLS 0.12(Performance 96)が出ましたが、再計測の 2 回は 0 でした。原因の要素は特定できていません。v1 の SVG 版より LCP は約 0.5 秒遅くなっています。写真の分です)
- Playwright でスマホ幅(390px)と PC 幅(1280px)のスクリーンショットを撮り、目視で確認(`docs/images/`)

## 制作について
個人制作です。設計・実装に Claude Code(AI)を活用しています。会社名・住所・電話番号・施工事例・数字はすべて架空のサンプルです(実在の会社とは関係ありません)。写真は Pexels の無料素材(Pexels License)で、一覧は [CREDITS.md](CREDITS.md) にあります。「刷新前」の `legacy/` は自作の古いサイト風ページです。

ご依頼は、クラウドワークス / ランサーズ / ココナラの Suno12 までお願いします。

ライセンス: 閲覧のみ・無断利用禁止(`LICENSE` を参照)
