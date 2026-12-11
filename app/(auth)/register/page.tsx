'use client'

import { useState, useEffect } from 'react'
import { trackPixel } from '@/lib/meta-pixel'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useFreeLaunch } from '@/lib/hooks/use-free-launch'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, AlertCircle, TrendingDown, Shield, Users, Sparkles } from 'lucide-react'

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

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-lg">
          <div className="mb-8">
            <Link href="/" className="inline-block">
              <Image
                src="/propzuri-logo.png"
                alt="Propzuri"
                width={180}
                height={50}
                className="h-10 w-auto"
              />
            </Link>
          </div>

          <Card className="border border-stone-200 shadow-none">
            <CardHeader className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full w-fit mb-2">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-medium text-primary">Free to Join</span>
              </div>
              <CardTitle className="text-2xl">Create an account</CardTitle>
              <CardDescription>
                Join Propzuri and save thousands on real estate
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleRegister}>
              <CardContent className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="John Doe"
                      value={formData.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      required
                      disabled={loading}
                      className="h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+27 123 456 789"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      disabled={loading}
                      className="h-11"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                    disabled={loading}
                    className="h-11"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      required
                      disabled={loading}
                      className="h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                      required
                      disabled={loading}
                      className="h-11"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>I am a...</Label>
                  <RadioGroup
                    value={formData.userType}
                    onValueChange={(value) => setFormData({...formData, userType: value})}
                    disabled={loading}
                    className="grid grid-cols-3 gap-3"
                  >
                    <div>
                      <RadioGroupItem value="buyer" id="buyer" className="peer sr-only" />
                      <Label
                        htmlFor="buyer"
                        className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                      >
                        <Users className="h-5 w-5 mb-1 text-primary" />
                        <span className="text-sm font-medium">Buyer</span>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="seller" id="seller" className="peer sr-only" />
                      <Label
                        htmlFor="seller"
                        className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                      >
                        <TrendingDown className="h-5 w-5 mb-1 text-primary" />
                        <span className="text-sm font-medium">Seller</span>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="lawyer" id="lawyer" className="peer sr-only" />
                      <Label
                        htmlFor="lawyer"
                        className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-emerald-600 peer-data-[state=checked]:bg-emerald-500/5 cursor-pointer transition-all"
                      >
                        <Shield className="h-5 w-5 mb-1 text-emerald-600" />
                        <span className="text-sm font-medium">Lawyer</span>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Select
                    value={formData.country}
                    onValueChange={(value) => setFormData({...formData, country: value})}
                    disabled={loading}
                  >
                    <SelectTrigger className="h-11">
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
              </CardContent>
              <CardFooter className="flex flex-col space-y-4">
                <Button
                  type="submit"
                  className="w-full h-11"
                  size="lg"
                  disabled={loading}
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
                <p className="text-sm text-center text-muted-foreground">
                  Already have an account?{' '}
                  <Link href="/login" className="text-primary hover:underline font-medium">
                    Sign in
                  </Link>
                </p>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>

      {/* Right side: why join, on the dark green band used across the site */}
      <div className="hidden lg:flex flex-1 bg-brand-900 text-white">
        <div className="flex flex-col justify-center p-12 max-w-lg mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-white">Why join Propzuri?</h2>

          <ul className="space-y-6">
            {[
              {
                icon: TrendingDown,
                title: freeLaunch ? 'Free during our launch' : 'No agent commission',
                text: freeLaunch
                  ? 'List and sell without paying Propzuri anything. You keep the agent commission.'
                  : 'Free to list. A small one-off fee at closing instead of a 5-6% agent commission.',
              },
              {
                icon: Users,
                title: 'Deal directly',
                text: 'Buyers and sellers talk to each other on Propzuri. No middleman.',
              },
              {
                icon: Shield,
                title: 'Verified lawyers',
                text: 'A verified conveyancing lawyer drafts the contract and registers the transfer.',
              },
            ].map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-fresh-300" aria-hidden />
                <div>
                  <h3 className="font-semibold text-lg mb-1">{title}</h3>
                  <p className="text-white/75">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
