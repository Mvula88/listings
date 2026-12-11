'use client'

import { useState, useTransition } from 'react'
import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toggleFavorite } from '@/lib/actions/favorites'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import { toast } from 'sonner'

interface FavoriteButtonProps {
  propertyId: string
  initialFavorited?: boolean
  /** overlay: heart on a listing photo, with a 44px tap target */
  variant?: 'default' | 'icon' | 'overlay' | 'text'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  className?: string
  /** What is being saved, for screen readers, e.g. the listing title */
  label?: string
}

export function FavoriteButton({
  propertyId,
  initialFavorited = false,
  variant = 'default',
  size = 'default',
  className,
  label
}: FavoriteButtonProps) {
  const [isFavorited, setIsFavorited] = useState(initialFavorited)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    startTransition(async () => {
      const result = await toggleFavorite(propertyId)

      if (result.success) {
        setIsFavorited(result.favorited!)
        toast.success(result.favorited ? 'Saved' : 'Removed from saved')
      } else if (result.error === 'Not authenticated') {
        router.push('/login')
      } else {
        toast.error(result.error || 'Failed to update favorite')
        console.error('Favorite error:', result.error)
      }
    })
  }

  if (variant === 'overlay') {
    return (
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        aria-pressed={isFavorited}
        aria-label={isFavorited ? `Remove ${label ?? 'listing'} from saved` : `Save ${label ?? 'listing'}`}
        className={cn('flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-60', className)}
      >
        <Heart
          className={cn(
            'h-6 w-6 stroke-white drop-shadow-sm',
            isFavorited ? 'fill-red-500' : 'fill-black/45'
          )}
          strokeWidth={2}
          aria-hidden
        />
      </button>
    )
  }

  if (variant === 'text') {
    return (
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        aria-pressed={isFavorited}
        className={cn(
          'flex min-h-[40px] items-center gap-2 rounded-[8px] px-2.5 text-[14px] font-semibold text-charcoal underline-offset-4 hover:bg-[#f4f4f4] hover:underline disabled:opacity-60',
          className
        )}
      >
        <Heart className={cn('h-4 w-4', isFavorited && 'fill-red-500 text-red-500')} aria-hidden />
        {isFavorited ? 'Saved' : 'Save'}
      </button>
    )
  }

  if (variant === 'icon') {
    return (
      <Button
        size="icon"
        variant="secondary"
        className={cn(
          "h-8 w-8 rounded-full transition-all",
          isFavorited ? "bg-red-100 hover:bg-red-200" : "bg-white/80 hover:bg-white",
          className
        )}
        onClick={handleToggle}
        disabled={isPending}
      >
        <Heart
          className={cn(
            "h-4 w-4 transition-all",
            isFavorited ? "fill-red-500 text-red-500" : "text-gray-700"
          )}
        />
      </Button>
    )
  }

  return (
    <Button
      variant={isFavorited ? "default" : "outline"}
      size={size}
      className={className}
      onClick={handleToggle}
      disabled={isPending}
    >
      <Heart
        className={cn(
          "h-4 w-4 mr-2",
          isFavorited && "fill-current"
        )}
      />
      {isFavorited ? 'Saved' : 'Save'}
    </Button>
  )
}
