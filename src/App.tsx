import { useCallback, useState } from 'react'
import { DiffViewer } from './components/DiffViewer'
import { ExplainConverter } from './components/ExplainConverter'
import { SqlInput } from './components/SqlInput'
import { buildSideBySideRows } from './lib/diffCalculator'
import { formatSqlForCompare } from './lib/sqlFormatter'
import { sanitizeSql } from './lib/sanitize'

type AppTab = 'sql-diff' | 'explain-md'

function App() {
  const [tab, setTab] = useState<AppTab>('sql-diff')
  const [sql1, setSql1] = useState('')
  const [sql2, setSql2] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<ReturnType<typeof buildSideBySideRows> | null>(
    null,
  )

  const handleCompare = useCallback(() => {
    setError(null)
    try {
      const a = formatSqlForCompare(sanitizeSql(sql1))
      const b = formatSqlForCompare(sanitizeSql(sql2))
      setRows(buildSideBySideRows(a, b))
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'SQL の整形または比較に失敗しました。'
      setError(message)
      setRows(null)
    }
  }, [sql1, sql2])

  const hasResult = rows !== null

  return (
    <div className="mx-auto max-w-auto px-4 py-8 text-left">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 md:text-3xl">
          SQL Diff Checker
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
          {tab === 'sql-diff' ? (
            <>
              2 つの SQL を貼り付けて比較すると、MySQL 向けに自動整形したうえで左右並びの
              diff を表示します。CloudWatch からコピーした際に混ざる不可視文字は除去します。
            </>
          ) : (
            <>
              MySQL の{' '}
              <code className="rounded bg-slate-200 px-1 py-0.5 font-mono text-xs dark:bg-slate-800">
                EXPLAIN
              </code>{' '}
              結果（タブ区切り）を Markdown テーブルに変換し、コピーしやすくします。
            </>
          )}
        </p>
      </header>

      <nav
        className="mb-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-700"
        role="tablist"
        aria-label="機能の切り替え"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'sql-diff'}
          id="tab-sql-diff"
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab === 'sql-diff'
              ? 'bg-violet-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
          onClick={() => setTab('sql-diff')}
        >
          SQL Diff
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'explain-md'}
          id="tab-explain-md"
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            tab === 'explain-md'
              ? 'bg-violet-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
          onClick={() => setTab('explain-md')}
        >
          EXPLAIN → Markdown
        </button>
      </nav>

      {tab === 'sql-diff' ? (
        <>
          <SqlInput
            sql1={sql1}
            sql2={sql2}
            onSql1Change={setSql1}
            onSql2Change={setSql2}
            onCompare={handleCompare}
          />

          {error ? (
            <p
              className="mt-6 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          {hasResult && rows ? <DiffViewer rows={rows} /> : null}
        </>
      ) : (
        <ExplainConverter />
      )}
    </div>
  )
}

export default App
