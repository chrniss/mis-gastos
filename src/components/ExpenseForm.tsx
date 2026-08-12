import { useState } from 'react'
import { CATEGORIES, type Expense } from '../types'
import { todayISO } from '../dates'

type Props = {
  onAdd: (expense: Expense) => void
}

export function ExpenseForm({ onAdd }: Props) {
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<string>(CATEGORIES[0])
  const [note, setNote] = useState('')
  const [date, setDate] = useState(todayISO())
  const [error, setError] = useState('')

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = Number(amount.replace(',', '.'))
    if (!Number.isFinite(value) || value <= 0) {
      setError('Ingresa un monto mayor que 0')
      return
    }
    onAdd({
      id: crypto.randomUUID(),
      amount: Math.round(value * 100) / 100,
      category,
      note: note.trim(),
      date,
    })
    setAmount('')
    setNote('')
    setError('')
  }

  const field =
    'w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 outline-none transition placeholder:text-neutral-600 focus:border-neutral-400'

  return (
    <form onSubmit={submit} className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutral-400">
        Nuevo gasto
      </h2>
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_2fr_auto]">
        <label className="block">
          <span className="mb-1 block text-xs text-neutral-500">Monto</span>
          <input
            className={field}
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-label="Monto"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-neutral-500">Categoría</span>
          <select
            className={field}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Categoría"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-neutral-500">Fecha</span>
          <input
            type="date"
            className={field}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Fecha"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-neutral-500">Nota (opcional)</span>
          <input
            className={field}
            placeholder="Café con el equipo"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-label="Nota"
          />
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-neutral-100 px-5 py-2 text-sm font-medium text-neutral-900 transition hover:bg-white sm:w-auto"
          >
            Agregar
          </button>
        </div>
      </div>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
    </form>
  )
}
