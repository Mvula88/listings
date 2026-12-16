// A compact row of numbers for dashboard pages: one hairline-bordered strip split into cells,
// a small grey label and the number. No icons or tall cards, so the numbers read like part of
// the page rather than a template.

type Stat = { label: string; value: string | number; note?: string }

// Whole class names so Tailwind keeps them
const COLUMNS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
}

export function StatStrip({ stats, label }: { stats: Stat[]; label: string }) {
  if (stats.length === 0) return null
  const columns = COLUMNS[Math.min(stats.length, 6)]
  // On phones (2 columns) an odd last number spans the row, so no empty cell shows
  const oddOnPhone = stats.length > 3 && stats.length % 2 === 1
  return (
    <section aria-label={label}>
      <dl className={`grid gap-px overflow-hidden rounded-[12px] border border-hairline bg-hairline ${columns}`}>
        {stats.map(({ label: name, value, note }, i) => (
          <div
            key={name}
            className={`min-w-0 bg-white px-4 py-3 ${oddOnPhone && i === stats.length - 1 ? 'col-span-2 sm:col-span-1' : ''}`}
          >
            <dt className="truncate text-[13px] text-graphite">{name}</dt>
            <dd className="mt-0.5 text-[22px] font-semibold leading-tight text-charcoal tabular-nums">{value}</dd>
            {note && <dd className="mt-0.5 hidden truncate text-[12px] text-graphite sm:block">{note}</dd>}
          </div>
        ))}
      </dl>
    </section>
  )
}
