import { visit } from 'unist-util-visit';

// 本文の外部リンク (http(s):// か // で始まり、サイトと別のホスト) を別タブで開く。
// 開いた先から元のページを操作されないよう rel に noopener と noreferrer を足す
export default function rehypeExternalLinks({ site } = {}) {
  const host = site ? new URL(site).host : undefined;
  const isExternal = (href) => {
    if (typeof href !== 'string' || !/^(https?:)?\/\//i.test(href)) return false;
    try { return !host || new URL(href, 'https://example.invalid').host !== host; } catch { return false; }
  };
  return (tree) => {
    // Markdown に HTML のまま書いた <a> は文字列 (raw) で届くので、target のないものに付け足す
    visit(tree, 'raw', (node) => {
      node.value = node.value.replace(/<a\s[^>]*>/gi, (tag) => {
        const href = /\shref\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1];
        if (!isExternal(href) || /\starget\s*=/i.test(tag) || /\srel\s*=/i.test(tag)) return tag;
        return tag.replace(/>$/, ' target="_blank" rel="noopener noreferrer">');
      });
    });
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'a' || !isExternal(node.properties?.href)) return;
      node.properties.target = '_blank';
      const rel = [node.properties.rel ?? []].flat().flatMap((r) => String(r).split(/\s+/)).filter(Boolean);
      node.properties.rel = [...new Set([...rel, 'noopener', 'noreferrer'])];
    });
  };
}
