'use client'

import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { ClipboardCheck, MoreHorizontal, Search, CheckCircle, XCircle, Star, Trash, Eye, StarOff, Zap } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  approveProperty,
  rejectProperty,
  featureProperty,
  unfeatureProperty,
  deleteProperty,
} from '@/lib/admin/actions'
import { toast } from 'sonner'
import Image from 'next/image'

interface PropertiesTableProps {
  properties: any[]
  pagination: {
    page: number
    pageSize: number
    totalCount: number
    totalPages: number
  }
}

export function PropertiesTable({ properties, pagination }: PropertiesTableProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [featureDialogOpen, setFeatureDialogOpen] = useState(false)
  const [selectedProperty, setSelectedProperty] = useState<any>(null)
  const [rejectionReason, setRejectionReason] = useState('')

  // Feature plan options
  const featurePlans = [
    {
      id: 'featured_7',
      name: 'Featured',
      duration: '7 Days',
      days: 7,
      premium: false,
      icon: Star,
      color: 'text-blue-600',
      description: 'Highlighted in search results with featured badge'
    },
    {
      id: 'featured_30',
      name: 'Featured',
      duration: '30 Days',
      days: 30,
      premium: false,
      icon: Star,
      color: 'text-blue-600',
      description: 'Extended visibility with featured badge'
    },
    {
      id: 'premium_30',
      name: 'Premium',
      duration: '30 Days',
      days: 30,
      premium: true,
      icon: Zap,
      color: 'text-yellow-600',
      description: 'Top placement + homepage feature + premium badge'
    }
  ]
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '')
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get('status') || 'all'
  )
  const [moderationFilter, setModerationFilter] = useState(
    searchParams.get('moderationStatus') || 'all'
  )

  const handleSearch = () => {
    const params = new URLSearchParams(searchParams.toString())
    if (searchTerm) {
      params.set('search', searchTerm)
    } else {
      params.delete('search')
    }
    params.set('page', '1')
    router.push(`/admin/properties?${params.toString()}`)
  }

  const handleFilter = (type: 'status' | 'moderationStatus', value: string) => {
    const params = new URLSearchParams(searchParams.toString())

    if (type === 'status') {
      setStatusFilter(value)
      if (value !== 'all') {
        params.set('status', value)
      } else {
        params.delete('status')
      }
    } else {
      setModerationFilter(value)
      if (value !== 'all') {
        params.set('moderationStatus', value)
      } else {
        params.delete('moderationStatus')
      }
    }

    params.set('page', '1')
    router.push(`/admin/properties?${params.toString()}`)
  }

  const handleApprove = async (propertyId: string) => {
    setIsLoading(true)
    try {
      const result = await approveProperty(propertyId)
      toast.success(result.facebook ? `Property approved. ${result.facebook}` : 'Property approved')
      router.refresh()
    } catch (error) {
      toast.error('Failed to approve property')
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReject = async (propertyId: string, reason: string) => {
    setIsLoading(true)
    try {
      await rejectProperty(propertyId, reason)
      toast.success('Property rejected')
      router.refresh()
    } catch (error) {
      toast.error('Failed to reject property')
      console.error(error)
    } finally {
      setIsLoading(false)
      setRejectDialogOpen(false)
      setRejectionReason('')
    }
  }

  const handleFeature = async (propertyId: string, days: number, premium: boolean) => {
    setIsLoading(true)
    try {
      const featuredUntil = new Date()
      featuredUntil.setDate(featuredUntil.getDate() + days)

      const result = await featureProperty(propertyId, featuredUntil.toISOString(), premium)
      if (result?.success) {
        toast.success(`Property ${premium ? 'premium' : 'featured'} for ${days} days`)
        router.refresh()
        setFeatureDialogOpen(false)
      } else if (result?.error) {
        toast.error(result.error)
      } else {
        toast.error('Failed to feature property')
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to feature property')
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUnfeature = async (propertyId: string) => {
    setIsLoading(true)
    try {
      const result = await unfeatureProperty(propertyId)
      if (result?.success) {
        toast.success('Property unfeatured')
        router.refresh()
      } else if (result?.error) {
        toast.error(result.error)
      } else {
        toast.error('Failed to unfeature property')
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to unfeature property')
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (propertyId: string) => {
    setIsLoading(true)
    try {
      const result = await deleteProperty(propertyId)
      if (result?.success) {
        toast.success('Property deleted successfully')
        router.refresh()
      } else if (result?.error) {
        toast.error(result.error)
      } else {
        toast.error('Failed to delete property')
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to delete property')
      console.error(error)
    } finally {
      setIsLoading(false)
      setDeleteDialogOpen(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 flex gap-2">
          <Input
            placeholder="Search properties..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1"
          />
          <Button onClick={handleSearch}>
            <Search className="h-4 w-4" />
          </Button>
        </div>
        <Select value={statusFilter} onValueChange={(v) => handleFilter('status', v)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="sold">Sold</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={moderationFilter}
          onValueChange={(v) => handleFilter('moderationStatus', v)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Moderation" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Moderation</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-x-auto">
        <Table className="min-w-[1100px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[60px]">Image</TableHead>
              <TableHead className="min-w-[200px]">Property</TableHead>
              <TableHead className="w-[120px]">Seller</TableHead>
              <TableHead className="w-[120px]">Price</TableHead>
              <TableHead className="w-[80px]">Status</TableHead>
              <TableHead className="w-[140px]">Moderation</TableHead>
              <TableHead className="w-[60px]">Views</TableHead>
              <TableHead className="w-[100px]">Created</TableHead>
              <TableHead className="text-right sticky right-0 bg-background shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)] w-[80px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {properties.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                  No properties found
                </TableCell>
              </TableRow>
            ) : (
              properties.map((property) => (
                <TableRow key={property.id}>
                  <TableCell>
                    <div className="relative h-12 w-12 rounded-md overflow-hidden bg-muted">
                      {property.property_images?.[0]?.url ? (
                        <Image
                          src={property.property_images[0].url}
                          alt={property.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">
                          No image
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-[250px]">
                      <div className="font-medium truncate">{property.title}</div>
                      <div className="text-sm text-muted-foreground truncate">
                        {property.city}, {property.country?.name}
                      </div>
                      {property.featured && (
                        <Badge
                          variant="secondary"
                          className={`mt-1 ${property.is_premium ? 'bg-yellow-100 text-yellow-800 border-yellow-300' : ''}`}
                        >
                          {property.is_premium ? (
                            <Zap className="h-3 w-3 mr-1" />
                          ) : (
                            <Star className="h-3 w-3 mr-1" />
                          )}
                          {property.is_premium ? 'Premium' : 'Featured'}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {property.seller?.full_name || 'Unknown'}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">
                      {property.country?.currency_symbol}
                      {new Intl.NumberFormat('en-ZA').format(property.price)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        property.status === 'active'
                          ? 'default'
                          : property.status === 'sold'
                            ? 'secondary'
                            : 'outline'
                      }
                    >
                      {property.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <Badge
                        variant={
                          property.moderation_status === 'approved'
                            ? 'default'
                            : property.moderation_status === 'pending'
                              ? 'secondary'
                              : 'destructive'
                        }
                      >
                        {property.moderation_status || 'pending'}
                      </Badge>
                      {property.moderation_status === 'rejected' && property.moderation_notes && (
                        <p className="text-xs text-muted-foreground max-w-[150px] truncate" title={property.moderation_notes}>
                          {property.moderation_notes}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{property.view_count || 0}</TableCell>
                  <TableCell>
                    {new Date(property.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right sticky right-0 bg-background shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)]">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href={`/moderator/listings/${property.id}`}>
                            <ClipboardCheck className="h-4 w-4 mr-2" />
                            Review: documents, photos, edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/properties/${property.id}`} target="_blank">
                            <Eye className="h-4 w-4 mr-2" />
                            View listing page
                          </Link>
                        </DropdownMenuItem>
                        {/* Show Approve option for pending or rejected properties */}
                        {(property.moderation_status === 'pending' || property.moderation_status === 'rejected' || !property.moderation_status) && (
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault()
                              handleApprove(property.id)
                            }}
                            disabled={isLoading}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Approve
                          </DropdownMenuItem>
                        )}
                        {/* Show Reject option for pending or approved properties */}
                        {(property.moderation_status === 'pending' || property.moderation_status === 'approved' || !property.moderation_status) && (
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault()
                              setSelectedProperty(property)
                              setRejectDialogOpen(true)
                            }}
                            disabled={isLoading}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Reject
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault()
                            setSelectedProperty(property)
                            setFeatureDialogOpen(true)
                          }}
                          disabled={isLoading}
                        >
                          <Star className="h-4 w-4 mr-2" />
                          {property.featured ? 'Change Feature Plan' : 'Feature Property'}
                        </DropdownMenuItem>
                        {property.featured && (
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault()
                              handleUnfeature(property.id)
                            }}
                            disabled={isLoading}
                          >
                            <StarOff className="h-4 w-4 mr-2" />
                            Remove Featured
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault()
                            setSelectedProperty(property)
                            setDeleteDialogOpen(true)
                          }}
                          disabled={isLoading}
                          className="text-red-600"
                        >
                          <Trash className="h-4 w-4 mr-2" />
                          Delete Property
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {(pagination.page - 1) * pagination.pageSize + 1} to{' '}
          {Math.min(pagination.page * pagination.pageSize, pagination.totalCount)} of{' '}
          {pagination.totalCount} properties
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page === 1}
            onClick={() => {
              const params = new URLSearchParams(searchParams.toString())
              params.set('page', String(pagination.page - 1))
              router.push(`/admin/properties?${params.toString()}`)
            }}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => {
              const params = new URLSearchParams(searchParams.toString())
              params.set('page', String(pagination.page + 1))
              router.push(`/admin/properties?${params.toString()}`)
            }}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Property</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this property. The seller will be notified.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Enter rejection reason..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() =>
                selectedProperty && handleReject(selectedProperty.id, rejectionReason)
              }
              disabled={!rejectionReason || isLoading}
              variant="destructive"
            >
              Reject Property
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Property</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this property and all
              associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedProperty && handleDelete(selectedProperty.id)}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete Property
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Feature Dialog */}
      <Dialog open={featureDialogOpen} onOpenChange={setFeatureDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Feature Property</DialogTitle>
            <DialogDescription>
              Select a feature plan for &quot;{selectedProperty?.title}&quot;
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {featurePlans.map((plan) => {
              const Icon = plan.icon
              return (
                <button
                  key={plan.id}
                  onClick={() => handleFeature(selectedProperty?.id, plan.days, plan.premium)}
                  disabled={isLoading}
                  className="flex items-start gap-4 p-4 rounded-lg border hover:bg-accent transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className={`p-2 rounded-full bg-muted ${plan.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{plan.name}</span>
                      <Badge variant={plan.premium ? 'default' : 'secondary'}>
                        {plan.duration}
                      </Badge>
                      {plan.premium && (
                        <Badge className="bg-yellow-500 hover:bg-yellow-600">Premium</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                  </div>
                </button>
              )
            })}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFeatureDialogOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
