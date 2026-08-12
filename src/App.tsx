import { useMemo, useRef, useState } from 'react'
import { ExpenseForm } from './components/ExpenseForm'
import { SummaryChart } from './components/SummaryChart'
import { formatDay, inRange, labelFor, parseISO, rangeFor, shiftPeriod } from './dates'
import { parseExpenses, useExpenses } from './storage'
import { CATEGORY_COLORS, type Expense, type Period } from './types'

const PERIODS: { key: Period; label: string }[] = [
  { key: 'day', label: 'Diario' },
  { key: 'week', label: 'Semanal' },
  { key: 'month', label: 'Mensual' },
]

const CURRENCY = '$'

function money(value: number): string {
  return `${CURRENCY}${value.toLocaleString('es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export default function App() {
  const { expenses, setExpenses } = useExpenses()
  const [period, setPeriod] = useState<Period>('week')
  const [reference, setReference] = useState(new Date())
  const [notice, setNotice] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  const { from, to } = useMemo(() => rangeFor(period, reference), [period, reference])

  const visible = useMemo(
    () =>
      expenses
        .filter((e) => inRange(e.date, from, to))
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [expenses, from, to],
  )

  const total = visible.reduce((sum, e) => sum + e.amount, 0)
  const days = Math.round((to.getTime() - from.getTime()) / 86400000) + 1
  const average = total / days

  const chartData = useMemo(() => {
    if (period === 'day') {
      const byCategory = new Map<string, number>()
      for (const e of visible) byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount)
      return [...byCategory.entries()].map(([label, value]) => ({ label, value }))
    }
    const buckets: { label: string; value: number }[] = []
    for (let i = 0; i < days; i++) {
      const d = new Date(from)
      d.setDate(from.getDate() + i)
      buckets.push({ label: String(d.getDate()), value: 0 })
    }
    for (const e of visible) {
      const index = Math.round((parseISO(e.date).getTime() - from.getTime()) / 86400000)
      if (buckets[index]) buckets[index].value += e.amount
    }
    return buckets
  }, [visible, period, from, days])

  const byCategory = useMemo(() => {
    const map = new Map<string, number>()
    for (const e of visible) map.set(e.category, (map.get(e.category) ?? 0) + e.amount)
    return [...map.entries()].sort((a, b) => b[1] - a[1])
  }, [visible])

  function addExpense(expense: Expense) {
    setExpenses((prev) => [expense, ...prev])
    setReference(parseISO(expense.date))
  }

  function removeExpense(id: string) {
    setExpenses((prev) => prev.filter((e) => e.id !== id))
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(expenses, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gastos-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function importJSON(file: File) {
    try {
      const imported = parseExpenses(await file.text())
      setExpenses((prev) => {
        const ids = new Set(prev.map((e) => e.id))
        return [...prev, ...imported.filter((e) => !ids.has(e.id))]
      })
      setNotice(`Importados ${imported.length} registros`)
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'No se pudo importar el archivo')
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Mis gastos</h1>
          <p className="text-sm text-neutral-400">
            Todo se guarda en este navegador. Sin cuentas, sin servidores.
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <button
            onClick={exportJSON}
            className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 transition hover:border-neutral-500"
          >
            Exportar
          </button>
          <button
            onClick={() => fileInput.current?.click()}
            className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 transition hover:border-neutral-500"
          >
            Importar
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void importJSON(file)
              e.target.value = ''
            }}
          />
        </div>
      </header>

      {notice && (
        <p className="mb-6 rounded-lg bg-neutral-800 px-4 py-2 text-sm text-neutral-100">{notice}</p>
      )}

      <ExpenseForm onAdd={addExpense} />

      <section className="mt-8 rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg bg-neutral-800 p-1">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key)}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                  period === p.key
                    ? 'bg-neutral-950 text-neutral-50 shadow-sm'
                    : 'text-neutral-400 hover:text-neutral-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <button
              aria-label="Período anterior"
              onClick={() => setReference((r) => shiftPeriod(period, r, -1))}
              className="h-8 w-8 rounded-lg border border-neutral-800 transition hover:border-neutral-500"
            >
              ‹
            </button>
            <span className="min-w-[170px] text-center font-medium">
              {labelFor(period, reference)}
            </span>
            <button
              aria-label="Período siguiente"
              onClick={() => setReference((r) => shiftPeriod(period, r, 1))}
              className="h-8 w-8 rounded-lg border border-neutral-800 transition hover:border-neutral-500"
            >
              ›
            </button>
            <button
              onClick={() => setReference(new Date())}
              className="rounded-lg border border-neutral-800 px-3 py-1 transition hover:border-neutral-500"
            >
              Hoy
            </button>
          </div>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <Stat label="Total del período" value={money(total)} />
          <Stat label="Promedio por día" value={money(average)} />
          <Stat label="Registros" value={String(visible.length)} />
        </div>

        <SummaryChart data={chartData} colorByCategory={period === 'day'} currency={CURRENCY} />

        {byCategory.length > 0 && (
          <div className="mt-6 space-y-2">
            {byCategory.map(([category, value]) => (
              <div key={category} className="flex items-center gap-3 text-sm">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: CATEGORY_COLORS[category] ?? '#64748b' }}
                />
                <span className="w-28 shrink-0 text-neutral-400">{category}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-800">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${total ? (value / total) * 100 : 0}%`,
                      background: CATEGORY_COLORS[category] ?? '#64748b',
                    }}
                  />
                </div>
                <span className="w-24 shrink-0 text-right font-medium">{money(value)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-400">
          Movimientos
        </h2>
        {visible.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-neutral-800 py-12 text-center text-sm text-neutral-500">
            No hay gastos en este período.
          </p>
        ) : (
          <ul className="divide-y divide-neutral-800 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900">
            {visible.map((e) => (
              <li key={e.id} className="group flex items-center gap-4 px-5 py-3">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: CATEGORY_COLORS[e.category] ?? '#64748b' }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{e.note || e.category}</p>
                  <p className="text-xs text-neutral-400">
                    {e.category} · {formatDay(e.date)}
                  </p>
                </div>
                <span className="font-medium">{money(e.amount)}</span>
                <button
                  onClick={() => removeExpense(e.id)}
                  aria-label={`Eliminar ${e.note || e.category}`}
                  className="text-neutral-600 transition hover:text-red-400"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-neutral-800/50 px-4 py-3">
      <p className="text-xs text-neutral-400">{label}</p>
      <p className="mt-0.5 text-xl font-semibold tracking-tight">{value}</p>
    </div>
  )
}
