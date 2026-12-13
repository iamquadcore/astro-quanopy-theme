// 「前提」という見出しと、次の見出し (同じか上のレベル) までの本文を <div class="premise"> で囲む。
// 見出しはそのまま残すので、目次からのリンクは変わらない
export default function rehypePremiseBox() {
  return (tree) => {
    const nodes = tree.children;
    const out = [];
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const level = levelOf(node);
      out.push(node);
      if (!level || textOf(node).trim() !== '前提') continue;
      let end = i + 1;
      // section は文末の注釈
      while (end < nodes.length && nodes[end].tagName !== 'section' && !(levelOf(nodes[end]) <= level)) end++;
      // 末尾の空行 (全角空白だけの段落など) は枠の外に残す
      while (end > i + 1 && isBlank(nodes[end - 1])) end--;
      if (end === i + 1) continue;
      const body = nodes.slice(i + 1, end);
      trimEnd(body.at(-1));
      out[out.length - 1] = { type: 'element', tagName: 'div', properties: { className: ['premise'] }, children: [node, ...body] };
      i = end - 1;
    }
    tree.children = out;
  };
}

const levelOf = (node) => (node.type === 'element' && /^h[1-6]$/.test(node.tagName) ? Number(node.tagName[1]) : undefined);
const textOf = (node) => (node.type === 'text' ? node.value : (node.children ?? []).map(textOf).join(''));
const isBlank = (node) =>
  node.type === 'text' ? !node.value.trim() : node.tagName === 'br' || (node.tagName === 'p' && node.children.every(isBlank));

// 段落の最後に残った改行と全角空白を取り、枠の下に空きができないようにする
function trimEnd(node) {
  if (node.tagName !== 'p') return;
  while (node.children.length && isBlank(node.children.at(-1))) node.children.pop();
}
