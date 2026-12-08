'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Bed,
  Bath,
  Square,
  MapPin,
  TrendingDown,
  Home,
  Camera
} from 'lucide-react'
import { formatPrice } from '@/lib/utils/format'
import { calculateSavings, formatSavingsDisplay } from '@/lib/utils/savings-calculator'
import { FavoriteButton } from '@/components/properties/favorite-button'
import { cn } from '@/lib/utils/cn'
import type { Property } from '@/lib/types'

interface PropertyCardProps {
  property: Property
  initialFavorited?: boolean
  variant?: 'default' | 'compact' | 'horizontal'
  showSavings?: boolean
  /** Free launch period: no platform fee is charged */
  freeLaunch?: boolean
}

export function PropertyCard({
  property,
  initialFavorited = false,
  variant = 'default',
  showSavings = true,
  freeLaunch = false
}: PropertyCardProps) {
  const [imageError, setImageError] = useState(false)
  const mainImage = property.property_images?.[0]?.url
  const imageCount = property.property_images?.length || 0
  const currency = property.country?.currency || 'ZAR'
  const countryCode = property.country?.code || 'ZA'

  // Calculate savings
  const savings = calculateSavings(property.price, countryCode, currency, freeLaunch)
  const formatted = formatSavingsDisplay(savings)

  if (variant === 'horizontal') {
    return (
      <Card
        className="overflow-hidden border-stone-200 shadow-none hover:shadow-sm transition-all group"
      >
        <div className="flex flex-col sm:flex-row">
          {/* Image Section */}
          <Link href={`/properties/${property.id}`} className="relative w-full sm:w-72 h-48 sm:h-auto flex-shrink-0">
            <div className="relative h-full min-h-[200px]">
              {mainImage && !imageError ? (
                <Image
                  src={mainImage}
                  alt={property.title}
                  fill
                  className="object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="flex items-center justify-center h-full bg-stone-100">
                  <Home className="h-16 w-16 text-muted-foreground/30" />
                </div>
              )}
            </div>
          </Link>

          {/* Content Section */}
          <div className="flex-1 p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-2">
                  {property.featured && (
                    <Badge className="bg-brand-600 hover:bg-brand-600 text-white">
                      Featured
                    </Badge>
                  )}
                  <Badge variant="secondary" className="capitalize">
                    {property.property_type}
                  </Badge>
                </div>

                <Link href={`/properties/${property.id}`}>
                  <h3 className="font-semibold text-lg mb-1 line-clamp-1 hover:text-primary transition-colors">
                    {property.title}
                  </h3>
                </Link>

                <div className="flex items-center gap-1.5 text-muted-foreground mb-3">
                  <MapPin className="h-4 w-4 flex-shrink-0" />
                  <span className="text-sm truncate">
                    {property.city}, {property.province}
                  </span>
                </div>

                {/* Features */}
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {property.bedrooms && (
                    <div className="flex items-center gap-1">
                      <Bed className="h-4 w-4" />
                      <span>{property.bedrooms} beds</span>
                    </div>
                  )}
                  {property.bathrooms && (
                    <div className="flex items-center gap-1">
                      <Bath className="h-4 w-4" />
                      <span>{property.bathrooms} baths</span>
                    </div>
                  )}
                  {property.square_meters && (
                    <div className="flex items-center gap-1">
                      <Square className="h-4 w-4" />
                      <span>{property.square_meters}m²</span>
                    </div>
                  )}
                </div>
              </div>

              <FavoriteButton
                propertyId={property.id}
                initialFavorited={initialFavorited}
                variant="icon"
              />
            </div>

            <div className="flex items-end justify-between mt-4 pt-4 border-t">
              <div>
                <p className="font-display text-2xl font-bold text-stone-900">
                  {formatPrice(property.price, currency)}
                </p>
                <p className="text-xs text-green-600 font-medium flex items-center gap-1">
                  <TrendingDown className="h-3 w-3" />
                  Save {formatted.totalSavings}
                </p>
              </div>
              <Link href={`/properties/${property.id}`}>
                <Button>View Property</Button>
              </Link>
            </div>
          </div>
        </div>
      </Card>
    )
  }

  // Default card variant: flat white card, same style as NamBuyer's car cards
  const typeLabel = property.property_type
    ? property.property_type.charAt(0).toUpperCase() + property.property_type.slice(1)
    : null
  const facts = [
    property.bedrooms ? `${property.bedrooms} bed` : null,
    property.bathrooms ? `${property.bathrooms} bath` : null,
    property.square_meters ? `${property.square_meters} m²` : null,
  ].filter(Boolean)

  return (
    <div
      className={cn(
        'group relative bg-white rounded-xl border overflow-hidden hover:shadow-sm transition-all',
        property.featured ? 'border-brand-500 ring-1 ring-brand-500' : 'border-stone-200 hover:border-stone-300'
      )}
    >
      <Link href={`/properties/${property.id}`} className="block">
        <div className="relative aspect-[4/3] bg-stone-100">
          {mainImage && !imageError ? (
            <Image
              src={mainImage}
              alt={property.title}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone-400 text-sm">
              <Home className="h-10 w-10 text-stone-300" />
            </div>
          )}

          <div className="absolute top-3 left-3 right-12 flex flex-wrap gap-1.5">
            {property.featured && (
              <span className="bg-brand-600 text-white text-[11px] font-semibold px-2 py-0.5 rounded">Featured</span>
            )}
            {property.premium && (
              <span className="bg-ink text-fresh-300 text-[11px] font-semibold px-2 py-0.5 rounded">Premium</span>
            )}
            {typeLabel && (
              <span className="bg-white/95 text-stone-800 text-[11px] font-medium px-2 py-0.5 rounded">{typeLabel}</span>
            )}
          </div>

          {imageCount > 1 && (
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 text-[11px] font-medium text-white">
              <Camera className="h-3 w-3" />
              {imageCount}
            </span>
          )}
        </div>

        <div className="p-4">
          <h3 className="font-semibold text-stone-900 truncate">{property.title}</h3>
          <p className="text-xs text-stone-500 mt-0.5 truncate">
            {[property.city, property.province].filter(Boolean).join(', ')}
          </p>
          <div className="mt-3 flex items-end justify-between gap-2">
            <p className="font-display text-lg font-bold text-stone-900 tabular-nums">
              {formatPrice(property.price, currency)}
            </p>
            {facts.length > 0 && <p className="text-xs text-stone-500 text-right">{facts.join(' · ')}</p>}
          </div>
          {showSavings && (
            <p className="mt-2 text-xs font-medium text-brand-700">
              No agent commission: you save about {formatted.traditionalAgentFee}
            </p>
          )}
        </div>
      </Link>

      <div className="absolute top-2 right-2">
        <FavoriteButton propertyId={property.id} initialFavorited={initialFavorited} variant="icon" />
      </div>
    </div>
  )
}
