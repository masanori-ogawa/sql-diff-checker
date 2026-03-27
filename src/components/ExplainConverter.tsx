import { useCallback, useEffect, useState } from 'react'
import { explainTextToMarkdown, type ExplainParseResult } from '../lib/explainParser'

export function ExplainConverter() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<ExplainParseResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copyDone, setCopyDone] = useState(false)

  const handleConvert = useCallback(() => {
    setError(null)
    setCopyDone(false)
    try {
      setResult(explainTextToMarkdown(input))
    } catch (e) {
      const message =
        e instanceof Error ? e.message : '変換に失敗しました。'
      setError(message)
      setResult(null)
    }
  }, [input])

  const handleCopy = useCallback(async () => {
    if (!result?.markdown) return
    try {
      await navigator.clipboard.writeText(result.markdown)
      setCopyDone(true)
    } catch {
      setError('クリップボードへのコピーに失敗しました。')
    }
  }, [result])

  useEffect(() => {
    if (!copyDone) return
    const t = window.setTimeout(() => setCopyDone(false), 2000)
    return () => window.clearTimeout(t)
  }, [copyDone])

  return (
    <section className="mt-6 space-y-6">
      <label className="flex flex-col gap-2 text-left">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
          EXPLAIN 結果（タブ区切りテキスト）
        </span>
        <textarea
          className="min-h-[220px] w-full resize-y rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm text-slate-900 shadow-sm outline-none ring-violet-500/30 focus:border-violet-500 focus:ring-2 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          spellCheck={false}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="EXPLAIN の結果（タブ区切り）をそのまま貼り付け…"
        />
      </label>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleConvert}
          className="rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-500"
        >
          変換
        </button>
        {result ? (
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            {copyDone ? 'コピーしました' : 'Markdown をコピー'}
          </button>
        ) : null}
      </div>

      {error ? (
        <p
          className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      {result ? (
        <>
          <div>
            <h2 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              Markdown
            </h2>
            <pre className="max-h-[min(40vh,320px)] overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-800 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-200">
              {result.markdown}
            </pre>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              プレビュー
            </h2>
            <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs md:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80">
                    {result.headers.map((h) => (
                      <th
                        key={h}
                        className="whitespace-nowrap px-3 py-2 font-semibold text-slate-800 dark:text-slate-100"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.dataRows.map((row, ri) => (
                    <tr
                      key={ri}
                      className="border-b border-slate-100 odd:bg-white even:bg-slate-50/80 dark:border-slate-800 dark:odd:bg-slate-950 dark:even:bg-slate-900/50"
                    >
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          className="max-w-[min(28vw,240px)] px-3 py-1.5 font-mono text-slate-800 wrap-break-word whitespace-pre-wrap dark:text-slate-200"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </section>
  )
}
