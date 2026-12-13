'use client'

import { publicErrorMessage } from '@/lib/errors/public-error'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useFreeLaunch } from '@/lib/hooks/use-free-launch'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Loader2, ArrowRight, Upload, FileText, X } from 'lucide-react'
import { Accent, Eyebrow, primaryButton, secondaryButton } from '@/components/site/brand'
import {
  AuthTopBar,
  authCheckbox,
  authErrorBox,
  authH1,
  authHint,
  authInput,
  authLabel,
  authNoticeBox,
  authSelectTrigger,
  authSubtitle,
  authTextarea,
} from '@/components/auth/auth-shell'
import {
  getActiveCountriesForOnboarding,
  getCountryDocumentRequirementsForOnboarding,
  type DocumentRequirement
} from '@/lib/actions/lawyer-onboarding'

interface Country {
  id: string
  name: string
  code: string
  flag_emoji: string | null
}

const stepTitles = [
  { short: 'Basics', title: 'Basic Information' },
  { short: 'Pricing', title: 'Pricing Structure' },
  { short: 'Profile', title: 'Professional Details' },
  { short: 'Documents', title: 'Verification Documents' },
  { short: 'Terms', title: 'Payment & Terms' },
]

/** A bordered option (checkbox or radio) that turns green when chosen. */
function optionClass(selected: boolean) {
  return `flex min-h-[48px] cursor-pointer items-start gap-3 rounded-[10px] border px-3 py-3 transition-colors ${
    selected ? 'border-brand-600 bg-brand-50' : 'border-hairline bg-white hover:border-[#cfcfcf]'
  }`
}

interface UploadedFile {
  file: File
  preview?: string
}

