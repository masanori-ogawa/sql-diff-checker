import { useCallback, useRef } from 'react'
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

interface DiffViewerProps {
  rows: SideBySideRow[]
}

export function DiffViewer({ rows }: DiffViewerProps) {
  const leftScrollRef = useRef<HTMLDivElement>(null)
  const rightScrollRef = useRef<HTMLDivElement>(null)
  const syncing = useRef(false)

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
        <h2 className="mb-2 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
          整形後 · 左
        </h2>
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
        <h2 className="mb-2 text-left text-sm font-semibold text-slate-700 dark:text-slate-300">
          整形後 · 右
        </h2>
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
