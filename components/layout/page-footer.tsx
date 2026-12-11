import Link from "next/link"
import { Roofline } from "@/components/site/brand"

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
      { label: "List your property", href: "/sell" },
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
    title: "Propzuri",
    links: [
      { label: "About us", href: "/about" },
      { label: "Questions", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Blog", href: "/blog" },
    ],
  },
]

// Extra vertical padding on phones gives each link a comfortable tap area
const linkClass = "inline-block py-1.5 md:py-0 text-[14px] text-graphite hover:text-navy transition-colors"

/** Site footer for public pages: the roofline, logo and one line, then columns of links. */
export function PageFooter() {
  return (
    <footer className="bg-white">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6 lg:px-10">
        <Roofline />
      </div>
      <div className="mx-auto max-w-[1200px] px-4 md:px-6 lg:px-10 pt-10 sm:pt-12 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-x-6 sm:gap-x-8 gap-y-8 md:gap-y-10">
          <div className="col-span-2 md:col-span-4">
            <Link href="/" aria-label="Propzuri home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/propzuri-logo.svg" alt="Propzuri" className="h-9 w-auto" />
            </Link>
            <p className="mt-4 text-[14px] text-graphite leading-relaxed max-w-xs">
              Buy and sell property directly, without estate agents. Free to list.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title} className="min-w-0 md:col-span-2">
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-brand-700 mb-3 md:mb-4">{col.title}</h3>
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

        <div className="mt-10 sm:mt-12 pt-6 border-t border-hairline flex flex-col md:flex-row gap-3 md:items-center md:justify-between text-[13px] text-graphite">
          <p>© {new Date().getFullYear()} Propzuri</p>
          <p className="md:text-center">
            Propzuri connects buyers and sellers and does not own or guarantee the properties listed.
          </p>
          <div className="flex gap-5">
            <Link href="/terms" className="hover:text-navy">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-navy">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
