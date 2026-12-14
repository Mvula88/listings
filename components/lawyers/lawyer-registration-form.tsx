'use client'

import { resendConfirmation } from '@/lib/auth/auth-toasts'
import { publicErrorMessage } from '@/lib/errors/public-error'
import { toast } from 'sonner'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Loader2 } from 'lucide-react'
import { Eyebrow, primaryButton } from '@/components/site/brand'
import {
  authCheckbox,
  authFieldError,
  authHint,
  authInlineLink,
  authInput,
  authLabel,
  authSelectTrigger,
  authTextarea,
} from '@/components/auth/auth-shell'
import { createClient } from '@/lib/supabase/client'
import { getActiveCountriesForOnboarding } from '@/lib/actions/lawyer-onboarding'

const lawyerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().min(10, 'Valid phone number is required'),
  firmName: z.string().min(2, 'Firm name is required'),
  registrationNumber: z.string().min(1, 'Registration number is required'),
  yearsExperience: z.string().min(1, 'Years of experience is required'),
  countryId: z.string().min(1, 'Country is required'),
  citiesServed: z.string().min(1, 'Cities served is required'),
  specializations: z.string().min(1, 'Specializations are required'),
  bio: z.string().min(50, 'Bio must be at least 50 characters'),
  agreeToTerms: z.boolean().refine((val) => val === true, {
    message: 'You must agree to the terms and conditions',
  }),
})

type LawyerFormData = z.infer<typeof lawyerSchema>

