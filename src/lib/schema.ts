import { site } from 'virtual:quanopy/config';
import { categoryUrl } from './urls';

// 構造化データ (JSON-LD) のノード。home はサイトのトップの絶対 URL
export type SchemaNode = Record<string, unknown>;

const authorId = (home: string) => home + '#author';

/** トップページ: サイト (WebSite) と著者 (Person) */
export function siteSchema(home: string): SchemaNode[] {
  return [
    { '@type': 'WebSite', '@id': home + '#website', url: home, name: site.title, description: site.description, inLanguage: 'ja', publisher: { '@id': authorId(home) } },
    {
      '@type': 'Person',
      '@id': authorId(home),
      name: site.author.name,
      url: home,
      description: site.author.bio,
      ...(site.social.length && { sameAs: site.social.map((s) => s.href).filter((h) => /^https?:/.test(h)) }),
    },
  ];
}

interface Article { url: string; title: string; description?: string; image?: string; published: Date; modified?: Date; tags: string[]; category?: string }

/** 記事ページ: 記事 (BlogPosting) とパンくず (BreadcrumbList) */
export function articleSchema(home: string, { url, title, description, image, published, modified, tags, category }: Article): SchemaNode[] {
  return [
    {
      '@type': 'BlogPosting',
      '@id': url + '#article',
      mainEntityOfPage: url,
      headline: title,
      ...(description && { description }),
      ...(image && { image: new URL(image, home).href }),
      datePublished: published.toISOString(),
      dateModified: (modified ?? published).toISOString(),
      author: { '@id': authorId(home), '@type': 'Person', name: site.author.name, url: home },
      publisher: { '@id': authorId(home) },
      inLanguage: 'ja',
      ...(tags.length && { keywords: tags.join(', ') }),
      ...(category && { articleSection: category }),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: 'Home', item: home },
        ...(category ? [{ name: category, item: new URL(categoryUrl(category).slice(1), home).href }] : []),
        { name: title, item: url },
      ].map((x, i) => ({ '@type': 'ListItem', position: i + 1, ...x })),
    },
  ];
}
