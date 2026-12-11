'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Grid2x2, ImageOff, X } from 'lucide-react'

interface Photo {
  id: string
  url: string
  alt_text?: string | null
  order_index?: number | null
}

/**
 * Listing photos.
 * Phones: full-width swipe strip with a "1 / 8" counter.
 * Desktop: one large photo with up to four beside it, and "Show all photos".
 * Tapping a photo opens a full-screen viewer (arrow keys and swipe work there too).
 */
export function ListingGallery({
  photos,
  title,
}: {
  photos: Photo[]
  title: string
}) {
  const sorted = [...(photos || [])].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const [stripIndex, setStripIndex] = useState(0)
  const stripRef = useRef<HTMLDivElement>(null)

  const show = (i: number) => {
    setIndex(i)
    setOpen(true)
  }

  if (sorted.length === 0) {
    return (
      <div className="relative">
        <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-photo-empty text-graphite md:aspect-[16/7] md:rounded-[16px]">
          <ImageOff className="h-8 w-8" aria-hidden />
          <p className="text-[14px]">No photos yet</p>
        </div>
      </div>
    )
  }

  const alt = (p: Photo, i: number) => p.alt_text || `${title}, photo ${i + 1}`
  const side = sorted.slice(1, 5)

  return (
    <>
      {/* Phones */}
      <div className="relative md:hidden">
        <div
          ref={stripRef}
          className="flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onScroll={(e) => {
            const el = e.currentTarget
            setStripIndex(Math.round(el.scrollLeft / el.clientWidth))
          }}
        >
          {sorted.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => show(i)}
              className="relative h-full w-full shrink-0 snap-center bg-photo-empty"
              aria-label={`Open photo ${i + 1} of ${sorted.length}`}
            >
              <Image src={p.url} alt={alt(p, i)} fill sizes="100vw" className="object-cover" priority={i === 0} />
            </button>
          ))}
        </div>
        {sorted.length > 1 && (
          <span className="pointer-events-none absolute bottom-3 right-3 rounded-[6px] bg-black/65 px-2.5 py-1 text-[12px] font-medium tabular-nums text-white">
            {stripIndex + 1} / {sorted.length}
          </span>
        )}
      </div>

      {/* Desktop */}
      <div className="relative hidden md:block">
        {sorted.length === 1 ? (
          <button type="button" onClick={() => show(0)} className="relative block h-[460px] w-full overflow-hidden rounded-[16px] bg-photo-empty">
            <Image src={sorted[0].url} alt={alt(sorted[0], 0)} fill sizes="1120px" className="object-cover transition hover:brightness-95" priority />
          </button>
        ) : (
          <div
            className={`grid h-[460px] gap-2 overflow-hidden rounded-[16px] ${
              side.length >= 4 ? 'grid-cols-4 grid-rows-2' : side.length >= 2 ? 'grid-cols-3 grid-rows-2' : 'grid-cols-2'
            }`}
          >
            <button
              type="button"
              onClick={() => show(0)}
              className={`relative bg-photo-empty ${side.length >= 2 ? 'col-span-2 row-span-2' : ''}`}
            >
              <Image src={sorted[0].url} alt={alt(sorted[0], 0)} fill sizes="560px" className="object-cover transition hover:brightness-95" priority />
            </button>
            {side.map((p, i) => (
              <button key={p.id} type="button" onClick={() => show(i + 1)} className="relative bg-photo-empty">
                <Image src={p.url} alt={alt(p, i + 1)} fill sizes="280px" className="object-cover transition hover:brightness-95" />
              </button>
            ))}
          </div>
        )}
        {sorted.length > 1 && (
          <button
            type="button"
            onClick={() => show(0)}
            className="absolute bottom-4 right-4 flex items-center gap-2 rounded-[8px] border border-charcoal bg-white px-3.5 py-2 text-[14px] font-semibold text-charcoal hover:bg-[#f7f7f7]"
          >
            <Grid2x2 className="h-4 w-4" aria-hidden />
            Show all {sorted.length} photos
          </button>
        )}
      </div>

      {open && <Viewer photos={sorted} title={title} start={index} onClose={() => setOpen(false)} />}
    </>
  )
}

function Viewer({
  photos,
  title,
  start,
  onClose,
}: {
  photos: Photo[]
  title: string
  start: number
  onClose: () => void
}) {
  const [i, setI] = useState(start)
  const touchX = useRef<number | null>(null)
  const prev = useCallback(() => setI((v) => (v === 0 ? photos.length - 1 : v - 1)), [photos.length])
  const next = useCallback(() => setI((v) => (v === photos.length - 1 ? 0 : v + 1)), [photos.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [onClose, prev, next])

  const p = photos[i]
  return (
    <div role="dialog" aria-modal="true" aria-label={`${title} photos`} className="fixed inset-0 z-[60] flex flex-col bg-black">
      <div className="flex h-14 shrink-0 items-center justify-between px-3 text-white md:px-6">
        <button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10" aria-label="Close photos">
          <X className="h-6 w-6" aria-hidden />
        </button>
        <span className="text-[14px] tabular-nums">
          {i + 1} / {photos.length}
        </span>
        <span className="w-11" />
      </div>
      <div
        className="relative flex-1"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current == null) return
          const dx = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(dx) > 40) (dx > 0 ? prev : next)()
          touchX.current = null
        }}
      >
        <Image src={p.url} alt={p.alt_text || `${title}, photo ${i + 1}`} fill sizes="100vw" className="object-contain" />
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-charcoal shadow md:flex"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-charcoal shadow md:flex"
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </>
        )}
      </div>
      <div className="h-[calc(16px+env(safe-area-inset-bottom))] shrink-0" />
    </div>
  )
}
