import { useEffect, useState } from 'react'
import type { Expense } from './types'

const KEY = 'gastos:v1'

function isExpense(value: unknown): value is Expense {
  if (typeof value !== 'object' || value === null) return false
  const e = value as Record<string, unknown>
  return (
    typeof e.id === 'string' &&
    typeof e.amount === 'number' &&
    typeof e.category === 'string' &&
    typeof e.note === 'string' &&
    typeof e.date === 'string'
  )
}

export function parseExpenses(raw: string): Expense[] {
  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed)) throw new Error('El archivo no contiene una lista de gastos')
  const items = parsed.filter(isExpense)
  if (items.length !== parsed.length) throw new Error('Algunos registros tienen un formato inválido')
  return items
}

function load(): Expense[] {
  const raw = localStorage.getItem(KEY)
  if (!raw) return []
  try {
    return parseExpenses(raw)
  } catch {
    return []
  }
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(expenses))
  }, [expenses])

  return { expenses, setExpenses }
}
