#!/usr/bin/env node
// 記事の雛形を作るコマンド
//   quanopy new <name> [--draft] [--root <dir>]
// <name> に tech/hoge のようにフォルダを含めると、そのフォルダに作り permalink にも入れる
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const usage = `使い方: npm run new <name> [-- --draft]

  <name>     ファイル名 (拡張子なし)。tech/hoge のようにフォルダも指定できます
  --draft    src/content/posts/ ではなく temporary/ に作ります
  --root     サイトのルート (既定: 今のフォルダ)`;

const show = (p) => relative(root, p).replaceAll('\\', '/');
const fail = (message) => {
  console.error(`エラー: ${message}\n\n${usage}`);
  process.exit(1);
};

let parsed;
try {
  parsed = parseArgs({
    allowPositionals: true,
    options: {
      draft: { type: 'boolean' },
      root: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
} catch (e) {
  fail(e.message);
}
const { values, positionals } = parsed;
const [command, name, ...rest] = positionals;

if (values.help || !command) {
  console.log(usage);
  process.exit(0);
}
if (command !== 'new') fail(`知らないコマンドです: ${command}`);
if (!name) fail('ファイル名を指定してください');
if (rest.length) fail(`余分な引数があります: ${rest.join(' ')}`);

const draft = values.draft;

const segments = name.replace(/\.md$/, '').split(/[\\/]+/).filter(Boolean);
if (!segments.length) fail('ファイル名を指定してください');
for (const s of segments) {
  if (s === '.' || s === '..' || !/^[^\s\\/:*?"<>|#%]+$/.test(s)) {
    fail(`ファイル名に使えない文字が含まれています: ${s}\n(空白と \\ / : * ? " < > | # % は使えません)`);
  }
}

const root = resolve(values.root ?? '.');
const dir = join(root, draft ? 'temporary' : 'src/content/posts');
const file = join(dir, ...segments) + '.md';
const assets = join(dir, ...segments);

for (const p of [file, assets]) {
  if (existsSync(p)) fail(`すでにあります: ${show(p)}`);
}

// 日付はパソコンの時計 (ローカル時刻) の今日
const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const permalink = [date.replaceAll('-', '/'), ...segments].join('/');
const title = segments.at(-1);

// サイトの scaffolds/post.md があればそれを、なければテーマの雛形を使う
const own = join(root, 'scaffolds/post.md');
const scaffold = existsSync(own) ? own : fileURLToPath(new URL('../scaffolds/post.md', import.meta.url));
const vars = { title, name: title, date, permalink };
const content = readFileSync(scaffold, 'utf8').replace(/\{\{\s*(\w+)\s*\}\}/g, (m, key) => (Object.hasOwn(vars, key) ? vars[key] : m));

mkdirSync(assets, { recursive: true });
writeFileSync(file, content);

console.log(`作成しました (雛形: ${scaffold === own ? show(own) : 'テーマの標準'}):
  ${show(file)}
  ${show(assets)}/ (画像用)`);
