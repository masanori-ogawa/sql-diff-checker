import { format } from 'sql-formatter'

export function formatSqlForCompare(sql: string): string {
  const trimmed = sql.trim()
  if (!trimmed) {
    return ''
  }
  return format(trimmed, {
    language: 'mysql',
    keywordCase: 'upper',
    tabWidth: 2,
    useTabs: false,
  })
}
