/** よく使う SQL キーワード（整形後は大文字想定） */
const KEYWORDS = new Set([
  'SELECT',
  'FROM',
  'WHERE',
  'JOIN',
  'LEFT',
  'RIGHT',
  'INNER',
  'OUTER',
  'CROSS',
  'FULL',
  'ON',
  'AS',
  'AND',
  'OR',
  'NOT',
  'NULL',
  'IN',
  'IS',
  'LIKE',
  'BETWEEN',
  'EXISTS',
  'ORDER',
  'BY',
  'GROUP',
  'HAVING',
  'LIMIT',
  'OFFSET',
  'DISTINCT',
  'COUNT',
  'SUM',
  'AVG',
  'MAX',
  'MIN',
  'CASE',
  'WHEN',
  'THEN',
  'ELSE',
  'END',
  'UNION',
  'ALL',
  'ANY',
  'DESC',
  'ASC',
  'WITH',
  'INSERT',
  'UPDATE',
  'DELETE',
  'INTO',
  'VALUES',
  'SET',
  'EXPLAIN',
  'TRUE',
  'FALSE',
])

export type SqlTokenKind = 'keyword' | 'string' | 'number' | 'ident' | 'other'

export interface SqlToken {
  text: string
  kind: SqlTokenKind
}

/**
 * 1 行をざっくりトークン分割してシンタックス風の色分けに使う。
 */
export function tokenizeSqlLine(line: string): SqlToken[] {
  const tokens: SqlToken[] = []
  const re =
    /('(?:''|[^'])*')|(`(?:``|[^`])*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][\w]*\b)|(\s+)|(.)/gs
  let m: RegExpExecArray | null
  while ((m = re.exec(line)) !== null) {
    const sQuote = m[1]
    const bQuote = m[2]
    const num = m[3]
    const word = m[4]
    const space = m[5]
    const other = m[6]
    if (sQuote) {
      tokens.push({ text: sQuote, kind: 'string' })
    } else if (bQuote) {
      tokens.push({ text: bQuote, kind: 'string' })
    } else if (num) {
      tokens.push({ text: num, kind: 'number' })
    } else if (word) {
      const upper = word.toUpperCase()
      tokens.push({
        text: word,
        kind: KEYWORDS.has(upper) ? 'keyword' : 'ident',
      })
    } else if (space) {
      tokens.push({ text: space, kind: 'other' })
    } else if (other) {
      tokens.push({ text: other, kind: 'other' })
    }
  }
  return tokens
}
