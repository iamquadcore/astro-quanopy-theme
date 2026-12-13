// 本文に手書きした目次のリストを <nav class="toc"> にする。記事の書き方は変えない。対象は次の2つ
// 1. 「目次」という1項目の下に、リストを入れ子にしたもの
// 2. ## 以下の見出しより前にある、ページ内リンクだけのリスト
export default function rehypeTocList() {
  return (tree) => {
    let beforeSection = true;
    tree.children = tree.children.map((node) => {
      if (node.type !== 'element') return node;
      if (/^h[2-6]$/.test(node.tagName)) beforeSection = false;
      if (node.tagName !== 'ul') return node;
      const list = titled(node) ?? (beforeSection && links(node) > 1 ? node : undefined);
      return list ? toc(list) : node;
    });
  };
}

const elements = (node) => node.children.filter((c) => c.type === 'element');
const textOf = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(textOf).join(''));

// 形1: 中身のリストを返す
function titled(ul) {
  const items = elements(ul);
  if (items.length !== 1) return;
  const inner = items[0].children.find((c) => c.tagName === 'ul');
  const label = items[0].children.filter((c) => c !== inner).map(textOf).join('').trim();
  return label === '目次' ? inner : undefined;
}

// 形2: すべての項目がページ内リンク1つ (と同じ形の入れ子) ならリンクの数、違えば 0
function links(ul) {
  let count = 0;
  for (const li of elements(ul)) {
    // 項目の間に空行があるリストは、中身が <p> に入る
    const parts = li.children
      .flatMap((c) => (c.tagName === 'p' ? c.children : [c]))
      .filter((c) => c.type !== 'text' || c.value.trim());
    const [link, sub, ...extra] = parts;
    if (extra.length || link?.tagName !== 'a' || !String(link.properties.href).startsWith('#')) return 0;
    count += 1;
    if (!sub) continue;
    const nested = sub.tagName === 'ul' ? links(sub) : 0;
    if (!nested) return 0;
    count += nested;
  }
  return count;
}

function toc(list) {
  const el = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
  return el('nav', { className: ['toc'], ariaLabel: '目次' }, [
    el('p', { className: ['toc-title'] }, [{ type: 'text', value: '目次' }]),
    list,
  ]);
}
