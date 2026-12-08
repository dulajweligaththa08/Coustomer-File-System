export type Role = 'SALES_EXECUTIVE' | 'GM_SALES' | 'ADMINISTRATOR'
export type PaymentPlan =
  | 'SMART_PAYMENT_PLAN'
  | 'INTEREST_FREE_PAYMENT_PLAN'
  | 'HYBRID_PAYMENT_PLAN'
  | 'INVESTMENT_PLAN'

export interface User {
  id: string
  fullName: string
  email: string
  role: Role
  isActive?: boolean
  createdAt?: string
}

export interface ChecklistItem {
  id: string
  customerId: string
  itemNo: number
  document: string
  applicableTo: string
  received: boolean
  dateReceived?: string | null
}

export interface Customer {
  id: string
  fileReferenceNo: string
  fullName: string
  nicPassportNo: string
  dateOfBirth: string
  nationality: string
  maritalStatus: string
  permanentAddress: string
  correspondenceAddress?: string
  mobileNo: string
  email: string
  occupation: string
  employerBusinessName: string
  businessAddress: string
  monthlyIncome: string
  sourceOfFunds: string
  nokName: string
  nokRelationship: string
  nokContactNo: string
  coApplicantFullName?: string
  coApplicantNic?: string
  coApplicantDob?: string
  coApplicantNationality?: string
  coApplicantAddress?: string
  coApplicantContactNo?: string
  coApplicantEmail?: string
  coApplicantOccupation?: string
  projectName: string
  parcelLotNo: string
  unitType: string
  grossFloorArea: string
  listedSellingPrice: number
  discountAmount: number
  netSellingPrice: number
  paymentMethod: PaymentPlan
  reservationAmount?: number
  reservationDate?: string
  payment10PctDueDate?: string
  payment20PctDueDate?: string
  financialInstitution?: string
  loanAmountApproved?: number
  spAgreementNo?: string
  dateOfAgreement?: string
  discountFormNo?: string
  specialInstructions?: string
  additionalTermsHeading?: string
  additionalTermsContent?: string
  createdById: string
  createdBy?: { fullName: string }
  createdAt: string
  updatedAt: string
  checklist?: ChecklistItem[]
  generatedFiles?: GeneratedFile[]
}

export interface GeneratedFile {
  id: string
  customerId: string
  generatedById: string
  generatedBy?: { fullName: string }
  generatedAt: string
  formCount: number
}

export interface AuditLog {
  id: string
  userId: string
  user?: { fullName: string; role: Role }
  customerId?: string
  customer?: { fullName: string; fileReferenceNo: string }
  action: string
  details?: string
  createdAt: string
}

export interface DashboardStats {
  totalCustomers: number
  totalFiles: number
  successRate: number
  recentActivity: AuditLog[]
}
