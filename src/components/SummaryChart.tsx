import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { CATEGORY_COLORS } from '../types'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

type Props = {
  data: { label: string; value: number }[]
  colorByCategory?: boolean
  currency: string
}

export function SummaryChart({ data, colorByCategory, currency }: Props) {
  if (data.every((d) => d.value === 0)) {
    return (
      <p className="py-10 text-center text-sm text-neutral-500">
        Sin datos para este período todavía.
      </p>
    )
  }

  return (
    <div className="h-64">
      <Bar
        data={{
          labels: data.map((d) => d.label),
          datasets: [
            {
              label: 'Gasto',
              data: data.map((d) => d.value),
              backgroundColor: data.map((d) =>
                colorByCategory ? (CATEGORY_COLORS[d.label] ?? '#64748b') : '#e5e5e5',
              ),
              borderRadius: 6,
              maxBarThickness: 48,
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => `${currency}${Number(ctx.parsed.y).toFixed(2)}`,
              },
            },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#a3a3a3' } },
            y: {
              beginAtZero: true,
              grid: { color: '#262626' },
              ticks: { color: '#a3a3a3', callback: (v) => `${currency}${v}` },
            },
          },
        }}
      />
    </div>
  )
}
