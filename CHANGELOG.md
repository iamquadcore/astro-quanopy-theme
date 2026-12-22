# 変更履歴

各バージョンで変わったことを、新しい順にまとめています。バージョン名のリンクから、実際の差分を見られます。

## [v0.1.15] - 2026-12-23

コードの構造の整理が中心です。通常の記事の見た目と URL は変わりません。

### 修正

- `Foo Bar` と `Foo-Bar` のように URL が同じになるタグやカテゴリで、片方の記事が一覧に出ない問題を修正。1つのページにまとめる
- `C#` や `Why?` のタグのリンクが切れ、`CI/CD` のタグでビルドが止まる問題を修正。`#` は `-sharp`、`/ ? % \` は `-` に置き換える (`C#` → `/tags/C-sharp/`)
- `permalink` の前後に `/` を書くと、リンクの `/` が重なる問題を修正
- `cover` が `/img/...` のような `public/` の画像でも、先頭のカードなら優先して読み込む

### 内部の変更

- CSS を部品ごとのファイルに分割。配色や幅の変数は `src/styles/variables.css` に移動
- URL、SEO のメタ情報、構造化データの処理を、それぞれ独立したファイルに分離
- タグとカテゴリのページ、節の見出しなど、重複していたコードを共通化

## [v0.1.14] - 2026-12-18

### 追加

- 本文の画像をクリックすると、記事の上に拡大表示する。画像以外の場所をクリックするか Esc で閉じる。リンクの中の画像は対象外

## [v0.1.13] - 2026-12-17

### 変更

- 折りたたみ (`<details>`) の中身に、引用と同じ背景色を付ける
- 目次を箇条書きの点付きで表示する
- 本文の太字を少し大きくする

## [v0.1.12] - 2026-12-14

### 追加

- カードにカーソルを合わせると、画像を枠の中で少し拡大する。タッチ端末では動かず、動きを減らす設定ではアニメーションなしで切り替える

## [v0.1.11] - 2026-12-14

v0.1.10 は、「前提」の節を目次と同じ枠で囲む変更でしたが、取りやめたため欠番です。

### 追加

- `cover` を書いていない記事は、記事と同じ名前のフォルダにある `cover.*` をカードと OGP の画像に使う (SVG はカードだけ)

## [v0.1.9] - 2026-12-13

### 追加

- 本文に手書きした目次 (ページ内リンクのリスト) を、枠で囲んで表示する

## [v0.1.8] - 2026-12-13

### 変更

- 大見出しと中見出しに、薄い全幅の線と短いアクセント色のバーを付ける。バーはカーソルを合わせると伸びる
- 小見出しの下線をアクセント色にする

### 修正

- 本文に `#` の見出しがある記事で、見出しが1段小さく表示される問題を修正。見た目は Markdown に書いたレベルで決まる

## [v0.1.7] - 2026-12-13

### 追加

- 記事の雛形と画像のフォルダを作るコマンド (`npm run new`)。フォルダ分け、下書き (`--draft`)、自分用の雛形 (`scaffolds/post.md`) に対応
- README に、記事を書く手順と front matter の項目の表を追加

### 変更

- インストールの指定を `#semver:*` に変更。`npm update` で新しいバージョンに上げられる

### 修正

- `updated:` を空のままにすると、更新日が 1970-01-01 になる問題を修正
- `tags:`、`categories:`、`hidden:` などを空のままにすると、エラーになる問題を修正

## [v0.1.6] - 2026-12-09

### 変更

- 大きいカードと Other Articles の画像を、実際の表示幅に合ったサイズで読み込む

## [v0.1.5] - 2026-12-08

表示を速くするための変更です。

### 変更

- トップの先頭のカードの画像を最優先で読み込み、ほかのカードの画像は後から読み込む
- 横長のカードの画像を、表示する大きさに合わせた小さいサイズだけにする
- CSS を HTML に埋め込み、CSS の読み込み待ちをなくす
- Google アナリティクスの送信先へ先に接続しておく

## [v0.1.4] - 2026-12-08

### 追加

- v0.1.2 で外したページ切り替えのアニメーションを、最初の表示を止めない方法で復活

## [v0.1.3] - 2026-12-08

### 変更

- 記事の上の枠とカードに、投稿時刻の代わりにタグを表示する。タグがなければ NONE と出す
- 記事の下のタグの前に付けていた `#` をなくす
- 外部へのリンク (本文、サイドバーの SNS、フッター) を別タブで開く

## [v0.1.2] - 2026-12-08

### 追加

- `<div class="image-row">` で囲んだ画像を横に並べる

### 修正

- ページを移るときに、背景画像が一瞬消える問題を修正
- 高さの低い画面で、スマホ用メニューの項目が2列に分かれる問題を修正
- 検索の本文に `&nbsp;` などの文字参照がそのまま残る問題を修正

### 削除

- ページ切り替えのアニメーション。Chrome で動かないことが多かったため (v0.1.4 で復活)

## [v0.1.1] - 2026-11-26

### 修正

- 構造化データのないページに、余分な `0` が表示される問題を修正

## [v0.1.0] - 2026-11-26

最初のバージョンです。[Hexo Theme Async](https://github.com/MaLuns/hexo-theme-async) と、それをフォークした Hexo Theme Async (q-fork) をもとに、Astro 7 用のテーマとして作り直しました。

- **見た目**: サイドバーと記事カード、ライトとダークの切り替え、背景画像のスライドショー、ドロップダウンのナビ、ページ切り替えのアニメーション
- **記事**: 前後の記事と関連記事、更新日と読了時間、コードブロックの言語名とコピーボタン
- **一覧と検索**: タグ、カテゴリ、アーカイブのページ、サイト内検索
- **Hexo からの移行**: Hexo と同じ形の見出し ID、Hexo の front matter の受け付け
- **表示の速さ**: 画像の WebP への変換と `srcset`、アイコンの SVG での埋め込み
- **SEO**: OGP、canonical、構造化データ、`sitemap.xml`、`atom.xml`、`robots.txt`

[v0.1.15]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.14...v0.1.15
[v0.1.14]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.13...v0.1.14
[v0.1.13]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.12...v0.1.13
[v0.1.12]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.11...v0.1.12
[v0.1.11]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.9...v0.1.11
[v0.1.9]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.8...v0.1.9
[v0.1.8]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.7...v0.1.8
[v0.1.7]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.6...v0.1.7
[v0.1.6]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.5...v0.1.6
[v0.1.5]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.4...v0.1.5
[v0.1.4]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.3...v0.1.4
[v0.1.3]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.2...v0.1.3
[v0.1.2]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.1...v0.1.2
[v0.1.1]: https://github.com/iamquadcore/astro-quanopy-theme/compare/v0.1.0...v0.1.1
[v0.1.0]: https://github.com/iamquadcore/astro-quanopy-theme/tree/v0.1.0
