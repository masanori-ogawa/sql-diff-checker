import { useCallback, useEffect, useRef, useState } from 'react'
import {
  buildWordDiffParts,
  type SideBySideRow,
  type WordPart,
} from '../lib/diffCalculator'
import { tokenizeSqlLine, type SqlTokenKind } from '../lib/sqlHighlight'

function tokenClass(kind: SqlTokenKind): string {
  switch (kind) {
    case 'keyword':
      return 'text-violet-600 dark:text-violet-400 font-medium'
    case 'string':
      return 'text-emerald-600 dark:text-emerald-400'
    case 'number':
      return 'text-amber-600 dark:text-amber-400'
    case 'ident':
      return 'text-slate-800 dark:text-slate-200'
    default:
      return 'text-slate-700 dark:text-slate-300'
  }
}

function HighlightedPlain({ text }: { text: string }) {
  const tokens = tokenizeSqlLine(text)
  return (
    <>
      {tokens.map((t, i) => (
        <span key={i} className={tokenClass(t.kind)}>
          {t.text}
        </span>
      ))}
    </>
  )
}

function HighlightedWordParts({
  parts,
  side,
}: {
  parts: WordPart[]
  side: 'left' | 'right'
}) {
  return (
    <>
      {parts.map((p, i) => {
        const diffBg =
          p.kind === 'del'
            ? 'bg-rose-200/90 dark:bg-rose-900/60'
            : p.kind === 'add'
              ? 'bg-emerald-200/90 dark:bg-emerald-900/60'
              : ''
        const tokens = tokenizeSqlLine(p.text)
        if (p.kind === 'same') {
          return (
            <span key={i}>
              {tokens.map((t, j) => (
                <span key={j} className={tokenClass(t.kind)}>
                  {t.text}
                </span>
              ))}
            </span>
          )
        }
        if (side === 'left' && p.kind === 'add') {
          return null
        }
        if (side === 'right' && p.kind === 'del') {
          return null
        }
        return (
          <span key={i} className={`rounded-sm ${diffBg}`}>
            {tokens.map((t, j) => (
              <span key={j} className={tokenClass(t.kind)}>
                {t.text}
              </span>
            ))}
          </span>
        )
      })}
    </>
  )
}

function rowCellClass(
  side: 'left' | 'right',
  row: SideBySideRow,
): string {
  const cell = side === 'left' ? row.left : row.right
  if (!cell) {
    return 'bg-slate-100/80 dark:bg-slate-900/50'
  }
  switch (cell.side) {
    case 'del':
      return 'bg-rose-50 dark:bg-rose-950/35'
    case 'add':
      return 'bg-emerald-50 dark:bg-emerald-950/35'
    case 'chg':
      return 'bg-amber-50/60 dark:bg-amber-950/25'
    default:
      return 'bg-white dark:bg-slate-950'
  }
}

function extractText(rows: SideBySideRow[], side: 'left' | 'right'): string {
  return rows
    .map((r) => (side === 'left' ? r.left?.text : r.right?.text))
    .filter((t): t is string => t !== undefined)
    .join('\n')
}

interface DiffViewerProps {
  rows: SideBySideRow[]
}

