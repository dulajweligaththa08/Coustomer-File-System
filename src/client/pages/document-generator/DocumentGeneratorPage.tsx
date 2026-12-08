import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody } from '@/components/ui/dialog'
import { CheckCircle, ChevronRight, Users, Building, CreditCard, FileCheck, Download, AlertTriangle } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { api } from '@/lib/api'
import { addDays } from 'date-fns'

// ── Validation schema ──────────────────────────────────────────────────────
const schema = z.object({
  fullName:             z.string().optional(),
  nicPassportNo:        z.string().optional(),
  dateOfBirth:          z.string().optional(),
  nationality:          z.string().optional(),
  maritalStatus:        z.string().optional(),
  permanentAddress:     z.string().optional(),
  correspondenceAddress:z.string().optional(),
  mobileNo:             z.string().optional(),
  email:                z.string().optional(),
  occupation:           z.string().optional(),
  employerBusinessName: z.string().optional(),
  businessAddress:      z.string().optional(),
  monthlyIncome:        z.string().optional(),
  sourceOfFunds:        z.string().optional(),
  nokName:              z.string().optional(),
  nokRelationship:      z.string().optional(),
  nokContactNo:         z.string().optional(),
  hasCoApplicant:       z.boolean().optional(),
  coApplicantFullName:  z.string().optional(),
  coApplicantNic:       z.string().optional(),
  coApplicantDob:       z.string().optional(),
  coApplicantNationality: z.string().optional(),
  coApplicantAddress:   z.string().optional(),
  coApplicantContactNo: z.string().optional(),
  coApplicantEmail:     z.string().optional(),
  coApplicantOccupation:z.string().optional(),
  projectName:          z.string().optional(),
  parcelLotNo:          z.string().optional(),
  unitType:             z.string().optional(),
  grossFloorArea:       z.string().optional(),
  listedSellingPrice:   z.string().optional(),
  discountAmount:       z.string().optional(),
  paymentMethod:        z.enum(['SMART_PAYMENT_PLAN', 'INTEREST_FREE_PAYMENT_PLAN', 'HYBRID_PAYMENT_PLAN', 'INVESTMENT_PLAN']).optional(),
  reservationAmount:    z.string().optional(),
  reservationDate:      z.string().optional(),
  pct10Mode:            z.enum(['date', 'plan_attached']).optional(),
  pct20Mode:            z.enum(['date', 'plan_attached']).optional(),
  bal70Mode:            z.enum(['date', 'plan_attached']).optional(),
  bal70Date:            z.string().optional(),
  payment10PctDueDate:  z.string().optional(),
  payment20PctDueDate:  z.string().optional(),
  loanAmountApproved:   z.string().optional(),
  spAgreementNo:        z.string().optional(),
  dateOfAgreement:      z.string().optional(),
  discountFormNo:       z.string().optional(),
  specialInstructions:  z.string().optional(),
  inst2Mode:            z.enum(['manual', 'schedule_attached']).optional(),
  inst2Amount:          z.string().optional(),
  inst2Date:            z.string().optional(),
  inst3Mode:            z.enum(['manual', 'schedule_attached']).optional(),
  inst3Amount:          z.string().optional(),
  inst3Date:            z.string().optional(),
  inst4Mode:            z.enum(['manual', 'schedule_attached']).optional(),
  inst4Amount:          z.string().optional(),
  inst4Date:            z.string().optional(),
  additionalTermsHeading: z.string().optional(),
  additionalTermsContent: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const REQUIRED_FIELD_LABELS: Partial<Record<keyof FormData, string>> = {
  fullName:             'Full Name',
  nicPassportNo:        'NIC / Passport No.',
  dateOfBirth:          'Date of Birth',
  nationality:          'Nationality',
  maritalStatus:        'Marital Status',
  permanentAddress:     'Permanent Address',
  mobileNo:             'Mobile No.',
  email:                'Email Address',
  occupation:           'Occupation',
  employerBusinessName: 'Employer / Business Name',
  businessAddress:      'Business Address',
  monthlyIncome:        'Monthly Income',
  sourceOfFunds:        'Source of Funds',
  nokName:              'Next of Kin – Full Name',
  nokRelationship:      'Next of Kin – Relationship',
  nokContactNo:         'Next of Kin – Contact No.',
  projectName:          'Project Name',
  parcelLotNo:          'Parcel / Lot No.',
  unitType:             'Unit Type',
  grossFloorArea:       'Gross Floor Area',
  listedSellingPrice:   'Listed Selling Price',
}

// ── Parcel/Lot No. auto-formatter: ##/AAA/##/<anything> ───────────────────
function formatParcelLotNo(raw: string): string {
  const chars = raw.replace(/\//g, '')
  let result = ''
  let i = 0

  const seg1 = chars.slice(i).replace(/\D/g, '').slice(0, 2)
  result += seg1
  i += seg1.length
  if (i < chars.length || seg1.length === 2) {
    if (seg1.length === 2) result += '/'
    else return result
  } else return result

  const seg2 = chars.slice(i).replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
  result += seg2
  i += seg2.length
  if (i < chars.length || seg2.length === 3) {
    if (seg2.length === 3) result += '/'
    else return result
  } else return result

  const seg3 = chars.slice(i).replace(/\D/g, '').slice(0, 2)
  result += seg3
  i += seg3.length
  if (i < chars.length || seg3.length === 2) {
    if (seg3.length === 2) result += '/'
    else return result
  } else return result

  result += chars.slice(i)
  return result
}

const STEPS = [
  { label: 'Customer Details',    icon: Users },
  { label: 'Property & Payment',  icon: Building },
  { label: 'Agreement & Extras',  icon: FileCheck },
  { label: 'Review & Generate',   icon: Download },
]

function FieldGroup({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-4">{children}</div>
}
function Field({ label, error, required, children, full }: { label: string; error?: string; required?: boolean; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <Label>{label}{required && <span className="text-red-500 ml-0.5">*</span>}</Label>
      <div className="mt-1">{children}</div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

function ReviewSection({ title, items }: { title: string; items: [string, any][] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-1 mb-2">{title}</h4>
      <dl className="space-y-1.5">
        {items.map(([k, v]) => (
          <div key={k} className="flex justify-between text-sm">
            <dt className="text-slate-500">{k}</dt>
            <dd className="font-medium text-slate-800 text-right">{v || '—'}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function DocumentGeneratorPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ customerId: string; fileRef: string } | null>(null)
  const [generating, setGenerating] = useState(false)
  const [showCo, setShowCo] = useState(false)
  const [warnFields, setWarnFields] = useState<string[]>([])
  const [pendingData, setPendingData] = useState<FormData | null>(null)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { paymentMethod: 'SMART_PAYMENT_PLAN', discountAmount: '0', hasCoApplicant: false, pct10Mode: 'date', pct20Mode: 'date', bal70Mode: 'date', inst2Mode: 'manual', inst3Mode: 'manual', inst4Mode: 'manual' },
  })

  const lsp        = parseFloat(watch('listedSellingPrice') || '0')
  const discount   = parseFloat(watch('discountAmount') || '0')
  const nsp        = lsp - discount
  const resDate    = watch('reservationDate')
  const pm         = watch('paymentMethod')
  const discountPct = lsp > 0 ? ((discount / lsp) * 100).toFixed(2) : '0.00'
  const ceoRequired = discount > 1000000

  const p10Date = resDate ? addDays(new Date(resDate), 30).toISOString().split('T')[0] : ''
  const p20Date = resDate ? addDays(new Date(resDate), 90).toISOString().split('T')[0] : ''

  async function nextStep() {
    setStep(s => s + 1)
  }

  async function onSubmit(data: FormData) {
    const blank = (Object.keys(REQUIRED_FIELD_LABELS) as (keyof FormData)[])
      .filter(k => {
        const v = data[k]
        return v === undefined || v === null || String(v).trim() === ''
      })
      .map(k => REQUIRED_FIELD_LABELS[k]!)

    if (blank.length > 0) {
      setPendingData(data)
      setWarnFields(blank)
      return
    }

    await doSubmit(data)
  }

  async function doSubmit(data: FormData) {
    setSubmitting(true)
    try {
      const payload = {
        ...data,
        listedSellingPrice:  parseFloat(data.listedSellingPrice || '0') || 0,
        discountAmount:      parseFloat(data.discountAmount || '0') || 0,
        netSellingPrice:     nsp,
        reservationAmount:   data.reservationAmount ? parseFloat(data.reservationAmount) || 0 : undefined,
        payment10PctDueDate: data.pct10Mode === 'date' ? (data.payment10PctDueDate || p10Date || undefined) : undefined,
        payment20PctDueDate: data.pct20Mode === 'date' ? (data.payment20PctDueDate || p20Date || undefined) : undefined,
        bal70Date:           data.bal70Mode === 'date' ? (data.bal70Date || undefined) : undefined,
        pct10Mode:           data.pct10Mode ?? 'date',
        pct20Mode:           data.pct20Mode ?? 'date',
        bal70Mode:           data.bal70Mode ?? 'date',
        paymentMethod:       data.paymentMethod ?? 'SMART_PAYMENT_PLAN',
        createdById:         user!.id,
        inst2Mode:  data.inst2Mode  ?? 'manual',
        inst3Mode:  data.inst3Mode  ?? 'manual',
        inst4Mode:  data.inst4Mode  ?? 'manual',
      }
      const res = await api.createCustomer(payload)
      if (res.success) {
        setResult({ customerId: res.data.id, fileRef: res.data.fileReferenceNo })
        setStep(4)
      } else {
        alert('Error: ' + res.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  function handleWarnProceed() {
    const data = pendingData!
    setWarnFields([])
    setPendingData(null)
    doSubmit(data)
  }

  function handleWarnBack() {
    setWarnFields([])
    setPendingData(null)
  }

  async function generateDocuments() {
    if (!result) return
    setGenerating(true)
    const res = await api.generateDocuments(result.customerId)
    setGenerating(false)
    if (res.success) {
      alert('Document package downloaded successfully!')
    } else if (res.message !== 'Cancelled') {
      alert('Error generating documents: ' + res.message)
    }
  }

  return (
    <>
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Steps */}
      <Card>
        <CardContent className="pt-5 pb-4">
          <div className="flex items-center">
            {STEPS.map((s, i) => (
              <React.Fragment key={s.label}>
                <div className="flex items-center gap-2">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    i < step    ? 'bg-green-500 text-white' :
                    i === step  ? 'bg-gold-500 text-white shadow-lg' :
                    'bg-slate-200 text-slate-500'
                  }`}>
                    {i < step ? <CheckCircle className="h-4 w-4" /> : i + 1}
                  </div>
                  <span className={`text-sm font-medium ${i === step ? 'text-slate-800' : 'text-slate-400'}`}>{s.label}</span>
                </div>
                {i < STEPS.length - 1 && <div className={`flex-1 h-px mx-3 ${i < step ? 'bg-green-400' : 'bg-slate-200'}`} />}
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* ── STEP 0: Customer Details ───────────────────────────────────── */}
        {step === 0 && (
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Users className="h-4 w-4 text-gold-500" />Personal Details</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <FieldGroup>
                  <Field label="Full Name (as per NIC/Passport)" required error={errors.fullName?.message}>
                    <Input {...register('fullName')} placeholder="e.g. Nimal Perera" />
                  </Field>
                  <Field label="NIC / Passport No." required error={errors.nicPassportNo?.message}>
                    <Input {...register('nicPassportNo')} placeholder="e.g. 910123456V" />
                  </Field>
                  <Field label="Date of Birth" required error={errors.dateOfBirth?.message}>
                    <Input type="date" {...register('dateOfBirth')} />
                  </Field>
                  <Field label="Nationality" required error={errors.nationality?.message}>
                    <Input {...register('nationality')} placeholder="e.g. Sri Lankan" />
                  </Field>
                  <Field label="Marital Status" required error={errors.maritalStatus?.message}>
                    <Select onValueChange={v => setValue('maritalStatus', v)}>
                      <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Single">Single</SelectItem>
                        <SelectItem value="Married">Married</SelectItem>
                        <SelectItem value="Divorced">Divorced</SelectItem>
                        <SelectItem value="Widowed">Widowed</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Mobile No." required error={errors.mobileNo?.message}>
                    <Input {...register('mobileNo')} placeholder="e.g. 077 123 4567" />
                  </Field>
                  <Field label="Permanent Address" required error={errors.permanentAddress?.message} full>
                    <Input {...register('permanentAddress')} placeholder="Full permanent address" />
                  </Field>
                  <Field label="Correspondence Address (if different)" error={errors.correspondenceAddress?.message} full>
                    <Input {...register('correspondenceAddress')} placeholder="Leave blank if same as above" />
                  </Field>
                  <Field label="Email Address" required error={errors.email?.message} full>
                    <Input type="email" {...register('email')} placeholder="email@example.com" />
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Building className="h-4 w-4 text-gold-500" />Employment / Income Details</CardTitle></CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field label="Occupation" required error={errors.occupation?.message}>
                    <Input {...register('occupation')} placeholder="e.g. Engineer" />
                  </Field>
                  <Field label="Employer / Business Name" required error={errors.employerBusinessName?.message}>
                    <Input {...register('employerBusinessName')} placeholder="e.g. ABC Holdings" />
                  </Field>
                  <Field label="Business Address" required error={errors.businessAddress?.message} full>
                    <Input {...register('businessAddress')} placeholder="Business address" />
                  </Field>
                  <Field label="Monthly Income (approx.)" required error={errors.monthlyIncome?.message}>
                    <Input {...register('monthlyIncome')} placeholder="e.g. LKR 150,000" />
                  </Field>
                  <Field label="Source of Funds" required error={errors.sourceOfFunds?.message}>
                    <Input {...register('sourceOfFunds')} placeholder="e.g. Salary, Business Income" />
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Users className="h-4 w-4 text-gold-500" />Next of Kin / Emergency Contact</CardTitle></CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field label="Full Name" required error={errors.nokName?.message}>
                    <Input {...register('nokName')} placeholder="Next of kin name" />
                  </Field>
                  <Field label="Relationship" required error={errors.nokRelationship?.message}>
                    <Input {...register('nokRelationship')} placeholder="e.g. Spouse, Parent" />
                  </Field>
                  <Field label="Contact No." required error={errors.nokContactNo?.message}>
                    <Input {...register('nokContactNo')} placeholder="Contact number" />
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>

            {/* Co-Applicant Toggle */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2"><Users className="h-4 w-4 text-gold-500" />Co-Applicant Details</CardTitle>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showCo} onChange={e => setShowCo(e.target.checked)} className="rounded accent-gold-500" />
                    <span className="text-sm text-slate-600">Include Co-Applicant</span>
                  </label>
                </div>
              </CardHeader>
              {showCo && (
                <CardContent>
                  <FieldGroup>
                    <Field label="Full Name"><Input {...register('coApplicantFullName')} /></Field>
                    <Field label="NIC / Passport No."><Input {...register('coApplicantNic')} /></Field>
                    <Field label="Date of Birth"><Input type="date" {...register('coApplicantDob')} /></Field>
                    <Field label="Nationality"><Input {...register('coApplicantNationality')} /></Field>
                    <Field label="Residential Address" full><Input {...register('coApplicantAddress')} /></Field>
                    <Field label="Contact No."><Input {...register('coApplicantContactNo')} /></Field>
                    <Field label="Email Address"><Input type="email" {...register('coApplicantEmail')} /></Field>
                    <Field label="Occupation / Employer"><Input {...register('coApplicantOccupation')} /></Field>
                  </FieldGroup>
                </CardContent>
              )}
            </Card>
          </div>
        )}

        {/* ── STEP 1: Property & Payment ─────────────────────────────────── */}
        {step === 1 && (
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Building className="h-4 w-4 text-gold-500" />Project / Unit Details</CardTitle></CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field label="Project Name" required error={errors.projectName?.message}>
                    <Input {...register('projectName')} placeholder="e.g. NovaNest Tower" />
                  </Field>
                  <Field label="Parcel / Lot No." required error={errors.parcelLotNo?.message}>
                    <Input
                      value={watch('parcelLotNo') ?? ''}
                      onChange={e => setValue('parcelLotNo', formatParcelLotNo(e.target.value))}
                      placeholder="e.g. 01/ABC/02/204"
                      maxLength={30}
                    />
                  </Field>
                  <Field label="Unit Type" required error={errors.unitType?.message}>
                    <Select onValueChange={v => setValue('unitType', v)} value={watch('unitType') ?? ''}>
                      <SelectTrigger><SelectValue placeholder="Select unit type..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="THB-C1">THB-C1</SelectItem>
                        <SelectItem value="THB-C2">THB-C2</SelectItem>
                        <SelectItem value="THB-C3">THB-C3</SelectItem>
                        <SelectItem value="THB-D">THB-D</SelectItem>
                        <SelectItem value="TWB-A">TWB-A</SelectItem>
                        <SelectItem value="TWB-B">TWB-B</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Gross Floor Area (Approx. sq.ft)" required error={errors.grossFloorArea?.message}>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number" min="0" placeholder="e.g. 850"
                        value={watch('grossFloorArea')?.replace(/[^0-9.]/g, '') ?? ''}
                        onChange={e => setValue('grossFloorArea', e.target.value ? e.target.value : '')}
                        className="flex-1"
                      />
                      <span className="text-sm text-slate-500 whitespace-nowrap">sq.ft (Approx.)</span>
                    </div>
                  </Field>
                  <Field label="Listed Selling Price (LKR)" required error={errors.listedSellingPrice?.message}>
                    <Input type="number" {...register('listedSellingPrice')} placeholder="e.g. 50000000" />
                  </Field>
                  <Field label="Discount Amount (LKR)" error={errors.discountAmount?.message}>
                    <Input type="number" {...register('discountAmount')} placeholder="0" />
                  </Field>
                </FieldGroup>

                {/* Price Summary */}
                <div className="mt-4 bg-slate-50 rounded-lg p-4 grid grid-cols-3 gap-4">
                  <div><p className="text-xs text-slate-500">Listed Price</p><p className="font-semibold text-slate-700">LKR {formatCurrency(lsp)}</p></div>
                  <div>
                    <p className="text-xs text-slate-500">Discount ({discountPct}%)</p>
                    <p className="font-semibold text-red-500">- LKR {formatCurrency(discount)}</p>
                    {ceoRequired && (
                      <div className="flex items-center gap-1 mt-1">
                        <AlertTriangle className="h-3 w-3 text-amber-500" />
                        <span className="text-[10px] text-amber-600 font-medium">CEO approval required</span>
                      </div>
                    )}
                  </div>
                  <div><p className="text-xs text-slate-500">Net Selling Price</p><p className="font-bold text-green-600 text-lg">LKR {formatCurrency(nsp)}</p></div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-gold-500" />Payment Plan</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'SMART_PAYMENT_PLAN',         label: 'Smart Payment Plan' },
                    { value: 'INTEREST_FREE_PAYMENT_PLAN', label: 'Interest-Free Payment Plan' },
                    { value: 'HYBRID_PAYMENT_PLAN',        label: 'Hybrid Payment Plan' },
                    { value: 'INVESTMENT_PLAN',            label: 'Investment Plan' },
                  ].map(opt => (
                    <label key={opt.value} className={`flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${pm === opt.value ? 'border-gold-500 bg-gold-50' : 'border-slate-200 hover:border-slate-300'}`}>
                      <input type="radio" value={opt.value} {...register('paymentMethod')} className="accent-gold-500" />
                      <span className="text-sm font-medium">{opt.label}</span>
                    </label>
                  ))}
                </div>

                <FieldGroup>
                  <Field label="Reservation Amount (LKR)">
                    <Input type="number" {...register('reservationAmount')} placeholder="Reservation amount" />
                  </Field>
                  <Field label="Reservation Date">
                    <Input type="date" {...register('reservationDate')} />
                  </Field>
                </FieldGroup>

                {/* Per-instalment schedule controls */}
                <div className="space-y-3">
                  {([
                    { label: '10% Payment Due (within 30 days)', modeKey: 'pct10Mode', dateKey: 'payment10PctDueDate', autoDate: p10Date },
                    { label: '20% Payment Due (within 90 days)', modeKey: 'pct20Mode', dateKey: 'payment20PctDueDate', autoDate: p20Date },
                    { label: 'Balance 70% – Per Approved Schedule', modeKey: 'bal70Mode', dateKey: 'bal70Date', autoDate: '' },
                  ] as { label: string; modeKey: 'pct10Mode' | 'pct20Mode' | 'bal70Mode'; dateKey: 'payment10PctDueDate' | 'payment20PctDueDate' | 'bal70Date'; autoDate: string }[]).map(({ label, modeKey, dateKey, autoDate }) => (
                    <div key={modeKey} className="rounded-lg border border-slate-200 p-3 space-y-2">
                      <p className="text-sm font-medium text-slate-700">{label}</p>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="radio" value="date" checked={watch(modeKey) === 'date'} onChange={() => setValue(modeKey, 'date')} className="accent-gold-500" />
                          <span className="text-sm">Specify Date</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="radio" value="plan_attached" checked={watch(modeKey) === 'plan_attached'} onChange={() => setValue(modeKey, 'plan_attached')} className="accent-gold-500" />
                          <span className="text-sm">Payment Plan Attached</span>
                        </label>
                      </div>
                      {watch(modeKey) === 'date' && (
                        <Input
                          type="date"
                          value={watch(dateKey) ?? autoDate ?? ''}
                          onChange={e => setValue(dateKey, e.target.value)}
                        />
                      )}
                      {watch(modeKey) === 'plan_attached' && (
                        <p className="text-xs text-slate-500 italic">Will print as "As per Payment Plan Attached" in the document.</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── STEP 2: Agreement & Extras ────────────────────────────────── */}
        {step === 2 && (
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><FileCheck className="h-4 w-4 text-gold-500" />Agreement & Additional Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FieldGroup>
                <Field label="S&P Agreement No.">
                  <Input {...register('spAgreementNo')} placeholder="e.g. SP-2026-001" />
                </Field>
                <Field label="Date of Agreement">
                  <Input type="date" {...register('dateOfAgreement')} />
                </Field>
                {discount > 0 && (
                  <Field label="Discount Form Reference No." full>
                    <Input {...register('discountFormNo')} placeholder="e.g. NN-CR-FM-004-001" />
                  </Field>
                )}
                <Field label="Special Instructions / Remarks" full>
                  <Textarea {...register('specialInstructions')} rows={4} placeholder="Any special instructions for the instruction sheet..." />
                </Field>

                {/* ── Instruction Sheet — Payment Schedule overrides ──── */}
                <div className="col-span-2 space-y-2">
                  <p className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-1">Instruction Sheet — Payment Schedule</p>
                  {([
                    { no: 2, label: '10% – within 30 days of reservation', modeKey: 'inst2Mode', amtKey: 'inst2Amount', dateKey: 'inst2Date' },
                    { no: 3, label: '20% – within 90 days of reservation', modeKey: 'inst3Mode', amtKey: 'inst3Amount', dateKey: 'inst3Date' },
                    { no: 4, label: 'Balance 70% – per approved schedule',  modeKey: 'inst4Mode', amtKey: 'inst4Amount', dateKey: 'inst4Date' },
                  ] as { no: number; label: string; modeKey: 'inst2Mode'|'inst3Mode'|'inst4Mode'; amtKey: 'inst2Amount'|'inst3Amount'|'inst4Amount'; dateKey: 'inst2Date'|'inst3Date'|'inst4Date' }[]).map(({ no, label, modeKey, amtKey, dateKey }) => (
                    <div key={no} className="rounded-lg border border-slate-200 p-3 space-y-2">
                      <p className="text-xs font-medium text-slate-600">{no}. {label}</p>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="radio" value="manual" checked={watch(modeKey) !== 'schedule_attached'} onChange={() => setValue(modeKey, 'manual')} className="accent-gold-500" />
                          <span className="text-sm">Manual Entry</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="radio" value="schedule_attached" checked={watch(modeKey) === 'schedule_attached'} onChange={() => setValue(modeKey, 'schedule_attached')} className="accent-gold-500" />
                          <span className="text-sm">Payment Schedule Attached</span>
                        </label>
                      </div>
                      {watch(modeKey) !== 'schedule_attached' && (
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-xs text-slate-500">Amount (LKR) — leave blank to auto-calculate</Label>
                            <Input type="number" min="0" placeholder="e.g. 5000000" {...register(amtKey)} className="mt-1" />
                          </div>
                          <div>
                            <Label className="text-xs text-slate-500">Due Date — leave blank to use reservation schedule</Label>
                            <Input type="date" {...register(dateKey)} className="mt-1" />
                          </div>
                        </div>
                      )}
                      {watch(modeKey) === 'schedule_attached' && (
                        <p className="text-xs text-slate-500 italic">Will print "As per Payment Schedule Attached" in Amount and Due Date columns.</p>
                      )}
                    </div>
                  ))}
                </div>
                <Field label="Additional Terms — Heading" full>
                  <Input {...register('additionalTermsHeading')} placeholder="e.g. Special Conditions, Additional Covenants..." />
                </Field>
                <Field label="Additional Terms — Details" full>
                  <Textarea {...register('additionalTermsContent')} rows={5} placeholder="Enter the additional terms to be printed at the bottom of the Legal Acknowledgment & Reservation Terms page." />
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>
        )}

        {/* ── STEP 3: Review & Generate ─────────────────────────────────── */}
        {step === 3 && (
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Review All Information</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <ReviewSection title="Personal Details" items={[
                    ['Full Name',      watch('fullName')],
                    ['NIC/Passport',   watch('nicPassportNo')],
                    ['Date of Birth',  watch('dateOfBirth')],
                    ['Nationality',    watch('nationality')],
                    ['Marital Status', watch('maritalStatus')],
                    ['Mobile No.',     watch('mobileNo')],
                    ['Email',          watch('email')],
                  ]} />
                  <ReviewSection title="Property Details" items={[
                    ['Project',        watch('projectName')],
                    ['Parcel/Lot No.', watch('parcelLotNo')],
                    ['Type',           watch('unitType')],
                    ['Floor Area',     watch('grossFloorArea')],
                    ['Listed Price',   `LKR ${formatCurrency(lsp)}`],
                    ['Discount',       discount > 0 ? `LKR ${formatCurrency(discount)}` : 'None'],
                    ['Net Price',      `LKR ${formatCurrency(nsp)}`],
                    ['Payment Plan',   watch('paymentMethod')],
                  ]} />
                </div>
                {ceoRequired && (
                  <div className="mt-4 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
                    <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                    <p className="text-sm text-amber-700">Discount exceeds LKR 1,000,000. CEO approval is required on the Discount Approval Form.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Forms to be Generated</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    { no: 'NN-CR-FM-001', name: 'Customer Master File Document Checklist', always: true },
                    { no: 'NN-CR-FM-002', name: 'KYC Customer Information Form', always: true },
                    { no: 'NN-CR-FM-003', name: 'Sales Application Form', always: true },
                    { no: 'NN-CR-FM-004', name: 'Discount Approval Form', always: false, condition: discount > 0 },
                    { no: 'NN-CR-FM-005', name: 'Instruction Sheet', always: true },
                  ].map(f => (
                    <div key={f.no} className={`flex items-center gap-3 p-3 rounded-lg ${(f.always || f.condition) ? 'bg-green-50 border border-green-200' : 'bg-slate-50 border border-slate-200 opacity-50'}`}>
                      <CheckCircle className={`h-4 w-4 ${(f.always || f.condition) ? 'text-green-500' : 'text-slate-300'}`} />
                      <span className="text-xs font-mono text-slate-500">{f.no}</span>
                      <span className="text-sm font-medium text-slate-700">{f.name}</span>
                      {!f.always && !f.condition && <Badge variant="outline" className="ml-auto text-xs">Skipped — no discount</Badge>}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── STEP 4: Success ───────────────────────────────────────────── */}
        {step === 4 && result && (
          <Card>
            <CardContent className="py-12 flex flex-col items-center gap-5">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-9 w-9 text-green-500" />
              </div>
              <div className="text-center">
                <h3 className="text-xl font-bold text-slate-800">Customer Record Created!</h3>
                <p className="text-slate-500 mt-1">File Reference: <span className="font-mono font-semibold text-gold-600">{result.fileRef}</span></p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <Button onClick={generateDocuments} disabled={generating} className="gap-2">
                  <Download className="h-4 w-4" />
                  {generating ? 'Generating PDF...' : 'Download as PDF'}
                </Button>
                <Button variant="outline" onClick={() => navigate('/customers')}>
                  View All Customers
                </Button>
                <Button variant="ghost" onClick={() => { setStep(0); setResult(null) }}>
                  New Customer
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ── Navigation ───────────────────────────────────────────────── */}
        {step < 4 && (
          <div className="flex justify-between pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(s => s - 1)} disabled={step === 0}>
              Back
            </Button>
            {step < 3 ? (
              <Button type="button" onClick={nextStep} className="gap-1">
                Continue <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={submitting} className="gap-1">
                {submitting ? 'Saving...' : 'Save & Proceed'} <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </form>
    </div>

    {/* ── Blank-fields warning dialog ───────────────────────────────────── */}
    <Dialog open={warnFields.length > 0} onOpenChange={open => { if (!open) handleWarnBack() }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            Required Fields Are Empty
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <p className="text-sm text-slate-600">
            The following fields marked with <span className="text-red-500 font-semibold">*</span> have been left blank.
            The generated forms will contain empty spaces where this information should appear.
          </p>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 max-h-56 overflow-y-auto">
            <ul className="space-y-1">
              {warnFields.map(label => (
                <li key={label} className="flex items-center gap-2 text-sm text-amber-800">
                  <span className="text-red-500 font-bold text-xs">*</span>
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm font-medium text-slate-700">
            Do you want to proceed and generate the forms with the missing information?
          </p>
          <div className="flex justify-end gap-3 pt-1">
            <Button variant="outline" onClick={handleWarnBack}>
              Go Back &amp; Fill In
            </Button>
            <Button
              onClick={handleWarnProceed}
              disabled={submitting}
              className="bg-amber-500 hover:bg-amber-600 text-white gap-2"
            >
              <AlertTriangle className="h-4 w-4" />
              {submitting ? 'Saving...' : 'Proceed Anyway'}
            </Button>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
    </>
  )
}
