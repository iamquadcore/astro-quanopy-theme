import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 空欄 (`updated:` のように値なし) は書いていないのと同じに扱う
const blank = (type) => z.preprocess((v) => v ?? undefined, type.optional());
const strings = blank(z.union([z.string(), z.array(z.string())]));

/** @param {import('astro:content').SchemaContext} context */
export const postSchema = ({ image }) => {
  // './' や '../' で始まるパスは最適化する画像、それ以外は public/ からのパスか URL
  const picture = z.union([z.string().regex(/^\.{1,2}\//).pipe(image()), z.string()]).nullish();
  return z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: blank(z.coerce.date()),
    permalink: z.string(),
    tags: strings,
    categories: strings,
    hidden: blank(z.boolean()),
    description: z.string().nullish(),
    cover: picture,
    og_image: picture,
    thumbnail: blank(z.string()),
    aliases: strings,
    banner: z.object({ type: z.string().optional(), bgurl: z.string().optional() }).nullish(),
  });
};

// defineCollection() に渡す記事コレクションの定義
export const postsCollection = ({ base = './src/content/posts' } = {}) => ({
  loader: glob({ pattern: '**/*.md', base }),
  schema: postSchema,
});
