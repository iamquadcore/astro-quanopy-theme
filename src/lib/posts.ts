import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import { getCollection, type CollectionEntry } from 'astro:content';
import { toSlug } from './urls';

export type Post = CollectionEntry<'posts'>;
export type TermKind = 'tags' | 'categories';

// hidden: true の記事は一覧に出さない(URL では開ける)
export async function getListedPosts() {
  const posts = await getCollection('posts', ({ data }) => !data.hidden);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

// 同じタグを1つでも持つ記事を新しい順に返す(自分自身は除く)
export async function getRelatedPosts(post: Post, max = 2) {
  const tags = toArray(post.data.tags);
  const posts = await getListedPosts();
  return posts.filter((p) => p.id !== post.id && toArray(p.data.tags).some((t) => tags.includes(t))).slice(0, max);
}

// 一覧ページの説明文。件数と新しい記事のタイトルを入れて、ページごとに違う文にする
export function listDescription(label: string, posts: Post[], max = 120) {
  const text = `${label}の記事 ${posts.length} 件: ${posts.map((p) => p.data.title).join('、')}`;
  return text.length > max ? text.slice(0, max - 1) + '…' : text;
}

// 時系列で前後の記事。一覧に出さない記事 (hidden) は前後を持たない
export async function getAdjacentPosts(post: Post) {
  const posts = await getListedPosts();
  const i = posts.findIndex((p) => p.id === post.id);
  if (i < 0) return { newer: undefined, older: undefined };
  return { newer: posts[i - 1], older: posts[i + 1] };
}

// 読了時間の目安 (分)。日本語は1分に約500字として数える
export const readingMinutes = (body = '') => Math.max(1, Math.round(plainText(body).length / 500));

export const pageCount = (total: number, per: number) => Math.max(1, Math.ceil(total / per));

export const toArray = (v?: string | string[]) =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

export function countBy(posts: Post[], key: TermKind) {
  const map = new Map<string, number>();
  for (const p of posts) {
    for (const v of toArray(p.data[key])) map.set(v, (map.get(v) ?? 0) + 1);
  }
  return [...map].sort(([a], [b]) => a.localeCompare(b));
}

// タグやカテゴリごとの記事。slug は URL に使う名前。
// 「Foo Bar」と「Foo-Bar」のように URL が同じになる名前は1つにまとめ、記事の多いほうの名前を見出しにする
export async function groupByTerm(kind: TermKind) {
  const all = await getListedPosts();
  const names = new Map<string, string>();
  for (const [name] of countBy(all, kind).sort(([, a], [, b]) => b - a)) {
    const slug = toSlug(name);
    if (!names.has(slug)) names.set(slug, name);
  }
  return [...names].map(([slug, name]) => ({
    slug,
    name,
    posts: all.filter((p) => toArray(p.data[kind]).some((t) => toSlug(t) === slug)),
  }));
}

export type OgImage = { src: string; width: number; height: number };

// 年ごとに分ける。並びは渡された順のまま
export function byYear(posts: Post[]): [year: string, posts: Post[]][] {
  const map = new Map<string, Post[]>();
  for (const p of posts) {
    const year = String(p.data.date.getUTCFullYear());
    map.set(year, [...(map.get(year) ?? []), p]);
  }
  return [...map];
}

// public/ からのパスか URL。img/a.jpg は /img/a.jpg として扱う
export const asUrl = (v: string) => (/^(https?:)?\//.test(v) ? v : '/' + v);
// 大きさの分からない画像は 1200×630 とみなす
export const asOgImage = (v: string | ImageMetadata): OgImage =>
  typeof v === 'string' ? { src: asUrl(v), width: 1200, height: 630 } : v;

// cover を書いていない記事は、記事と同じ名前のフォルダの cover.* を使う。複数あれば coverExts の順
// (SVG は OGP 画像にできないので最後にする)
const coverExts = ['webp', 'jpg', 'jpeg', 'png', 'gif', 'svg'];
const defaultCovers = import.meta.glob<ImageMetadata>('/src/**/cover.{webp,jpg,jpeg,png,gif,svg}', { eager: true, import: 'default' });

export function coverOf({ data: { cover }, filePath }: Post) {
  const base = '/' + filePath?.replace(/\.md$/, '') + '/cover.';
  return cover || coverExts.map((ext) => defaultCovers[base + ext]).find(Boolean);
}

// OGP 画像の URL。og_image、cover の順に使う
export async function ogImage(post: Post): Promise<OgImage | undefined> {
  const img = post.data.og_image || coverOf(post);
  if (!img) return undefined;
  if (typeof img === 'string') return asOgImage(img);
  if (img.format === 'svg') return undefined;
  const width = Math.min(1200, img.width);
  const height = Math.round((img.height * width) / img.width);
  return { src: (await getImage({ src: img, width, height, format: 'jpeg' })).src, width, height };
}

// Markdown 本文から見出し・目次・画像・記号を除いた地の文を取り出す(&nbsp; などの文字参照は文字に戻す)
export function plainText(body = '') {
  return body
    .replace(/^[ \t]*`{3}[^`\n]*\n[\s\S]*?^[ \t]*`{3}/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/^\s*[-*+]\s+(目次|\[[^\]]*\]\(#[^)]*\))\s*$/gm, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s.*$/gm, ' ')
    .replace(/[*`~>]/g, '')
    .replace(/&(nbsp|amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);/gi, (_, e: string) => {
      const named: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
      if (e[0] !== '#') return named[e.toLowerCase()];
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/[\s　]+/g, ' ')
    .trim();
}

// 一覧用の書き出し。先頭の見出しを飛ばし、次の見出しの手前まで。
// 導入文がない(目次や画像だけの)記事は、次に文章のある節を使う
export function excerpt(body = '', max = 160) {
  const sections = body.replace(/^[ \t]*`{3}[^`\n]*\n[\s\S]*?^[ \t]*`{3}/gm, ' ').split(/^#{1,6}\s.*$/m);
  for (const section of sections) {
    const text = plainText(section);
    if (text) return text.slice(0, max);
  }
  return '';
}

const pad = (n: number) => String(n).padStart(2, '0');
// front-matter の日付は UTC として読まれるため、UTC で出せば書いた日付のまま表示される
export const formatDate = (d: Date) =>
  [d.getUTCFullYear() % 100, d.getUTCMonth() + 1, d.getUTCDate()].map(pad).join('/');
