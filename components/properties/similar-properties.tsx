import Link from 'next/link'
import { PropertyCard } from './property-card'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'
import type { Property } from '@/lib/types'

interface SimilarPropertiesProps {
  properties: Property[]
  freeLaunch?: boolean
}

export function SimilarProperties({ properties, freeLaunch = false }: SimilarPropertiesProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Similar Properties</h2>
        <Link href="/browse">
          <Button variant="outline">
            View All
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {properties.map((property) => (
          <PropertyCard key={property.id} property={property} freeLaunch={freeLaunch} />
        ))}
      </div>
    </div>
  )
}