export default function LawyerOnboardingPage() {
  const [step, setStep] = useState(1)
  const freeLaunch = useFreeLaunch()
  const [loading, setLoading] = useState(false)
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [countries, setCountries] = useState<Country[]>([])
  const [documentRequirements, setDocumentRequirements] = useState<DocumentRequirement[]>([])
  const [loadingRequirements, setLoadingRequirements] = useState(false)
  const [countryInfo, setCountryInfo] = useState<{ name: string; currency: string; currency_symbol: string } | null>(null)
  const router = useRouter()
  const supabase: any = createClient()

  // Dynamic file input refs
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({})

  // Fetch countries on mount
  useEffect(() => {
    async function fetchCountries() {
      const { countries: data } = await getActiveCountriesForOnboarding()
      setCountries(data)
    }
    fetchCountries()
  }, [])

  const [formData, setFormData] = useState({
    firmName: '',
    registrationNumber: '',
    country: '',
    city: '',
    yearsExperience: '',
    flatFeeBuyer: '',
    flatFeeSeller: '',
    bio: '',
    languages: [] as string[],
    specializations: [] as string[],
    paymentMethod: 'deduct',
    agreedToTerms: false
  })

  // Dynamic document uploads state - keyed by requirement ID
  const [documents, setDocuments] = useState<{ [key: string]: UploadedFile | null }>({})

  const totalSteps = 5

  // Fetch document requirements when country changes
  const fetchDocumentRequirements = useCallback(async (countryId: string) => {
    if (!countryId) {
      setDocumentRequirements([])
      setCountryInfo(null)
      return
    }

    setLoadingRequirements(true)
    try {
      const { requirements, country, error } = await getCountryDocumentRequirementsForOnboarding(countryId)
      if (error) {
        console.error('Error fetching requirements:', error)
      }
      setDocumentRequirements(requirements)
      setCountryInfo(country || null)
      // Reset documents when country changes
      setDocuments({})
    } catch (err) {
      console.error('Error:', err)
    } finally {
      setLoadingRequirements(false)
    }
  }, [])

  // Handle country change
  function handleCountryChange(countryId: string) {
    setFormData({ ...formData, country: countryId })
    fetchDocumentRequirements(countryId)
  }

  // Handle file selection
  function handleFileSelect(requirementId: string, file: File | null, requirement: DocumentRequirement) {
    if (!file) return

    // Validate file type
    const allowedTypes = requirement.accepted_file_types || ['application/pdf', 'image/jpeg', 'image/png']
    if (!allowedTypes.includes(file.type)) {
      const extensions = allowedTypes.map(t => t.split('/')[1]).join(', ')
      setError(`Please upload a valid file type: ${extensions}`)
      return
    }

    // Validate file size
    const maxSize = (requirement.max_file_size_mb || 5) * 1024 * 1024
    if (file.size > maxSize) {
      setError(`File size must be less than ${requirement.max_file_size_mb || 5}MB`)
      return
    }

    setDocuments(prev => ({
      ...prev,
      [requirementId]: { file, preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined }
    }))
    setError(null)
  }

  function removeFile(requirementId: string) {
    setDocuments(prev => ({
      ...prev,
      [requirementId]: null
    }))
  }

  // Upload file to Supabase Storage - returns file path (not URL) for secure storage
  async function uploadDocument(file: File, userId: string, docKey: string): Promise<string | null> {
    const fileExt = file.name.split('.').pop()
    const filePath = `${userId}/${docKey}_${Date.now()}.${fileExt}`

    const { data, error } = await supabase.storage
      .from('lawyer-documents')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) {
      console.error('Upload error:', error)
      return null
    }

    // Return file path (not public URL) - signed URLs will be generated on-demand
    return filePath
  }

  // Check if all required documents are uploaded
  function areRequiredDocsUploaded(): boolean {
    const requiredDocs = documentRequirements.filter(r => r.is_required)
    return requiredDocs.every(r => documents[r.id]?.file)
  }

  async function handleSubmit() {
    setLoading(true)
    setError(null)

    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push('/login')
        return
      }

      // Validate required documents
      if (!areRequiredDocsUploaded()) {
        setError('Please upload all required documents')
        setLoading(false)
        return
      }

      // Upload all documents
      const uploadedDocs: { requirementId: string; filePath: string }[] = []

      for (const requirement of documentRequirements) {
        const doc = documents[requirement.id]
        if (doc?.file) {
          setUploadingDoc(requirement.document_name)
          const filePath = await uploadDocument(doc.file, user.id, requirement.document_key)
          if (!filePath && requirement.is_required) {
            throw new Error(`Failed to upload ${requirement.document_name}`)
          }
          if (filePath) {
            uploadedDocs.push({ requirementId: requirement.id, filePath })
          }
        }
      }

      setUploadingDoc(null)

      // Create lawyer profile with document records
      const { error: lawyerError } = await supabase
        .from('lawyers')
        .insert({
          profile_id: user.id,
          firm_name: formData.firmName,
          registration_number: formData.registrationNumber,
          country_id: formData.country || null,
          city: formData.city,
          years_experience: parseInt(formData.yearsExperience) || null,
          flat_fee_buyer: parseFloat(formData.flatFeeBuyer) || null,
          flat_fee_seller: parseFloat(formData.flatFeeSeller) || null,
          bio: formData.bio,
          languages: formData.languages,
          specializations: formData.specializations,
          payment_method: formData.paymentMethod,
          verified: false,
          available: true,
          verification_submitted_at: new Date().toISOString()
        })

      if (lawyerError) throw lawyerError

      // Get the created lawyer ID
      const { data: lawyer } = await supabase
        .from('lawyers')
        .select('id')
        .eq('profile_id', user.id)
        .single()

      // Insert document records if we have the lawyer_documents table
      if (lawyer && uploadedDocs.length > 0) {
        const documentRecords = uploadedDocs.map(doc => ({
          lawyer_id: lawyer.id,
          requirement_id: doc.requirementId,
          file_path: doc.filePath,
          status: 'pending'
        }))

        // Try to insert, but don't fail if table doesn't exist yet
        await supabase
          .from('lawyer_documents')
          .insert(documentRecords)
          .catch((err: any) => console.log('Document records insert skipped:', err.message))
      }

      // Update user profile type
      await supabase
        .from('profiles')
        .update({ user_type: 'lawyer' })
        .eq('id', user.id)

      // Redirect to verification pending page
      router.push('/lawyer/verification-pending')
    } catch (err: any) {
      setError(publicErrorMessage(err))
    } finally {
      setLoading(false)
      setUploadingDoc(null)
    }
  }

  // Get currency symbol for display
  const currencySymbol = countryInfo?.currency_symbol || '$'

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="firmName" className={authLabel}>Law Firm Name</Label>
              <Input
                id="firmName"
                value={formData.firmName}
                onChange={(e) => setFormData({...formData, firmName: e.target.value})}
                placeholder="Smith & Associates Law Firm"
                required
                className={authInput}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="registrationNumber" className={authLabel}>Registration/License Number</Label>
              <Input
                id="registrationNumber"
                value={formData.registrationNumber}
                onChange={(e) => setFormData({...formData, registrationNumber: e.target.value})}
                placeholder="LAW123456"
                required
                className={authInput}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="country" className={authLabel}>Country</Label>
                <Select
                  value={formData.country}
                  onValueChange={handleCountryChange}
                >
                  <SelectTrigger id="country" className={authSelectTrigger}>
                    <SelectValue placeholder="Select country" />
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

              <div className="space-y-2">
                <Label htmlFor="city" className={authLabel}>City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                  placeholder="Cape Town"
                  required
                  className={authInput}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="yearsExperience" className={authLabel}>Years of Experience</Label>
              <Input
                id="yearsExperience"
                type="number"
                inputMode="numeric"
                value={formData.yearsExperience}
                onChange={(e) => setFormData({...formData, yearsExperience: e.target.value})}
                placeholder="10"
                required
                className={authInput}
              />
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="flatFeeBuyer" className={authLabel}>Flat Fee for Buyers {countryInfo && `(${countryInfo.currency})`}</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[16px] text-graphite">
                  {currencySymbol}
                </span>
                <Input
                  id="flatFeeBuyer"
                  type="number"
                  inputMode="decimal"
                  value={formData.flatFeeBuyer}
                  onChange={(e) => setFormData({...formData, flatFeeBuyer: e.target.value})}
                  className={`${authInput} pl-12`}
                  placeholder="15000"
                  required
                />
              </div>
              <p className={authHint}>
                Your standard fee for representing property buyers
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="flatFeeSeller" className={authLabel}>Flat Fee for Sellers {countryInfo && `(${countryInfo.currency})`}</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[16px] text-graphite">
                  {currencySymbol}
                </span>
                <Input
                  id="flatFeeSeller"
                  type="number"
                  inputMode="decimal"
                  value={formData.flatFeeSeller}
                  onChange={(e) => setFormData({...formData, flatFeeSeller: e.target.value})}
                  className={`${authInput} pl-12`}
                  placeholder="12000"
                  required
                />
              </div>
              <p className={authHint}>
                Your standard fee for representing property sellers
              </p>
            </div>

            <p className={authNoticeBox}>
              Propzuri promotes transparent, flat-fee pricing. Your fees will be clearly displayed to clients before they select you.
            </p>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="bio" className={authLabel}>Professional Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
                placeholder="Tell potential clients about your experience, specializations, and approach to conveyancing..."
                rows={4}
                className={authTextarea}
              />
            </div>

            <fieldset className="space-y-3">
              <legend className={authLabel}>Languages Spoken</legend>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {['English', 'Afrikaans', 'Zulu', 'Xhosa', 'German', 'Portuguese'].map((lang) => (
                  <label key={lang} className={optionClass(formData.languages.includes(lang))}>
                    <Checkbox
                      className={authCheckbox}
                      checked={formData.languages.includes(lang)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setFormData({...formData, languages: [...formData.languages, lang]})
                        } else {
                          setFormData({...formData, languages: formData.languages.filter(l => l !== lang)})
                        }
                      }}
                    />
                    <span className="text-[15px] text-charcoal">{lang}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className={authLabel}>Specializations</legend>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {['Residential', 'Commercial', 'Agricultural', 'Sectional Title', 'New Developments'].map((spec) => (
                  <label key={spec} className={optionClass(formData.specializations.includes(spec))}>
                    <Checkbox
                      className={authCheckbox}
                      checked={formData.specializations.includes(spec)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setFormData({...formData, specializations: [...formData.specializations, spec]})
                        } else {
                          setFormData({...formData, specializations: formData.specializations.filter(s => s !== spec)})
                        }
                      }}
                    />
                    <span className="text-[15px] text-charcoal">{spec}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )

      case 4:
        return (
          <div className="space-y-5">
            <p className={authNoticeBox}>
              To verify your credentials, please upload the following documents.
              These will be reviewed by our team before your account is activated.
            </p>

            {loadingRequirements ? (
              <div className="flex items-center gap-3 py-8 text-[15px] text-graphite">
                <Loader2 className="h-5 w-5 animate-spin text-brand-700" aria-hidden />
                Loading requirements...
              </div>
            ) : documentRequirements.length === 0 ? (
              <p className="rounded-[10px] border border-hairline px-4 py-3 text-[14px] leading-relaxed text-charcoal">
                {formData.country
                  ? 'No document requirements configured for this country yet. Please contact support.'
                  : 'Please select a country in step 1 to see required documents.'
                }
              </p>
            ) : (
              documentRequirements.map((requirement) => (
                <div key={requirement.id} className="space-y-2 border-t border-hairline pt-5">
                  <Label className={`${authLabel} flex items-baseline gap-2`}>
                    {requirement.document_name}
                    {requirement.is_required ? (
                      <span className="text-red-700">*</span>
                    ) : (
                      <span className="text-[13px] font-normal text-graphite">(Optional)</span>
                    )}
                  </Label>
                  {(requirement.description || requirement.help_text) && (
                    <p className={authHint}>
                      {requirement.help_text || requirement.description}
                    </p>
                  )}
                  {documents[requirement.id] ? (
                    <div className="flex items-center gap-3 rounded-[10px] border border-brand-600 bg-brand-50 py-2 pl-4 pr-2">
                      <FileText className="h-5 w-5 shrink-0 text-brand-700" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-medium text-navy">
                          {documents[requirement.id]!.file.name}
                        </p>
                        <p className="text-[13px] text-graphite">
                          {(documents[requirement.id]!.file.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(requirement.id)}
                        aria-label={`Remove ${requirement.document_name}`}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] text-graphite transition-colors hover:bg-white hover:text-navy"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div
                      className="cursor-pointer rounded-[10px] border border-dashed border-[#cfcfcf] px-4 py-6 text-center transition-colors hover:border-brand-600 hover:bg-[#faf9f6]"
                      onClick={() => fileInputRefs.current[requirement.id]?.click()}
                    >
                      <Upload className="mx-auto mb-2 h-5 w-5 text-graphite" aria-hidden />
                      <p className="text-[15px] font-medium text-navy">
                        Click to upload or drag and drop
                      </p>
                      <p className="mt-1 text-[13px] text-graphite">
                        Max {requirement.max_file_size_mb}MB
                      </p>
                    </div>
                  )}
                  <input
                    ref={(el) => { fileInputRefs.current[requirement.id] = el }}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => handleFileSelect(requirement.id, e.target.files?.[0] || null, requirement)}
                  />
                </div>
              ))
            )}

            {error && (
              <p role="alert" className={authErrorBox}>
                {error}
              </p>
            )}
          </div>
        )

      case 5:
        return (
          <div className="space-y-6">
            <div className="space-y-3">
              <p className={authLabel}>Commission Payment Method</p>
              <p className="text-[15px] leading-relaxed text-graphite">
                Propzuri pays you a 10% commission on every platform fee collected. Choose how you&apos;d like to receive your commission:
              </p>
              {freeLaunch && (
                <p className="rounded-[10px] border border-brand-200 bg-brand-50 px-4 py-3 text-[14px] leading-relaxed text-brand-900">
                  Propzuri currently charges no platform fee, so there is nothing to collect or remit and no
                  commission yet. You still get client leads for free. Commission starts once fees are introduced,
                  which we will announce in advance.
                </p>
              )}
              <div className="rounded-[10px] bg-[#faf9f6] px-5 py-4">
                <p className="text-[14px] font-semibold text-navy">How It Works:</p>
                <ul className="mt-2 text-[14px] leading-relaxed text-graphite">
                  <li className="border-t border-[#e6e3dd] py-2">You collect the full platform fee from the seller at closing</li>
                  <li className="border-t border-[#e6e3dd] py-2">You keep 10% as your commission (e.g., {currencySymbol}750 from {currencySymbol}7,500 fee)</li>
                  <li className="border-t border-[#e6e3dd] pt-2">You remit the remaining 90% to Propzuri within 30 days</li>
                </ul>
              </div>
              <div className="space-y-2 pt-1">
                <label className={`${optionClass(formData.paymentMethod === 'deduct')} p-4`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="deduct"
                    checked={formData.paymentMethod === 'deduct'}
                    onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                    className="mt-1 h-4 w-4 shrink-0 accent-brand-600"
                  />
                  <div>
                    <p className="text-[15px] font-semibold text-navy">Deduct from Remittance (Recommended)</p>
                    <p className="mt-0.5 text-[14px] leading-relaxed text-graphite">
                      Keep your 10% commission and remit only the net 90% to Propzuri
                    </p>
                  </div>
                </label>

                <label className={`${optionClass(formData.paymentMethod === 'invoice')} p-4`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="invoice"
                    checked={formData.paymentMethod === 'invoice'}
                    onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                    className="mt-1 h-4 w-4 shrink-0 accent-brand-600"
                  />
                  <div>
                    <p className="text-[15px] font-semibold text-navy">Monthly Commission Invoice</p>
                    <p className="mt-0.5 text-[14px] leading-relaxed text-graphite">
                      Remit full amount, receive monthly invoice for accumulated commission
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-hairline pt-6">
              <Checkbox
                id="terms"
                className={authCheckbox}
                checked={formData.agreedToTerms}
                onCheckedChange={(checked) => setFormData({...formData, agreedToTerms: checked as boolean})}
              />
              <Label htmlFor="terms" className="cursor-pointer text-[15px] font-normal leading-relaxed text-charcoal">
                I agree to Propzuri&apos;s terms of service for conveyancers, including earning a 10% commission on platform fees and remitting the net 90% within 30 days of closing
              </Label>
            </div>

            {error && (
              <p role="alert" className={authErrorBox}>
                {error}
              </p>
            )}
          </div>
        )
    }
  }

  // Check if can proceed to next step
  const canProceedFromStep4 = () => {
    if (documentRequirements.length === 0 && formData.country) {
      // No requirements configured, allow to proceed
      return true
    }
    return areRequiredDocsUploaded()
  }

  return (
    <div className="min-h-screen bg-white text-charcoal">
      <AuthTopBar />
      <main className="mx-auto w-full max-w-[640px] px-4 pb-16 pt-10 md:px-6 md:pt-14">
        <Eyebrow>For conveyancers</Eyebrow>
        <h1 className={`mt-3 ${authH1}`}>
          Join Propzuri as a <Accent>conveyancer.</Accent>
        </h1>
        <p className={authSubtitle}>
          Connect with clients directly and grow your practice
        </p>

        {/* Steps */}
        <div className="mt-10">
          <ol className="grid grid-cols-5 gap-2">
            {stepTitles.map((s, idx) => {
              const i = idx + 1
              return (
                <li key={s.short} aria-current={i === step ? 'step' : undefined}>
                  <span
                    className={`block text-[20px] font-bold leading-none tracking-[-0.03em] sm:text-[24px] ${
                      i <= step ? 'text-brand-700' : 'text-[#c4c4c4]'
                    }`}
                  >
                    {String(i).padStart(2, '0')}
                  </span>
                  <span
                    className={`mt-1.5 hidden text-[13px] sm:block ${
                      i === step ? 'font-semibold text-navy' : 'text-graphite'
                    }`}
                  >
                    {s.short}
                  </span>
                </li>
              )
            })}
          </ol>
          <div className="mt-4 h-px w-full bg-hairline">
            <div
              className="h-[2px] -translate-y-[0.5px] bg-brand-600 transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        <section className="mt-10">
          <Eyebrow>Step {step} of {totalSteps}</Eyebrow>
          <h2 className="mt-2 text-[24px] font-bold tracking-[-0.02em] text-navy md:text-[28px]">
            {stepTitles[step - 1]?.title}
          </h2>

          <div className="mt-6">{renderStep()}</div>

          <div className="mt-10 flex items-center justify-between gap-3 border-t border-hairline pt-6">
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              disabled={step === 1}
              className={`${secondaryButton} disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-hairline`}
            >
              Previous
            </button>

            {step < totalSteps ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                disabled={step === 4 && !canProceedFromStep4()}
                className={`${primaryButton} disabled:cursor-not-allowed disabled:opacity-50`}
              >
                Next
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!formData.agreedToTerms || loading || !canProceedFromStep4()}
                className={`${primaryButton} min-w-0 disabled:cursor-not-allowed disabled:opacity-50`}
              >
                {loading && <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />}
                <span className="truncate">{uploadingDoc ? `Uploading ${uploadingDoc}...` : 'Complete Registration'}</span>
              </button>
            )}
          </div>
        </section>

        <section className="mt-16 rounded-[14px] bg-[#faf9f6] p-7 md:p-8">
          <Eyebrow>Why join Propzuri?</Eyebrow>
          <ul className="mt-4 grid md:grid-cols-3 md:gap-6">
            {[
              ['Direct Client Access', 'No middleman fees'],
              ['Transparent Pricing', 'Set your own flat fees'],
              ['Build Your Reputation', 'Get reviews and ratings'],
            ].map(([title, text]) => (
              <li key={title} className="border-t border-[#e6e3dd] py-4">
                <p className="text-[16px] font-semibold text-navy">{title}</p>
                <p className="mt-1 text-[15px] text-graphite">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}
