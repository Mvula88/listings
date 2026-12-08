import Link from "next/link"

type FooterLink = { label: string; href: string }

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Buy",
    links: [
      { label: "Browse properties", href: "/browse" },
      { label: "Houses", href: "/browse?type=house" },
      { label: "Apartments", href: "/browse?type=apartment" },
      { label: "Townhouses", href: "/browse?type=townhouse" },
      { label: "Land and plots", href: "/browse?type=land" },
      { label: "Farms", href: "/browse?type=farm" },
      { label: "Commercial", href: "/browse?type=commercial" },
    ],
  },
  {
    title: "Sell",
    links: [
      { label: "List your property", href: "/register?type=seller" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Lawyers",
    links: [
      { label: "Find a lawyer", href: "/lawyers" },
      { label: "Join as a lawyer", href: "/lawyers/onboarding" },
    ],
  },
  {
    title: "PropLinka",
    links: [
      { label: "About us", href: "/about" },
      { label: "Questions", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Blog", href: "/blog" },
    ],
  },
]

// Extra vertical padding on phones gives each link a comfortable tap area
const linkClass = "inline-block py-1.5 md:py-0 text-sm text-stone-600 hover:text-ink transition-colors"

/** Site footer, laid out like NamBuyer's: logo and one line, then columns of links. */
export function PageFooter() {
  return (
    <footer className="bg-white border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-x-6 sm:gap-x-8 gap-y-8 md:gap-y-10">
          <div className="col-span-2 md:col-span-4">
            <Link href="/" aria-label="PropLinka home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/proplinka-logo.svg" alt="PropLinka" className="h-9 w-auto" />
            </Link>
            <p className="mt-4 text-sm text-stone-600 leading-relaxed max-w-xs">
              Buy and sell property directly, without estate agents. Verified lawyers handle the transfer.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title} className="min-w-0 md:col-span-2">
              <h3 className="text-sm font-semibold text-ink mb-3 md:mb-4">{col.title}</h3>
              <ul className="space-y-0 md:space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 sm:mt-12 pt-6 border-t border-stone-200 flex flex-col md:flex-row gap-3 md:items-center md:justify-between text-xs text-stone-500">
          <p>© {new Date().getFullYear()} PropLinka</p>
          <p className="md:text-center">
            PropLinka connects buyers and sellers and does not own or guarantee the properties listed.
          </p>
          <div className="flex gap-5">
            <Link href="/terms" className="hover:text-ink">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-ink">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
