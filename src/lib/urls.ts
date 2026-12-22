// サイト内のページの URL。リンクはここの関数で作り、文字列で組み立てない

// タグやカテゴリの名前を URL に使う形にする。
// # / ? % \ はリンクが切れたりビルドが止まったりするので置き換える (C# は C-sharp。- だけにすると C と区別しにくい)
export const toSlug = (s: string) =>
  s.trim().replace(/[\s_]+/g, '-').replace(/#/g, '-sharp').replace(/[/?%\\]+/g, '-');

// permalink の前後に / を書いても書かなくても同じ URL にする
export const postPath = ({ permalink }: { permalink: string }) => permalink.replace(/^\/+|\/+$/g, '');
export const postUrl = (data: { permalink: string }) => `/${postPath(data)}/`;
export const tagUrl = (name: string) => `/tags/${toSlug(name)}/`;
export const categoryUrl = (name: string) => `/categories/${toSlug(name)}/`;

/** サイトのトップの絶対 URL。astro.config の site が未設定なら undefined */
export const homeUrl = (origin: URL | undefined) => origin && new URL(import.meta.env.BASE_URL, origin).href;
