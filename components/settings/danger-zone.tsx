'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { requestAccountDeletion } from '@/lib/actions/settings'
import { useToast } from '@/lib/hooks/use-toast'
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

export function DangerZone() {
  const [isLoading, setIsLoading] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { toast } = useToast()

  async function handleDeleteAccount() {
    if (confirmText !== 'DELETE') return

    setIsLoading(true)

    try {
      const result = await requestAccountDeletion()

      if (result.success) {
        toast.success(result.message || 'Your account has been deleted')
        // Back to the homepage, signed out
        window.location.href = '/'
      } else {
        toast.error(result.error || 'We could not delete your account')
      }
    } catch (error) {
      toast.error('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="rounded-[14px] border-red-200 shadow-none max-sm:rounded-none max-sm:border-x-0 max-sm:border-b-0 max-sm:bg-transparent">
      <CardHeader className="max-sm:px-0 max-sm:pb-4">
        <CardTitle className="flex items-center gap-2.5 text-[18px] font-bold text-red-600">
          <AlertTriangle className="h-5 w-5" />
          Danger Zone
        </CardTitle>
        <CardDescription className="text-[14px] text-graphite">
          Irreversible actions
        </CardDescription>
      </CardHeader>
      <CardContent className="max-sm:px-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-charcoal">Delete Account</p>
            <p className="text-sm text-graphite">
              Permanently delete your account, your listings and your saved items
            </p>
          </div>
          <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="h-10 rounded-[10px] border-red-300 bg-white font-medium text-red-600 shadow-none hover:bg-red-50 hover:text-red-700">
                Delete Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription className="space-y-3">
                  <p>
                    This can&apos;t be undone. Your account is deleted straight away, with:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Your profile and login</li>
                    <li>Your listings and their photos</li>
                    <li>Your saved properties, searches, viewings and offers</li>
                    <li>Your notifications and rewards</li>
                  </ul>
                  <p className="text-sm">
                    Messages you already sent stay with the person you sent them to, and records of
                    completed deals and payments are kept without your name, as the law requires.
                  </p>
                  <div className="pt-4">
                    <Label htmlFor="confirmDelete" className="text-sm font-medium">
                      Type <span className="font-bold">DELETE</span> to confirm
                    </Label>
                    <Input
                      id="confirmDelete"
                      className="mt-2"
                      value={confirmText}
                      onChange={(e) => setConfirmText(e.target.value)}
                      placeholder="DELETE"
                    />
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setConfirmText('')}>
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  disabled={confirmText !== 'DELETE' || isLoading}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    'Delete Account'
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  )
}
