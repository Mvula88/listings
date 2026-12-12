'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Trash2, Loader2, Building, Star, ExternalLink } from 'lucide-react'
import { deletePropertyImage, setMainPropertyImage } from '@/lib/actions/moderation'
import { toast } from 'sonner'

interface PropertyImage {
  id: string
  url: string
  alt_text: string | null
  order_index: number
}

interface ImageManagementProps {
  propertyId: string
  images: PropertyImage[]
}

/**
 * The seller's photos, in gallery order. The first is the main photo (shown on cards and first
 * on the listing). Staff can make another photo the main one, open it full size, or delete it.
 */
export function ImageManagement({ propertyId, images }: ImageManagementProps) {
  const router = useRouter()
  const [busyId, setBusyId] = useState<string | null>(null)
  const sortedImages = [...images].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))

  const handleDelete = async (imageId: string) => {
    setBusyId(imageId)
    const result = await deletePropertyImage(propertyId, imageId)
    if (result.success) {
      toast.success('Photo deleted')
      router.refresh()
    } else {
      toast.error(result.error || 'Failed to delete the photo')
    }
    setBusyId(null)
  }

  const handleMakeMain = async (imageId: string) => {
    setBusyId(imageId)
    const result = await setMainPropertyImage(propertyId, imageId)
    if (result.success) {
      toast.success('Main photo changed')
      router.refresh()
    } else {
      toast.error(result.error || 'Failed to change the main photo')
    }
    setBusyId(null)
  }

  if (images.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        <Building className="mx-auto mb-2 h-12 w-12 opacity-50" />
        <p>No photos uploaded</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
      {sortedImages.map((image, index) => {
        const isMain = index === 0
        const busy = busyId === image.id
        return (
          <div key={image.id} className={`overflow-hidden rounded-lg border ${isMain ? 'border-brand-600 ring-1 ring-brand-600' : ''}`}>
            <a href={image.url} target="_blank" rel="noreferrer" className="group relative block aspect-video bg-muted" title="Open full size">
              <Image src={image.url} alt={image.alt_text || `Photo ${index + 1}`} fill sizes="320px" className="object-cover" />
              <span className="absolute left-2 top-2 rounded bg-black/70 px-2 py-1 text-xs text-white">
                {isMain ? 'Main photo' : `#${index + 1}`}
              </span>
              <ExternalLink className="absolute right-2 top-2 h-5 w-5 rounded bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
            </a>
            <div className="flex items-center gap-2 p-2">
              {isMain ? (
                <span className="flex flex-1 items-center gap-1.5 px-1 text-[13px] font-medium text-brand-700">
                  <Star className="h-4 w-4 fill-current" aria-hidden /> Main photo
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleMakeMain(image.id)}
                  disabled={busy}
                  className="flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-md border px-2 text-[13px] font-medium hover:bg-muted disabled:opacity-60"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Star className="h-4 w-4" aria-hidden />}
                  Make main photo
                </button>
              )}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`Delete photo ${index + 1}`}
                    className="flex min-h-[36px] items-center justify-center rounded-md border border-red-200 px-2.5 text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this photo?</AlertDialogTitle>
                    <AlertDialogDescription>
                      It is removed from the listing for good. The seller can upload a new one.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(image.id)} className="bg-red-600 hover:bg-red-700">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        )
      })}
    </div>
  )
}
