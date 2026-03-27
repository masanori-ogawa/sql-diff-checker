/** Markdown テーブル内でパイプをエスケープ */
function escapeCell(value: string): string {
  return value.replace(/\|/g, '\\|')
}

const HEADERS_FULL_OMIT: readonly string[] = [
  'id',
  'select_type',
  'table',
  'type',
  'key',
  'key_len',
  'ref',
  'rows',
  'filtered',
  'Extra',
]

/** 12 列（partitions / possible_keys あり）の行から、Markdown 用 10 列に射影 */
function projectTwelveColumns(cells: string[]): string[] {
  if (cells.length !== 12) {
    throw new Error(
      `12 列形式を想定しましたが、列数が ${cells.length} でした。`,
    )
  }
  return [
    cells[0],
    cells[1],
    cells[2],
    cells[4],
    cells[6],
    cells[7],
    cells[8],
    cells[9],
    cells[10],
    cells[11],
  ]
}

/** 10 列（partitions / possible_keys なし）の行はそのまま */
function normalizeRow(cells: string[], columnCount: 10 | 12): string[] {
  if (columnCount === 12) {
    return projectTwelveColumns(cells)
  }
  if (cells.length !== 10) {
    throw new Error(
      `10 列形式を想定しましたが、列数が ${cells.length} でした。`,
    )
  }
  return cells
}

function splitNonEmptyLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
}

export interface ExplainParseResult {
  markdown: string
  /** プレビュー用: ヘッダ名と各行のセル（Markdown 用に射影済み） */
  headers: string[]
  dataRows: string[][]
}

/**
 * MySQL EXPLAIN のタブ区切りテキストを、指定形式の Markdown テーブルに変換する。
 *
 * - 12 列: `partitions`（4 列目）と `possible_keys`（6 列目）を除く。
 * - 10 列: そのまま（上記と同じ列順を想定）。
 */
export function explainTextToMarkdown(input: string): ExplainParseResult {
  const raw = input.trim()
  if (!raw) {
    throw new Error('EXPLAIN 結果を入力してください。')
  }

  const lines = splitNonEmptyLines(raw)
  const rows: string[][] = lines.map((line) => line.split('\t'))

  const counts = new Set(rows.map((r) => r.length))
  if (counts.size > 1) {
    throw new Error(
      '行ごとに列数が異なります。同じ形式の EXPLAIN 結果のみ貼り付けてください。',
    )
  }

  const firstLen = rows[0].length
  let columnCount: 10 | 12
  if (firstLen === 12) {
    columnCount = 12
  } else if (firstLen === 10) {
    columnCount = 10
  } else {
    throw new Error(
      `列数は 10 または 12 を想定しています（現在: ${firstLen}）。`,
    )
  }

  const normalizedRows = rows.map((cells) => normalizeRow(cells, columnCount))

  const headers = [...HEADERS_FULL_OMIT]
  const headerLine =
    '| ' +
    headers.map((h) => `**${escapeCell(h)}**`).join(' | ') +
    ' |'
  const sepLine =
    '| ' + headers.map(() => '---').join(' | ') + ' |'
  const dataLines = normalizedRows.map(
    (cells) =>
      '| ' +
      cells.map((c) => escapeCell(c.trim())).join(' | ') +
      ' |',
  )

  const markdown = [headerLine, sepLine, ...dataLines].join('\n')

  return {
    markdown,
    headers,
    dataRows: normalizedRows,
  }
}
