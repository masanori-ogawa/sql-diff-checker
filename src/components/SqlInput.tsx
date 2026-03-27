interface SqlInputProps {
  sql1: string
  sql2: string
  onSql1Change: (value: string) => void
  onSql2Change: (value: string) => void
  onCompare: () => void
  disabled?: boolean
}

export function SqlInput({
  sql1,
  sql2,
  onSql1Change,
  onSql2Change,
  onCompare,
  disabled,
}: SqlInputProps) {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <label className="flex flex-col gap-2 text-left">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
          SQL 1
        </span>
        <textarea
          className="min-h-[180px] w-full resize-y rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm text-slate-900 shadow-sm outline-none ring-violet-500/30 focus:border-violet-500 focus:ring-2 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          spellCheck={false}
          value={sql1}
          onChange={(e) => onSql1Change(e.target.value)}
          placeholder="1 つ目の SQL を貼り付け…"
        />
      </label>
      <label className="flex flex-col gap-2 text-left">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
          SQL 2
        </span>
        <textarea
          className="min-h-[180px] w-full resize-y rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm text-slate-900 shadow-sm outline-none ring-violet-500/30 focus:border-violet-500 focus:ring-2 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
          spellCheck={false}
          value={sql2}
          onChange={(e) => onSql2Change(e.target.value)}
          placeholder="2 つ目の SQL を貼り付け…"
        />
      </label>
      <div className="md:col-span-2 flex justify-center">
        <button
          type="button"
          disabled={disabled}
          onClick={onCompare}
          className="rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          比較（整形 + diff）
        </button>
      </div>
    </section>
  )
}
