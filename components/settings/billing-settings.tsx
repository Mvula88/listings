'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { CreditCard } from 'lucide-react'
import Link from 'next/link'

export function BillingSettings() {
  return (
    <Card className="rounded-[14px] border-hairline shadow-none max-sm:rounded-none max-sm:border-x-0 max-sm:border-b-0 max-sm:bg-transparent">
      <CardHeader className="max-sm:px-0 max-sm:pb-4">
        <CardTitle className="flex items-center gap-2.5 text-[18px] font-bold text-charcoal">
          <CreditCard className="h-5 w-5 text-brand-600" />
          Listings and deals
        </CardTitle>
        <CardDescription className="text-[14px] text-graphite">
          Your featured listings and your deal history
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 max-sm:px-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-charcoal">Featured Listings</p>
            <p className="text-sm text-graphite">View and manage your featured properties</p>
          </div>
          <Button variant="outline" size="sm" asChild className="h-10 rounded-[10px] border-hairline bg-white font-medium text-charcoal shadow-none hover:bg-[#f4f4f4]">
            <Link href="/featured">View Featured</Link>
          </Button>
        </div>
        <Separator />
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-charcoal">Transaction History</p>
            <p className="text-sm text-graphite">View your property transactions</p>
          </div>
          <Button variant="outline" size="sm" asChild className="h-10 rounded-[10px] border-hairline bg-white font-medium text-charcoal shadow-none hover:bg-[#f4f4f4]">
            <Link href="/transactions">View History</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