export function LawyerRegistrationForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LawyerFormData>({
    resolver: zodResolver(lawyerSchema),
  })

  const agreeToTerms = watch('agreeToTerms')
  const countryId = watch('countryId')
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [countries, setCountries] = useState<{ id: string; name: string; code: string }[]>([])

  // Load the real countries and start on Namibia
  useEffect(() => {
    getActiveCountriesForOnboarding().then(({ countries: data }) => {
      setCountries(data)
      const namibia = data.find((c) => c.code === 'NA')
      if (namibia) setValue('countryId', namibia.id, { shouldValidate: false })
    })
  }, [setValue])

  async function onSubmit(data: LawyerFormData) {
    setLoading(true)

    try {
      // 1. Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
            phone: data.phone,
            user_type: 'lawyer',
          },
        },
      })

      if (authError) throw authError
      if (!authData.user) throw new Error('Failed to create account')

      if (!authData.session) {
        // The email must be confirmed before anything can be saved. Keep the answers on this
        // device so the profile form (/lawyers/onboarding) opens already filled in after confirming.
        const split = (v: string) => v.split(',').map((x) => x.trim()).filter(Boolean)
        localStorage.setItem(
          'pz_lawyer_onboarding',
          JSON.stringify({
            step: 1,
            formData: {
              firmName: data.firmName,
              registrationNumber: data.registrationNumber,
              country: data.countryId,
              city: split(data.citiesServed)[0] || '',
              yearsExperience: data.yearsExperience,
              bio: data.bio || '',
              specializations: split(data.specializations),
            },
          })
        )
        setSentTo(data.email)
        return
      }

      // 2. Create profile
      const { error: profileError } = await (supabase.from('profiles') as any).upsert({
        id: authData.user.id,
        full_name: data.fullName,
        user_type: 'lawyer',
      }, { onConflict: 'id' })

      if (profileError) throw profileError

      // 3. Create lawyer record
      const citiesArray = data.citiesServed
        .split(',')
        .map((city) => city.trim())
        .filter(Boolean)

      const specializationsArray = data.specializations
        .split(',')
        .map((spec) => spec.trim())
        .filter(Boolean)

      const { error: lawyerError } = await (supabase.from('lawyers') as any).insert({
        profile_id: authData.user.id,
        firm_name: data.firmName,
        registration_number: data.registrationNumber,
        years_experience: parseInt(data.yearsExperience),
        country_id: data.countryId,
        cities_served: citiesArray,
        specializations: specializationsArray,
        bio: data.bio,
        verified: false, // Will be verified by admin
        available: true,
        rating: 0,
        review_count: 0,
      })

      if (lawyerError) throw lawyerError

      // 4. Success! Redirect to verification pending page
      router.push('/lawyer/verification-pending')
    } catch (err: any) {
      console.error('Registration error:', err)
      toast.error(publicErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (sentTo) {
    return (
      <div role="status" className="rounded-[14px] border border-hairline bg-mint px-6 py-6">
        <p className="text-[17px] font-semibold text-navy">Check your email</p>
        <p className="mt-2 text-[15px] leading-relaxed text-graphite">
          We&apos;ve sent a confirmation link to <span className="font-semibold text-charcoal">{sentTo}</span>. Open it on
          this device to activate your account. Your details are saved here, so you&apos;ll only need to check them and
          then upload your verification documents.
        </p>
        <button
          type="button"
          onClick={() => resendConfirmation(sentTo)}
          className="mt-3 text-[14px] font-semibold text-navy underline underline-offset-4 hover:text-brand-700"
        >
          Send the link again
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">

      {/* Personal Information */}
      <div className="space-y-5">
        <Eyebrow>Personal information</Eyebrow>

        <div className="space-y-2">
          <Label htmlFor="fullName" className={authLabel}>Full Name *</Label>
          <Input
            className={authInput}
            id="fullName"
            {...register('fullName')}
            placeholder="John Doe"
          />
          {errors.fullName && (
            <p className={authFieldError}>{errors.fullName.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className={authLabel}>Email Address *</Label>
          <Input
            className={authInput}
            id="email"
            type="email"
            {...register('email')}
            placeholder="john@lawfirm.com"
          />
          {errors.email && (
            <p className={authFieldError}>{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className={authLabel}>Password *</Label>
          <Input
            className={authInput}
            id="password"
            type="password"
            {...register('password')}
            placeholder="••••••••"
          />
          {errors.password && (
            <p className={authFieldError}>{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className={authLabel}>Phone Number *</Label>
          <Input
            className={authInput}
            id="phone"
            type="tel"
            {...register('phone')}
            placeholder="+27 XX XXX XXXX"
          />
          {errors.phone && (
            <p className={authFieldError}>{errors.phone.message}</p>
          )}
        </div>
      </div>

      {/* Professional Information */}
      <div className="space-y-5 border-t border-hairline pt-8">
        <Eyebrow>Professional information</Eyebrow>

        <div className="space-y-2">
          <Label htmlFor="firmName" className={authLabel}>Law Firm Name *</Label>
          <Input
            className={authInput}
            id="firmName"
            {...register('firmName')}
            placeholder="Doe & Associates"
          />
          {errors.firmName && (
            <p className={authFieldError}>{errors.firmName.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="registrationNumber" className={authLabel}>Registration Number *</Label>
          <Input
            className={authInput}
            id="registrationNumber"
            {...register('registrationNumber')}
            placeholder="Law Society Registration #"
          />
          {errors.registrationNumber && (
            <p className={authFieldError}>
              {errors.registrationNumber.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="yearsExperience" className={authLabel}>Years of Experience *</Label>
          <Input
            className={authInput}
            id="yearsExperience"
            type="number"
            {...register('yearsExperience')}
            placeholder="5"
            min="2"
          />
          {errors.yearsExperience && (
            <p className={authFieldError}>
              {errors.yearsExperience.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="countryId" className={authLabel}>Country *</Label>
          <Select value={countryId || ''} onValueChange={(value) => setValue('countryId', value, { shouldValidate: true })}>
            <SelectTrigger id="countryId" className={authSelectTrigger}>
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
              {countries.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.countryId && (
            <p className={authFieldError}>{errors.countryId.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="citiesServed" className={authLabel}>Cities Served (comma-separated) *</Label>
          <Input
            className={authInput}
            id="citiesServed"
            {...register('citiesServed')}
            placeholder="Cape Town, Johannesburg, Durban"
          />
          {errors.citiesServed && (
            <p className={authFieldError}>
              {errors.citiesServed.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="specializations" className={authLabel}>
            Specializations (comma-separated) *
          </Label>
          <Input
            className={authInput}
            id="specializations"
            {...register('specializations')}
            placeholder="Residential, Commercial, Agricultural"
          />
          {errors.specializations && (
            <p className={authFieldError}>
              {errors.specializations.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio" className={authLabel}>Professional Bio (minimum 50 characters) *</Label>
          <Textarea
            className={authTextarea}
            id="bio"
            {...register('bio')}
            placeholder="Tell us about your experience and expertise in property conveyancing..."
            rows={4}
          />
          {errors.bio && (
            <p className={authFieldError}>{errors.bio.message}</p>
          )}
        </div>
      </div>

      {/* Terms and Conditions */}
      <div className="border-t border-hairline pt-6">
        <div className="flex items-start gap-3">
          <Checkbox
            id="terms"
            className={authCheckbox}
            checked={agreeToTerms}
            onCheckedChange={(checked) => setValue('agreeToTerms', checked as boolean)}
          />
          <div className="grid gap-1.5">
            <label htmlFor="terms" className="cursor-pointer text-[15px] font-semibold leading-snug text-navy">
              I agree to the terms and conditions *
            </label>
            <p className={authHint}>
              I confirm that I have read and agree to the{' '}
              <a href="/terms" className={authInlineLink}>
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="/lawyer-partnership" className={authInlineLink}>
                Lawyer Partnership Agreement
              </a>
              .
            </p>
          </div>
        </div>
        {errors.agreeToTerms && (
          <p className={`mt-3 ${authFieldError}`}>{errors.agreeToTerms.message}</p>
        )}
      </div>

      <button type="submit" disabled={loading} className={`${primaryButton} w-full disabled:opacity-70`}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {loading ? 'Creating Account...' : 'Register as Lawyer'}
      </button>

      <p className="text-[14px] leading-relaxed text-graphite">
        We&apos;ll review your application and email you once you&apos;re verified.
      </p>
    </form>
  )
}
