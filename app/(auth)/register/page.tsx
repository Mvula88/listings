'use client'

import { useState, useEffect } from 'react'
import { trackPixel } from '@/lib/meta-pixel'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useFreeLaunch } from '@/lib/hooks/use-free-launch'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2 } from 'lucide-react'
import { Accent, Eyebrow, primaryButton } from '@/components/site/brand'
import {
  AuthShell,
  AuthSidePanel,
  AuthTopBar,
  authErrorBox,
  authH1,
  authInlineLink,
  authInput,
  authLabel,
  authSelectTrigger,
  authSubtitle,
} from '@/components/auth/auth-shell'

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phone: '',
    userType: 'buyer',
    country: ''
  })
  const [loading, setLoading] = useState(false)
  const freeLaunch = useFreeLaunch()
  const [error, setError] = useState<string | null>(null)
  const [countries, setCountries] = useState<any[]>([])
  const router = useRouter()
  const supabase = createClient()

  // Links like /register?type=seller&next=/properties/new (the /sell page and "List your property")
  // pre-select the account type and continue to that page after sign-up.
  const [nextPath, setNextPath] = useState<string | null>(null)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const type = params.get('type')
    if (type === 'seller' || type === 'buyer') {
      setFormData((f) => ({ ...f, userType: type }))
    }
    const next = params.get('next')
    // Only same-site paths, never "//other.site" or full URLs
    if (next && next.startsWith('/') && !next.startsWith('//')) setNextPath(next)
  }, [])

  useEffect(() => {
    async function fetchCountries() {
    const { data } = await supabase
      .from('countries')
      .select('*')
      .eq('is_active', true)
      .order('name')

    if (data) {
      setCountries(data)
    }
    }
    fetchCountries()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    if (!formData.country) {
      setError('Please select your country')
      setLoading(false)
      return
    }

    try {
      // Sign up the user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            phone: formData.phone,
            user_type: formData.userType,
            country_id: formData.country || null
          }
        }
      })

      if (authError) throw authError

      if (authData.user) {
        trackPixel('CompleteRegistration')
        // Profile will be created automatically by database trigger
        // Note: Country can be updated later in user profile settings

        // Lawyers need to complete onboarding before accessing the dashboard
        if (formData.userType === 'lawyer') {
          router.push('/lawyers/onboarding')
        } else {
          router.push(nextPath ?? '/dashboard')
        }
        router.refresh()
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred'

      // Check if user already exists and provide helpful message
      if (errorMessage.toLowerCase().includes('already registered') ||
          errorMessage.toLowerCase().includes('already exists')) {
        setError('This email is already registered. Please sign in to your existing account. You can switch between Buyer and Seller roles using the Role Switcher in your dashboard sidebar.')
      } else {
        setError(errorMessage)
      }
    } finally {
      setLoading(false)
    }
  }

  const accountTypes = [
    { value: 'buyer', label: 'Buyer', hint: 'Looking to buy' },
    { value: 'seller', label: 'Seller', hint: 'Selling property' },
    { value: 'lawyer', label: 'Lawyer', hint: 'Conveyancer' },
  ]

  return (
    <AuthShell
      topBar={<AuthTopBar prompt="Have an account?" linkText="Log in" href="/login" />}
      aside={
        <AuthSidePanel
          firstPointText={freeLaunch ? 'List and sell without paying Propzuri anything.' : undefined}
        />
      }
    >
      <Eyebrow>Free to join</Eyebrow>
      <h1 className={`mt-3 ${authH1}`}>
        Create your <Accent>account.</Accent>
      </h1>
      <p className={authSubtitle}>Buy or sell property directly, with a verified conveyancer for the transfer.</p>

      <form onSubmit={handleRegister} className="mt-8 space-y-5">
        {error && (
          <p role="alert" className={authErrorBox}>
            {error}
          </p>
        )}

        <div className="space-y-2">
          <Label className={authLabel}>I am a</Label>
          <RadioGroup
            value={formData.userType}
            onValueChange={(value) => setFormData({...formData, userType: value})}
            disabled={loading}
            className="grid grid-cols-3 gap-2 pt-1"
          >
            {accountTypes.map((t) => (
              <div key={t.value}>
                <RadioGroupItem value={t.value} id={t.value} className="peer sr-only" />
                <Label
                  htmlFor={t.value}
                  className="flex min-h-[64px] cursor-pointer flex-col justify-center rounded-[10px] border border-hairline bg-white px-3 py-3 transition-colors hover:border-[#cfcfcf] peer-focus-visible:ring-2 peer-focus-visible:ring-brand-600 peer-data-[state=checked]:border-brand-600 peer-data-[state=checked]:bg-brand-50"
                >
                  <span className="text-[15px] font-semibold leading-tight text-navy">{t.label}</span>
                  <span className="mt-1 text-[12px] font-normal leading-tight text-graphite">{t.hint}</span>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
          <div className="space-y-2">
            <Label htmlFor="fullName" className={authLabel}>Full name</Label>
            <Input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              value={formData.fullName}
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              required
              disabled={loading}
              className={authInput}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone" className={authLabel}>Phone</Label>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+264 81 123 4567"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              disabled={loading}
              className={authInput}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className={authLabel}>Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
            disabled={loading}
            className={authInput}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
          <div className="space-y-2">
            <Label htmlFor="password" className={authLabel}>Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
              disabled={loading}
              className={authInput}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className={authLabel}>Confirm password</Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              required
              disabled={loading}
              className={authInput}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="country" className={authLabel}>Country</Label>
          <Select
            value={formData.country}
            onValueChange={(value) => setFormData({...formData, country: value})}
            disabled={loading}
          >
            <SelectTrigger id="country" className={authSelectTrigger}>
              <SelectValue placeholder="Select your country" />
            </SelectTrigger>
            <SelectContent>
              {countries.map((country) => (
                <SelectItem key={country.id} value={country.id}>
                  {country.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <button type="submit" disabled={loading} className={`${primaryButton} w-full disabled:opacity-70`}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Create account
        </button>
      </form>

      <p className="mt-8 border-t border-hairline pt-6 text-[15px] text-graphite">
        Already have an account?{' '}
        <Link href="/login" className={authInlineLink}>
          Log in
        </Link>
      </p>
    </AuthShell>
  )
}
