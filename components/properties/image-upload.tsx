'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { Upload, X, Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import Image from 'next/image'
import { cn } from '@/lib/utils/cn'
import { compressImage } from '@/lib/client/compress-image'

interface ImageUploadProps {
  maxImages?: number
  /** Limit for each photo after it is made smaller (Vercel refuses requests over 4.5MB). */
  maxSizeMB?: number
  onImagesChange?: (images: File[]) => void
  existingImages?: string[]
}

// Largest original we try to open, and the types storage accepts
const RAW_LIMIT_MB = 60
const UPLOADABLE = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

interface ImagePreview {
  file: File
  preview: string
  uploading?: boolean
  error?: string
}

export function ImageUpload({
  maxImages = 15,
  maxSizeMB = 4,
  onImagesChange,
  existingImages = []
}: ImageUploadProps) {
  const [images, setImages] = useState<ImagePreview[]>([])
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [compressing, setCompressing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Notify parent when images change
  useEffect(() => {
    onImagesChange?.(images.map(img => img.file))
  }, [images, onImagesChange])

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files) return

    setError(null)
    const room = maxImages - images.length
    const chosen = Array.from(files)
    const fileArray = chosen.slice(0, Math.max(room, 0))
    const problems: string[] = []
    if (chosen.length > fileArray.length) {
      problems.push(`Only ${maxImages} photos fit on a listing, so ${chosen.length - fileArray.length} were left out.`)
    }

    // Phone photos are often 5-15MB. They are made smaller here first, so only the original is
    // capped generously (very large files can run a phone out of memory); the limit that counts is
    // on the smaller copy, which is what gets uploaded.
    const candidates: File[] = []
    for (const file of fileArray) {
      if (!file.type.startsWith('image/') && !/\.(jpe?g|png|webp|gif|heic|heif)$/i.test(file.name)) {
        problems.push(`${file.name} is not a photo.`)
      } else if (file.size > RAW_LIMIT_MB * 1024 * 1024) {
        problems.push(`${file.name} is too large to open (${(file.size / 1048576).toFixed(0)}MB).`)
      } else {
        candidates.push(file)
      }
    }

    setCompressing(true)
    try {
      const compressed = await Promise.all(candidates.map(file => compressImage(file)))
      const ready: File[] = []
      compressed.forEach((file, i) => {
        const name = candidates[i].name
        if (!UPLOADABLE.includes(file.type)) {
          // Usually an iPhone HEIC photo the browser could not convert
          problems.push(`${name} is in a format we can't read. On iPhone, set Camera > Formats to "Most Compatible", or send a screenshot of the photo.`)
        } else if (file.size > maxSizeMB * 1024 * 1024) {
          problems.push(`${name} is still too large after making it smaller.`)
        } else {
          ready.push(file)
        }
      })

      setImages(prev => [...prev, ...ready.map(file => ({ file, preview: URL.createObjectURL(file) }))])
    } catch {
      problems.push('Some photos could not be processed. Try adding them again.')
    } finally {
      setCompressing(false)
      if (problems.length) setError(problems.join(' '))
    }
  }, [images.length, maxImages, maxSizeMB])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    handleFiles(e.dataTransfer.files)
  }, [handleFiles])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files)
  }, [handleFiles])

  const removeImage = useCallback((index: number) => {
    setImages(prev => {
      // Revoke object URL to free memory
      URL.revokeObjectURL(prev[index].preview)
      return prev.filter((_, i) => i !== index)
    })
    setError(null)
  }, [])

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        className={cn(
          'rounded-[14px] border-2 border-dashed p-6 text-center cursor-pointer transition-colors md:p-8',
          dragActive ? 'border-brand-600 bg-mint' : 'border-[#d6d6d6] hover:border-brand-600 hover:bg-[#fafafa]',
          images.length >= maxImages && 'opacity-50 cursor-not-allowed'
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={images.length < maxImages ? handleClick : undefined}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleChange}
          className="hidden"
          disabled={images.length >= maxImages}
        />

        <div className="flex flex-col items-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-mint">
            {compressing ? (
              <Loader2 className="h-6 w-6 text-brand-600 animate-spin" />
            ) : (
              <Upload className="h-6 w-6 text-brand-600" strokeWidth={1.75} />
            )}
          </div>
          <div>
            <p className="text-[16px] font-semibold text-charcoal">
              {compressing
                ? 'Preparing photos...'
                : images.length >= maxImages
                ? `Maximum ${maxImages} images reached`
                : 'Add photos: drop them here or tap to choose'
              }
            </p>
            <p className="mt-1 text-[13px] text-graphite">
              Photos straight from your phone are fine · {images.length}/{maxImages} photos
              <br />
              We make them smaller automatically so they upload fast.
            </p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Image Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((image, index) => (
            <div
              key={index}
              className="relative group aspect-square overflow-hidden rounded-[12px] border border-hairline"
            >
              <Image
                src={image.preview}
                alt={`Upload ${index + 1}`}
                fill
                className="object-cover"
              />

              {/* Order Badge */}
              <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                #{index + 1}
              </div>

              {/* Remove Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  removeImage(index)
                }}
                aria-label={`Remove photo ${index + 1}`}
                className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-red-600">
                  <X className="h-4 w-4" aria-hidden />
                </span>
              </button>

              {/* Primary Image Indicator */}
              {index === 0 && (
                <div className="absolute bottom-2 left-2 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-charcoal shadow-sm">
                  Main photo
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Helper Text */}
      {images.length > 0 && (
        <p className="text-[13px] text-graphite">
          The first photo is the main photo buyers see. To change it, remove photos and add them again in the order you want.
        </p>
      )}
    </div>
  )
}
