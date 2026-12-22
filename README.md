# 中小企業向けコーポレートサイトのひな形(ほしの木工務店・架空)

スマホ対応・表示が速い・更新しやすい会社サイトのひな形です。「古い会社サイトを刷新したい」というご依頼を想定した見本で、フレームワークなしの素の HTML / CSS / 少しの JavaScript で作っています。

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
| JavaScript(素) | スマホ用メニュー(Esc で閉じる)、施工事例の絞り込み、フォームの入力チェック。JS が無効でも全ページが読める |
| アクセシビリティ | alt テキスト、ラベルとエラーメッセージの関連付け(`aria-describedby`)、コントラスト、キーボード操作 |
| 表示の速さ | 画像は軽い SVG、`width`/`height` 指定(レイアウトずれなし)、`loading="lazy"`、ファーストビュー画像は `fetchpriority`、外部フォント・ライブラリなし |
| SEO・共有 | ページごとの title / description、canonical、OGP、JSON-LD(`HomeAndConstructionBusiness`)、sitemap.xml、robots.txt |
| テスト・公開 | 依存なしの Node テスト、GitHub Actions(テスト後に GitHub Pages へ公式の `deploy-pages` で配信) |

## 機能一覧
- トップ / 事業紹介 / 施工事例 / 会社概要 / お問い合わせ / 刷新前後の比較 / 404 の 7 ページ
- 施工事例のカテゴリ絞り込み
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
js/main.js         メニュー・絞り込み・フォームチェック(1 ファイル)
images/            自作の SVG イラスト、favicon、OGP 画像
legacy/index.html  「古いサイト風」の自作ページ(比較用)
tests/             検証テスト
tools/             配信サーバー、スクリーンショット生成
```
更新しやすさのため、共通部分(ヘッダー・フッター)は各ページにそのまま書いています。ページ数が増える場合は、静的サイトジェネレーターや WordPress への移行も検討できます。

## テスト
- `npm test`(40 項目・すべて通過): 各ページの meta / OGP、h1 が 1 つで見出しを飛ばさないこと、画像の alt と width/height、フォームのラベル、リンク切れ(内部リンク・画像・CSS・JS・アンカー)、JSON-LD の構文、sitemap の URL、全体の軽さ(CSS・JS・画像の合計 150KB 未満、外部スクリプトなし)
- Lighthouse 12(`npx lighthouse`、デスクトップ設定の既定、ローカル配信、2026-12-22 計測)

| ページ | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| トップ | 100 | 100 | 100 | 100 |
| お問い合わせ | 100 | 100 | 100 | 100 |

(LCP 0.8〜0.9 秒、CLS 0。ローカル配信での値で、公開後の値とは異なります)
- Playwright でスマホ幅(390px)と PC 幅(1280px)のスクリーンショットを撮り、目視で確認(`docs/images/`)

## 制作について
個人制作です。設計・実装に Claude Code(AI)を活用しています。会社名・住所・電話番号・施工事例はすべて架空のサンプルです(実在の会社とは関係ありません)。画像は自作の SVG です。

ご依頼は、クラウドワークス / ランサーズ / ココナラの Suno12 までお願いします。

ライセンス: MIT(著作者 Suno12)