export function DiffViewer({ rows }: DiffViewerProps) {
  const leftScrollRef = useRef<HTMLDivElement>(null)
  const rightScrollRef = useRef<HTMLDivElement>(null)
  const syncing = useRef(false)
  const [copyDoneLeft, setCopyDoneLeft] = useState(false)
  const [copyDoneRight, setCopyDoneRight] = useState(false)

  useEffect(() => {
    if (!copyDoneLeft) return
    const t = window.setTimeout(() => setCopyDoneLeft(false), 2000)
    return () => window.clearTimeout(t)
  }, [copyDoneLeft])

  useEffect(() => {
    if (!copyDoneRight) return
    const t = window.setTimeout(() => setCopyDoneRight(false), 2000)
    return () => window.clearTimeout(t)
  }, [copyDoneRight])

  const handleCopyLeft = useCallback(async () => {
    const text = extractText(rows, 'left')
    try {
      await navigator.clipboard.writeText(text)
      setCopyDoneLeft(true)
    } catch (e) {
      console.error('クリップボードへのコピーに失敗しました。', e)
    }
  }, [rows])

  const handleCopyRight = useCallback(async () => {
    const text = extractText(rows, 'right')
    try {
      await navigator.clipboard.writeText(text)
      setCopyDoneRight(true)
    } catch (e) {
      console.error('クリップボードへのコピーに失敗しました。', e)
    }
  }, [rows])

  const syncScroll = useCallback((source: 'left' | 'right') => {
    const left = leftScrollRef.current
    const right = rightScrollRef.current
    if (!left || !right || syncing.current) return
    syncing.current = true
    const src = source === 'left' ? left : right
    const dst = source === 'left' ? right : left
    dst.scrollTop = src.scrollTop
    requestAnimationFrame(() => {
      syncing.current = false
    })
  }, [])

  return (
    <section className="mt-8 grid gap-4 md:grid-cols-2">
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
            整形後 · 左
          </h2>
          <button
            type="button"
            onClick={handleCopyLeft}
            className="shrink-0 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            {copyDoneLeft ? 'コピーしました' : 'SQL をコピー'}
          </button>
        </div>
        <div
          ref={leftScrollRef}
          onScroll={() => syncScroll('left')}
          className="overflow-auto rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/40"
        >
          <table className="w-full border-collapse font-mono text-xs leading-relaxed md:text-sm">
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx}>
                  <td className="w-10 shrink-0 select-none border-b border-slate-200/80 py-0.5 pr-2 text-right align-top text-slate-400 dark:border-slate-700/80">
                    {row.left?.lineNum ?? ''}
                  </td>
                  <td
                    className={`border-b border-slate-200/80 py-0.5 pl-1 align-top text-left whitespace-pre-wrap break-all dark:border-slate-700/80 ${rowCellClass('left', row)}`}
                  >
                    {row.left ? (
                      row.useWordDiff ? (
                        <HighlightedWordParts
                          side="left"
                          parts={
                            row.right
                              ? buildWordDiffParts(row.left.text, row.right.text)
                                  .leftParts
                              : []
                          }
                        />
                      ) : (
                        <HighlightedPlain text={row.left.text} />
                      )
                    ) : (
                      '\u00a0'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
            整形後 · 右
          </h2>
          <button
            type="button"
            onClick={handleCopyRight}
            className="shrink-0 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            {copyDoneRight ? 'コピーしました' : 'SQL をコピー'}
          </button>
        </div>
        <div
          ref={rightScrollRef}
          onScroll={() => syncScroll('right')}
          className="overflow-auto rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/40"
        >
          <table className="w-full border-collapse font-mono text-xs leading-relaxed md:text-sm">
            <tbody>
              {rows.map((row, idx) => (
                <tr key={idx}>
                  <td className="w-10 shrink-0 select-none border-b border-slate-200/80 py-0.5 pr-2 text-right align-top text-slate-400 dark:border-slate-700/80">
                    {row.right?.lineNum ?? ''}
                  </td>
                  <td
                    className={`border-b border-slate-200/80 py-0.5 pl-1 align-top text-left whitespace-pre-wrap break-all dark:border-slate-700/80 ${rowCellClass('right', row)}`}
                  >
                    {row.right ? (
                      row.useWordDiff ? (
                        <HighlightedWordParts
                          side="right"
                          parts={
                            row.left
                              ? buildWordDiffParts(row.left.text, row.right.text)
                                  .rightParts
                              : []
                          }
                        />
                      ) : (
                        <HighlightedPlain text={row.right.text} />
                      )
                    ) : (
                      '\u00a0'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
