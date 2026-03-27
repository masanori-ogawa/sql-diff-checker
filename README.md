# SQL Diff Checker

2 つの SQL を貼り付け、MySQL 向けに自動整形したうえで左右並びの diff を表示するローカル用ツールです。CloudWatch などからコピーした際に混ざる不可視文字（例: U+2060）は除去してから比較します。

タブ「EXPLAIN → Markdown」では、`EXPLAIN` のタブ区切り結果を Markdown テーブルに変換し、コピーできます（12 列は `partitions` / `possible_keys` を除いて 10 列に整形）。

## 必要環境

- [Bun](https://bun.sh/)

## 使い方

```bash
bun install
bun run dev
```

ブラウザで表示された URL を開き、**SQL Diff** では SQL 1 / SQL 2 に貼り付けて「比較（整形 + diff）」を、**EXPLAIN → Markdown** では EXPLAIN 結果を貼り付けて「変換」を押してください。

## ビルド

```bash
bun run build
bun run preview
```

## Cloudflare Workers へのデプロイ

静的ファイル（`dist/`）を [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) で配信します。設定はルートの [`wrangler.jsonc`](wrangler.jsonc) です。

初回はログインしてからデプロイします。

```bash
bunx wrangler login
bun run deploy
```

公開 URL は `https://sql-diff-checker.<アカウント>.workers.dev` 形式になります（`wrangler.jsonc` の `name` に応じて変わります）。

CI など非対話環境では [`CLOUDFLARE_API_TOKEN`](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/) を設定したうえで `bun run deploy` を実行してください。設定検証だけなら `bunx wrangler deploy --dry-run` が使えます。

## スタック

- Vite + React + TypeScript
- Tailwind CSS v4（`@tailwindcss/vite`）
- [sql-formatter](https://github.com/sql-formatter-org/sql-formatter)（MySQL）
- [diff](https://www.npmjs.com/package/diff)（行・単語 diff）
