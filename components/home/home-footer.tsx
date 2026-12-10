import Link from 'next/link'

const links = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/lawyers', label: 'For lawyers' },
  { href: '/faq', label: 'Help' },
  { href: '/terms', label: 'Terms' },
]

/** Simple homepage footer: copyright on the left, a few links on the right. */
export function HomeFooter() {
  return (
    <footer className="mt-14 border-t border-hairline bg-[#F7F7F7]">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-3 px-4 py-6 text-[14px] text-graphite md:flex-row md:items-center md:justify-between md:px-6 lg:px-10">
        <p>© {new Date().getFullYear()} Propzuri</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-charcoal md:min-h-0">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
