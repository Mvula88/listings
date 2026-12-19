'use client'

import { publicErrorMessage } from '@/lib/errors/public-error'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { trackPixel } from '@/lib/meta-pixel'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Home, MapPin, Banknote, Image as ImageIcon, Loader2, ShieldCheck } from 'lucide-react'
import { ImageUpload } from '@/components/properties/image-upload'
import { useImageUpload } from '@/lib/hooks/use-image-upload'
import { toast } from 'sonner'
import { OwnershipFields, emptyOwnership, ownershipProblem } from '@/components/ownership/ownership-fields'
import { sendOwnershipProof } from '@/lib/ownership/send'
import { ContactBlockedNotice } from '@/components/safety/contact-blocked-notice'
import { contactDetailsError } from '@/lib/safety/contact-details'

interface PropertyFormProps {
  countries: any[]
  /** The seller's name, to start the "name on the document" field */
  sellerName?: string
}

export function PropertyForm({ countries, sellerName = '' }: PropertyFormProps) {
  const router = useRouter()
  const [images, setImages] = useState<File[]>([])
  const [ownership, setOwnership] = useState(() => emptyOwnership(sellerName))
  const [sendingDocs, setSendingDocs] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  // A refused phone number or email: shown by the text box, not as a pop-up
  const [blocked, setBlocked] = useState<string | null>(null)
  const { upload, uploading, progress } = useImageUpload()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // Proof of ownership is required; check it before anything is saved
    const missing = ownershipProblem(ownership)
    if (missing) {
      toast.error(missing)
      document.getElementById('proof-of-ownership')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }

    setSubmitting(true)

    try {
      const formData = new FormData(e.currentTarget)

      // Create property first
      const response = await fetch('/api/properties/create', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create property')
      }

      // Get the created property from response
      const result = await response.json()
      const propertyId = result.data?.id
      trackPixel('Lead', { content_category: 'listing' })

      // Upload images if any
      if (images.length > 0 && propertyId) {
        toast.info('Uploading photos...')
        await upload(propertyId, images)
      }

      // Then the proof of ownership
      if (propertyId) {
        setSendingDocs(true)
        const sent = await sendOwnershipProof(propertyId, ownership)
        setSendingDocs(false)
        if (!sent.ok) {
          toast.error(`Your listing is saved, but the documents did not upload: ${sent.error}`, { duration: 8000 })
          router.push(`/properties/${propertyId}/ownership`)
          return
        }
      }

      toast.success('Listing sent for review. We check your documents and the listing before it goes live.', {
        duration: 6000,
      })

      // Redirect to dashboard/properties management page
      router.push('/properties')
      router.refresh()
    } catch (error: any) {
      console.error('Error creating property:', error)
      const refused = contactDetailsError(error?.message)
      if (refused) {
        setBlocked(refused)
        document.getElementById('description')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      } else {
        toast.error(publicErrorMessage(error, 'Failed to create property'))
      }
      setSubmitting(false)
    }
  }

  const isLoading = submitting || uploading || sendingDocs

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div>
        <Card className="rounded-[14px] border-hairline shadow-none max-sm:rounded-none max-sm:border-x-0 max-sm:border-b-0 max-sm:bg-transparent">
          <CardHeader className="max-sm:px-0 max-sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-[17px] font-semibold text-charcoal">
              <Home className="h-5 w-5 text-primary" />
              Basic Information
            </CardTitle>
            <CardDescription className="text-[14px] text-graphite">Tell us about your property</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 max-sm:px-0">
            <div>
              <Label htmlFor="title">Property Title *</Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g., Modern 3-Bedroom House in Windhoek"
                required
                className="mt-1"
                disabled={isLoading}
              />
            </div>

            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe your property, its features, and what makes it special..."
                rows={5}
                required
                className="mt-1"
                disabled={isLoading}
                onChange={() => setBlocked(null)}
              />
              <ContactBlockedNotice message={blocked} className="mt-2" />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="property_type">Property Type *</Label>
                <Select name="property_type" required disabled={isLoading}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="house">House</SelectItem>
                    <SelectItem value="apartment">Apartment</SelectItem>
                    <SelectItem value="townhouse">Townhouse</SelectItem>
                    <SelectItem value="land">Land</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="farm">Farm</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="price">Asking Price *</Label>
                <div className="relative mt-1">
                  <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    placeholder="2500000"
                    required
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Location */}
      <div>
        <Card className="rounded-[14px] border-hairline shadow-none max-sm:rounded-none max-sm:border-x-0 max-sm:border-b-0 max-sm:bg-transparent">
          <CardHeader className="max-sm:px-0 max-sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-[17px] font-semibold text-charcoal">
              <MapPin className="h-5 w-5 text-primary" />
              Location
            </CardTitle>
            <CardDescription className="text-[14px] text-graphite">Where is your property located?</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 max-sm:px-0">
            <div>
              <Label htmlFor="country_id">Country *</Label>
              <Select name="country_id" required disabled={isLoading}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {countries?.map((country: any) => (
                    <SelectItem key={country.id} value={String(country.id)}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  name="city"
                  placeholder="e.g., Windhoek"
                  required
                  className="mt-1"
                  disabled={isLoading}
                />
              </div>

              <div>
                <Label htmlFor="province">Province/Region *</Label>
                <Input
                  id="province"
                  name="province"
                  placeholder="e.g., Khomas"
                  required
                  className="mt-1"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="address_line1">Street Address *</Label>
              <Input
                id="address_line1"
                name="address_line1"
                placeholder="123 Main Street"
                required
                className="mt-1"
                disabled={isLoading}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="postal_code">Postal Code</Label>
                <Input
                  id="postal_code"
                  name="postal_code"
                  placeholder="Optional"
                  className="mt-1"
                  disabled={isLoading}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Property Details */}
      <div>
        <Card className="rounded-[14px] border-hairline shadow-none max-sm:rounded-none max-sm:border-x-0 max-sm:border-b-0 max-sm:bg-transparent">
          <CardHeader className="max-sm:px-0 max-sm:pb-4">
            <CardTitle className="text-[17px] font-semibold text-charcoal">Property Details</CardTitle>
            <CardDescription className="text-[14px] text-graphite">Specifications and features</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 max-sm:px-0">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="bedrooms">Bedrooms</Label>
                <Input
                  id="bedrooms"
                  name="bedrooms"
                  type="number"
                  min="0"
                  placeholder="3"
                  className="mt-1"
                  disabled={isLoading}
                />
              </div>

              <div>
                <Label htmlFor="bathrooms">Bathrooms</Label>
                <Input
                  id="bathrooms"
                  name="bathrooms"
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="2"
                  className="mt-1"
                  disabled={isLoading}
                />
              </div>

              <div>
                <Label htmlFor="square_meters">Size (m²)</Label>
                <Input
                  id="square_meters"
                  name="square_meters"
                  type="number"
                  min="0"
                  placeholder="280"
                  className="mt-1"
                  disabled={isLoading}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Images */}
      <div>
        <Card className="rounded-[14px] border-hairline shadow-none max-sm:rounded-none max-sm:border-x-0 max-sm:border-b-0 max-sm:bg-transparent">
          <CardHeader className="max-sm:px-0 max-sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-[17px] font-semibold text-charcoal">
              <ImageIcon className="h-5 w-5 text-primary" />
              Property Images
            </CardTitle>
            <CardDescription className="text-[14px] text-graphite">
              Upload high-quality photos to attract more buyers
            </CardDescription>
          </CardHeader>
          <CardContent className="max-sm:px-0">
            <ImageUpload
              maxImages={15}
              onImagesChange={setImages}
            />
          </CardContent>
        </Card>
      </div>

      {/* Proof of ownership */}
      <div id="proof-of-ownership" className="scroll-mt-24">
        <Card className="rounded-[14px] border-hairline shadow-none max-sm:rounded-none max-sm:border-x-0 max-sm:border-b-0 max-sm:bg-transparent">
          <CardHeader className="max-sm:px-0 max-sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-[17px] font-semibold text-charcoal">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Proof of ownership
            </CardTitle>
            <CardDescription className="text-[14px] text-graphite">
              Required for every listing. It keeps Propzuri free of scams.
            </CardDescription>
          </CardHeader>
          <CardContent className="max-sm:px-0">
            <OwnershipFields value={ownership} onChange={setOwnership} disabled={isLoading} />
          </CardContent>
        </Card>
      </div>

      {/* Submit */}
      <div>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1 rounded-[10px] border-hairline text-[15px] font-medium text-charcoal shadow-none hover:bg-[#f4f4f4]"
            size="lg"
            onClick={() => router.back()}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="h-11 flex-1 rounded-[10px] bg-brand-600 text-[15px] font-semibold shadow-none hover:bg-brand-700"
            size="lg"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {sendingDocs
                  ? 'Sending documents...'
                  : uploading && progress
                  ? `Uploading ${progress.loaded}/${progress.total}...`
                  : uploading
                  ? 'Uploading photos...'
                  : 'Creating...'}
              </>
            ) : (
              'Submit listing'
            )}
          </Button>
        </div>
      </div>
    </form>
  )
}
