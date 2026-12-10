'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ImageOff } from 'lucide-react'

/**
 * A listing card's photo. Shows the grey "no photo" tile when there is no photo
 * or it fails to load (slow connection, deleted file), never a broken image.
 */
export function CardPhoto({ src, alt }: { src: string | null; alt: string }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center text-graphite">
        <ImageOff className="h-7 w-7" strokeWidth={1.5} aria-hidden />
        <span className="sr-only">No photo yet</span>
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(min-width: 1200px) 16vw, (min-width: 900px) 22vw, (min-width: 768px) 30vw, 160px"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  )
}
