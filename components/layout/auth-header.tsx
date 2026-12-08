'use client'

import Link from "next/link"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { UserMenu } from "@/components/dashboard/user-menu"

interface AuthHeaderProps {
  user: any
  profile: any
}

const links = [
  { href: "/browse", label: "Browse properties" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
]

/** Site header for public pages. Same layout as NamBuyer's navbar. */
export function AuthHeader({ user, profile }: AuthHeaderProps) {
  const [open, setOpen] = useState(false)

  // Stop the page behind the open phone menu from scrolling, and close the
  // menu if the window grows to desktop width
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const desktop = window.matchMedia("(min-width: 768px)")
    const onChange = () => desktop.matches && setOpen(false)
    desktop.addEventListener("change", onChange)
    return () => {
      document.body.style.overflow = previous
      desktop.removeEventListener("change", onChange)
    }
  }, [open])

  const outlineButton =
    "px-5 py-2.5 rounded-xl border border-stone-300 text-sm font-semibold text-ink hover:bg-stone-50 transition-colors"
  const greenButton =
    "px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
  const mobileLink =
    "block text-stone-700 hover:text-ink py-3 px-3 rounded-lg text-[15px] font-medium hover:bg-stone-100 transition-colors"

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-stone-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-[72px]">
          <Link href="/" className="flex items-center shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/proplinka-logo.svg" alt="PropLinka" className="h-9 md:h-11 w-auto" />
          </Link>

          <div className="hidden md:flex items-center gap-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="px-2 py-2 text-sm font-medium text-stone-600 hover:text-ink transition-colors"
              >
                {l.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href="/dashboard" className={outlineButton}>
                  My dashboard
                </Link>
                <UserMenu user={user} profile={profile} />
              </>
            ) : (
              <Link href="/login" className={outlineButton}>
                Log in
              </Link>
            )}
            <Link href={user ? "/properties/new" : "/register?type=seller"} className={greenButton}>
              List your property
            </Link>
          </div>

          <div className="md:hidden flex items-center gap-1">
            {user && <UserMenu user={user} profile={profile} />}
            <button
              onClick={() => setOpen(!open)}
              className="-mr-1.5 w-11 h-11 flex items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100"
              aria-label="Menu"
              aria-expanded={open}
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div
          aria-hidden
          className="md:hidden fixed inset-x-0 top-16 bottom-0 bg-ink/40"
          onClick={() => setOpen(false)}
        />
      )}
      {open && (
        <div className="md:hidden relative bg-white border-t border-stone-200 shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain">
          <div
            className="px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-0.5"
            onClick={() => setOpen(false)}
          >
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={mobileLink}>
                {l.label}
              </Link>
            ))}
            {user ? (
              <Link href="/dashboard" className={mobileLink}>
                My dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className={mobileLink}>
                  Log in
                </Link>
                <Link href="/register" className={mobileLink}>
                  Sign up
                </Link>
              </>
            )}
            <Link
              href={user ? "/properties/new" : "/register?type=seller"}
              className="block bg-brand-600 text-white px-5 py-3.5 rounded-xl text-[15px] font-semibold text-center mt-3"
            >
              List your property
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
