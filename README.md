# Quanopy

スムーズなページ遷移とサイドバー+2列の記事カードの基本構成を備えた、Astro 7 用のブログテーマです。

## インストール

```
npm install "github:iamquadcore/astro-quanopy-theme#semver:*"
```

`#semver:*` は、公開されている中でいちばん新しいバージョン ([タグ](https://github.com/iamquadcore/astro-quanopy-theme/tags)) を入れる指定で、npm の `@latest` にあたります。テーマは npm ではなく GitHub から入れるので、`@latest` とは書けません。PowerShell などで `*` が展開されないように、`"` で囲んでください。

入れたバージョンは `package-lock.json` に記録されるので、`npm install` を実行し直しても勝手には上がりません。新しいバージョンに上げるときは次を実行します。

```
npm update astro-quanopy-theme
```

更新したのに記事の見た目が変わらないときは、Astro が記事を変換した結果を覚えているためです。`node_modules/.astro/data-store.json` を消してから、もう一度ビルドしてください。

特定のバージョンに固定したいときは、`#semver:*` の代わりに `#v0.1.15` のようにタグを指定します。`#semver:^0.1.0` と書くと、0.1.x の中でいちばん新しいものになります。

バージョンごとの変更点は [CHANGELOG.md](./CHANGELOG.md) にまとめています。

npm が `EALLOWGIT` で止まる場合は、サイト側の `.npmrc` に `allow-git=root` を書いてください。

`astro.config.mjs`

```js
import { defineConfig } from 'astro/config';
import quanopy from 'astro-quanopy-theme';

export default defineConfig({
  site: 'https://example.com',
  trailingSlash: 'always',
  integrations: [quanopy({ title: 'My Blog' })],
});
```

このテーマは、ドメイン直下に公開し (`base` を使わない)、URL の末尾に `/` を付ける (`trailingSlash: 'always'`) 構成を前提にしています。テーマ内のリンクは `/tags/Astro/` のように書いているので、サブフォルダに公開したり `trailingSlash: 'never'` にしたりすると、リンクが切れたり canonical と食い違ったりします。

`src/content.config.ts`

```ts
import { defineCollection } from 'astro:content';
import { postsCollection } from 'astro-quanopy-theme/content';

export const collections = { posts: defineCollection(postsCollection()) };
```

トップ、記事、タグ、カテゴリのページはテーマが追加します。設定できる項目は `index.d.ts` を見てください。

サイドバー内のスクロールは既定でオンです。`quanopy({ sidebar: { scroll: false } })` でオフになります。

本文の1回の改行は、そのまま改行として表示します。`quanopy({ breaks: false })` で Markdown 標準の動作になります。

トップページは12件ごとにページを分けます。`quanopy({ postsPerPage: 9 })` のように変えられます。先頭の大きいカードの数は `featured` (既定: 2) です。

カードにカーソルを合わせると、画像が枠の中で少し拡大します。カード全体が記事へのリンクなので、画像の上でなくても反応します。動きを減らす設定 (`prefers-reduced-motion`) ではアニメーションせずに切り替え、カーソルのないタッチ端末では何も起きません。

サイドバーのリンクは `icon` に [Font Awesome Free](https://fontawesome.com/search?ic=free) のクラスを書くとアイコンになります。`label` は読み上げとツールチップに使われます。

```js
quanopy({
  social: [{ label: 'GitHub', href: 'https://github.com/', icon: 'fa-brands fa-github' }],
})
```

### ナビ

`children` を書くとドロップダウンになります。

```js
nav: [
  { label: 'Home', href: '/' },
  { label: 'Topics', children: [{ label: 'Astro', href: '/tags/Astro/' }] },
],
```

### 背景画像

`hero` に配列を渡すとスライドショーになります。間隔は `heroInterval` (秒、既定: 7) です。

```js
hero: ['./src/assets/hero-1.jpg', './src/assets/hero-2.jpg'],
```

### 画像の最適化

背景画像・アバター・記事内やカードの画像は、ビルド時に WebP へ変換し、画面に合わせた複数のサイズ (`srcset`) を作ります。元の画像は大きいまま置いておいて構いません。背景画像の1枚目と、トップの先頭のカードの画像は最優先で読み込みます。横長のカードの画像は表示する大きさに合わせた小さいサイズだけを作り、大きいカードの画像はレイアウト (2 列、1 枚だけのとき、Other Articles) に合わせて画面に合ったサイズを選ばせます。記事内の画像は Astro の `image.layout: 'constrained'` を使っています。`astro.config.mjs` で `image.layout` を指定すると、そちらが優先されます。

### OGP とサイトマップ

OGP 画像は記事の `og_image`、`cover` (省略時は[記事と同じ名前のフォルダの画像](#cover-を省略したとき))、設定の `ogImage` の順に使います。大きさは 1200×630 を勧めます。説明文は記事の `description`、なければ書き出しです。固定ページでも `og_image` (`public/` からのパスか URL) と `description` を使えます。

`img/covers/a.jpg` と `/img/covers/a.jpg` はどちらも `public/img/covers/a.jpg` を指します。`./` や `../` で始めると記事からの相対パスになります。

```js
ogImage: '/img/ogp.jpg',
twitter: '@example',
```

ビルド時に `sitemap.xml` を作ります。`sitemap: false` でオフになります。

新着20件のフィード `atom.xml` と、サイトマップの場所を書いた `robots.txt` も作ります。それぞれ `feed: false`、`robots: false` でオフになります。`public/robots.txt` を置いた場合はそちらを使います。

### canonical (URL の正規化)

`astro.config.mjs` の `site` を基準に、各ページへ `<link rel="canonical">` と `og:url` を自動で付けます。クエリやハッシュは除き、末尾のスラッシュは `trailingSlash` (`'ignore'` のときは `build.format`) に合わせます。404 と `noindex` のページには付けません。`site` が未設定のときは canonical・`og:url`・サイトマップを出力せず、ビルド時に警告します。

### 見出しの ID

`headingIds: 'hexo'` にすると、見出しの ID が Hexo と同じ形 (大文字を保つ) になります。Hexo から移した記事の目次や、外部からの `#` 付きリンクがそのまま使えます。

ページのタイトルはテーマが h1 で出します。本文が `# 見出し` で始まる記事 (Hexo からの記事など) は h1 が2つになるので、本文に h1 があるときだけ本文の見出しの HTML のタグを全部1段下げます (h1→h2、h2→h3 …)。ページの h1 はタイトルの1つだけになります。ID は変わりません。見た目は書いた通りのレベルのままで、`#` は大見出し、`##` は中見出し、`###` は小見出しになります (Hexo のときと同じ大きさ)。本文の `#` がタイトルと同じ文字でも、そのまま表示します。`demoteHeadings: false` でオフになります。

### 一覧ページ

`/tags/`、`/categories/`、`/archives/` (年ごとは `/archives/2026/` など) は自動で作られます。

### Google アナリティクス

`googleAnalytics: 'G-XXXXXXXXXX'` のように測定 ID を渡すと、ビルドしたサイトで計測します。開発サーバーでは計測しません。

### 検索

ヘッダーの検索ボタンか Ctrl+K で開きます。`search: false` でオフになります。

## 固定ページ

`src/pages/` に Markdown を置き、`layout` を指定します。`404.md` も同じように作れます。

```yaml
layout: astro-quanopy-theme/layouts/Page.astro
title: About
```

## 記事

記事は `src/content/posts/` に置く Markdown です。`permalink` がそのまま URL になります。

### 準備

記事の雛形を作るコマンドを使えるように、サイト側の `package.json` に次の1行を足します。最初に1回だけ行います。

```json
"scripts": {
  "new": "quanopy new"
}
```

### 記事を書く手順

1. **雛形を作る**

   ```
   npm run new my-post
   ```

   次の2つができます。`date` と `permalink` には今日の日付が入ります。

   ```
   src/content/posts/my-post.md   ← 記事
   src/content/posts/my-post/     ← 画像を置くフォルダ
   ```

2. **front matter を埋める**

   `my-post.md` の先頭に、項目が並んだ状態で作られます。`title` などを書き換えます。使わない項目は空のままで構いません。

   ```yaml
   ---
   title: "my-post"
   date: 2026-01-01
   updated:
   permalink: 2026/01/01/my-post
   categories:
   tags:
   description:
   cover:
   hidden: false
   ---
   ```

3. **本文と画像を書く**

   画像は `my-post/` フォルダに入れ、記事からの相対パスで書きます。

   ```md
   ![説明](./my-post/image.jpg)
   ```

   `cover.jpg` という名前で入れた画像は、front matter に何も書かなくても記事カードと OGP の画像になります ([cover を省略したとき](#cover-を省略したとき))。

4. **確認する**

   `npm run dev` で開発サーバーを開き、`http://localhost:4321/2026/01/01/my-post/` (permalink の URL) を見ます。保存すると表示が更新されます。

5. **公開する**

   `npm run build` でサイトを作ります。いつも通りコミットしてデプロイしてください。

### 雛形コマンドの使い方

| コマンド | 作られるもの |
| --- | --- |
| `npm run new my-post` | `src/content/posts/my-post.md` と `my-post/` |
| `npm run new tech/my-post` | `src/content/posts/tech/my-post.md` と `tech/my-post/`。permalink は `2026/01/01/tech/my-post` |
| `npm run new my-post -- --draft` | `temporary/my-post.md` と `temporary/my-post/` (下書き。下の「下書きや作業中のファイル」を参照) |

- `--draft` の前の `--` は、npm にではなくコマンドにオプションを渡すために必要です。
- 同じ名前のファイルかフォルダがすでにあるときは、何も作らずに止まります。
- 名前に空白と `\ : * ? " < > | # %` は使えません。
- 名前を付けずに `npm run new` だけを実行すると、使い方が表示されます。

### 雛形を自分用に変える (scaffolds)

サイトのルートに `scaffolds/post.md` を置くと、`npm run new` はテーマの雛形の代わりにそれを使います。いつも使うカテゴリを最初から入れておく、使わない項目を消す、本文の決まった構成を入れておく、といったことができます。テーマを更新しても、このファイルはそのまま残ります。

テーマの標準の雛形 ([scaffolds/post.md](./scaffolds/post.md)) をコピーして書き換えると始めやすいです。`{{ }}` で囲んだ部分は、記事を作るときに置き換わります。

| 書き方 | 置き換わるもの |
| --- | --- |
| `{{ title }}` | 名前 (`npm run new tech/my-post` なら `my-post`) |
| `{{ name }}` | 名前。画像のフォルダの指定 (`./{{ name }}/cover.jpg`) などに使います |
| `{{ date }}` | 今日の日付 (`2026-01-01`) |
| `{{ permalink }}` | `2026/01/01/tech/my-post` |

```markdown
---
title: "{{ title }}"
date: {{ date }}
permalink: {{ permalink }}
categories: 日記
tags:
description:
---
導入文

## まとめ
```

雛形で変わるのは、これから作る記事の最初の中身だけです。テーマが使う項目は下の表のとおりで、表にない項目を足してもエラーにはなりませんが、ページには出ません。`cover` は空のままでも、画像のフォルダに `cover.jpg` などを置けば使われます。`cover: ./{{ name }}/cover.jpg` のように書いておくと、その画像を置くまでビルドがエラーになります。

### front matter の項目

| 項目 | 必須 | 内容 |
| --- | --- | --- |
| `title` | ○ | 記事のタイトル |
| `date` | ○ | 投稿日 (`2026-01-01`)。時刻は要りません |
| `permalink` | ○ | 記事の URL (`2026/01/01/my-post` → `/2026/01/01/my-post/`) |
| `updated` | | 更新日。書くと投稿日と並べて表示し、構造化データと OGP にも使います。空なら表示しません |
| `categories` | | カテゴリ。`Tech` か `[Tech, Notes]` |
| `tags` | | タグ。`Astro` か `[Astro, CSS]` |
| `description` | | 説明文。OGP と検索結果に使います。空なら本文の書き出しを使います |
| `cover` | | カードの画像。OGP 画像にも使います。空なら[記事と同じ名前のフォルダの画像](#cover-を省略したとき)を使います |
| `og_image` | | OGP 画像を `cover` と別にしたいときだけ書きます |
| `hidden` | | `true` にすると一覧、検索、サイトマップ、フィードに出ず、noindex になります (URL では開けます)。既定は `false` |

タグとカテゴリの URL では、空白と `_` を `-` に、`#` を `-sharp` に (`C#` → `/tags/C-sharp/`)、`/ ? % \` を `-` に置き換えます。`Foo Bar` と `Foo-Bar` のように URL が同じになる名前は、1つのページにまとめます。

値を空のままにした項目 (`updated:` など) は、書いていないのと同じになります。`cover` と `og_image` は、`./` や `../` で始めると記事からの相対パス、それ以外は `public/` からのパスか URL です。Hexo の `aliases`、`thumbnail`、`banner` は書いてあってもエラーにはなりませんが、使いません。

#### cover を省略したとき

`cover` を書いていない記事は、記事と同じ名前のフォルダにある `cover.*` を使います (`tech/my-post.md` なら `tech/my-post/cover.jpg` など)。

- 対象の拡張子は `webp`、`jpg`、`jpeg`、`png`、`gif`、`svg` です。複数あるときは、この順で先のものを使います。
- ファイル名と拡張子は小文字にします。
- `svg` はカードには出ますが、OGP 画像には使えないため、設定の `ogImage` になります。
- 対象は `src/` の下にある記事です。

### 目次

本文に「目次」の項目を作り、その下にページ内リンクを入れ子にすると、枠で囲んだ目次になります。

```md
- 目次
  - [前提](#前提)
  - [手順](#手順)
    - [準備](#準備)
```

`##` 以下の見出しより前にある、ページ内リンクだけのリストも (2件以上なら) 目次になります。

### 画像

記事からの相対パスで書いた画像は、ビルド時に WebP に変換されます。幅とクラスも指定できます。

```md
![説明|500|img-center](./my-post/image.jpg)
```

本文の画像をクリックすると、記事の上に拡大表示します (画面に収まらないときは縮小)。表示するのは画面に合わせて選ばれた画像なので、狭い画面では元の画像より小さいことがあります。画像以外の場所をクリックするか Esc で閉じます。リンクの中の画像は拡大せず、リンクが優先されます。

### 下書きや作業中のファイル

公開しない記事や作業中のファイルは、サイトのルートに `temporary/` フォルダを作って置いておけます。`npm run new my-post -- --draft` で作った記事もここに入ります。Astro は `src/` と `public/` の外にあるファイルをビルドしないので、ここに置いたものはサイトに出ません。Git にも載せないように、サイト側の `.gitignore` に次の1行を足してください。

```
temporary/
```

記事を公開するときは、Markdown と画像のフォルダをまとめて `src/content/posts/` に移します。画像を記事からの相対パス (`./my-post/image.jpg`) で書いておけば、移したあともそのまま表示されます。下書きを作った日と公開する日が違うときは、`date` と `permalink` の日付も直してください。

## テーマの開発

```
npm install
npm run dev
```

`playground/` のサンプルサイトが開きます。`npm run new my-post` は `playground/src/content/posts/` に記事を作ります。`npm run check` で型を検査できます。配色、レイアウト幅、背景の高さとグラデーション開始位置は `src/styles/variables.css` の変数で変えられます。

## ライセンス

[MIT](./LICENSE)

アイコンは [Lucide](https://lucide.dev/) のものです。ライセンスは [src/assets/icons/LICENSE](./src/assets/icons/LICENSE) を見てください。サイドバーなどのアイコンは [Font Awesome Free](https://fontawesome.com/license/free) (アイコン: CC BY 4.0、コード: MIT) です。ビルド時に SVG としてページに埋め込み、SVG 内の帰属表示はそのまま残しています。

## 機能一覧

見た目と多くの機能は、[Hexo Theme Async](https://github.com/MaLuns/hexo-theme-async) と、それをフォークした Hexo Theme Async (q-fork) をもとに Astro で作り直したものです。

### 元のテーマから引き継いだもの

Hexo Theme Async にあった機能です。仕組みは Astro に合わせて作り直しています。

- レイアウト、配色、カードのデザイン、ライトとダークの切り替え
- 背景画像とスライドショー
- ナビのドロップダウンメニュー、スマホ用のメニュー
- ページを移るときのアニメーション (元は swup。ブラウザの View Transitions で作り直し)
- サイドバーのプロフィール、SNS のアイコン、情報欄
- サイト内検索
- 記事カードの一覧とページ送り
- タグ、カテゴリ、アーカイブのページ、固定ページ (About、404 など)
- 記事の日付、タグ (なければ NONE)、著者の表示と、読了時間の目安
- 前後の記事へのリンク
- コードブロックの言語名とコピーボタン
- 画面外の画像を後から読み込む
- OGP と X (Twitter) のカード
- Google アナリティクス

Hexo Theme Async (q-fork) で加えた変更です。

- 記事ごとに OGP 画像を設定できる
- サイドバーにタグを表示する
- Font Awesome を 5 から 6 に更新
- すべてのページに canonical タグを付ける

### Astro 版で新しく加えたもの

開発と確認

- `npm run dev` で開発サーバーを起動すると、`playground/` のテスト用サイトでテーマの見た目を確かめられる
- テスト用サイトには、記事の書き方ごとの見え方をまとめた Markdown Preview 記事 (`playground/src/content/posts/sample/markdown-preview.md`) がある

見た目と記事

- 背景のスライドショーで、ページを移っても表示中の画像を引き継ぐ
- サイドバー内をスクロールさせるかどうかを選べる
- トップの先頭は大きいカード、以降は横長のカードで並べる
- カードにカーソルを合わせると、画像を枠の中で少し拡大する
- 本文の画像をクリックすると、オーバーレイで拡大する
- 手書きの目次 (ページ内リンクのリスト) を枠で囲んで表示する
- 本文から書き出しを自動で作る (目次や画像だけの節は飛ばす)
- カテゴリとタグを記事の下に表示し、一覧ページへリンクする
- 更新日 (`updated`) を投稿日と並べて表示する
- 同じタグの関連記事 (Other Articles)
- 本文の1回の改行をそのまま改行として表示し、画像まわりの余白を詰める
- 記事の雛形と画像のフォルダを作るコマンド (`npm run new`)。フォルダ分け、下書き (`--draft`)、自分用の雛形 (`scaffolds/post.md`) にも対応
- `cover` を書かなくても、記事と同じ名前のフォルダの `cover.jpg` などをカードと OGP の画像に使う
- front matter の値を空にした項目は、書いていないのと同じに扱う (`updated:` が空なら更新日を出さない)
- 画像に幅とクラスを指定できる書き方 (`![説明|500|img-center](./image.jpg)`)
- 外部へのリンク (本文、SNS のアイコン、フッター) は別タブで開く (`rel="noopener noreferrer"` 付き)

Hexo からの移行

- 見出しの ID を Hexo と同じ形にでき (`headingIds: 'hexo'`)、移行前の目次や `#` 付きリンクがそのまま使える
- 本文が `# 見出し` で始まる記事は、本文の見出しのタグを1段下げて h1 をタイトルだけにする。見た目は書いた通りのレベル (`#` は大見出し) のまま
- Hexo の front-matter (`permalink`、`categories`、`tags`、`banner` など) をそのまま受け付ける

表示の速さ

- Font Awesome をビルド時に SVG としてページに埋め込み、アイコンフォントと CSS (約 250KB) を読み込まない
- 背景画像、アバター、記事やカードの画像を WebP に変換し、画面に合ったサイズを選ばせる (`srcset`)
- 背景画像の1枚目を最優先で読み込み、2枚目以降は切り替える直前に読み込む
- トップの先頭のカードの画像を最優先で読み込み、ほかのカードの画像は画面に近づいてから読み込む
- 横長のカードの画像は、表示する大きさ (198px、スマホでは 120px) に合わせたサイズだけを作る
- 大きいカードと Other Articles の画像は、画面幅ごとの実際の表示幅を `sizes` で伝え、必要以上に大きい画像を読み込まない (大きいカードが 1 枚だけで 2 列分に広がるときにも合わせる)
- CSS を HTML に埋め込み、CSS の読み込み待ちで最初の表示を止めない (`astro.config.mjs` で `build.inlineStylesheets` を指定すると、そちらが優先される)
- Google アナリティクスは本番のビルドだけで読み込み、計測の送信先へ先に接続しておく (preconnect)

検索エンジン向け (SEO)

- canonical と `og:url` の URL を正規化する (末尾のスラッシュをそろえ、404 と noindex のページには付けない)
- 記事の OGP に公開日、更新日、タグを付ける
- 構造化データ (JSON-LD): トップに WebSite と Person、記事に BlogPosting とパンくず
- ページごとに違う description (タグやカテゴリのページは件数と新しい記事のタイトル)
- `sitemap.xml`、`atom.xml` (新着20件のフィード)、`robots.txt` をテーマだけで作る
- `hidden: true` の記事は一覧、検索、サイトマップ、フィードから外し、noindex にする
- `site` が未設定のときは、間違った URL を出さずにビルド時に警告する
