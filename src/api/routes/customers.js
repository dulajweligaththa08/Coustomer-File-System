import { Router } from 'express'
import { getDb }   from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

const CHECKLIST_ITEMS = [
  { itemNo: 1,  document: 'Signed Sales Application',                                          applicableTo: 'All customers' },
  { itemNo: 2,  document: 'Customer Information / KYC Form',                                   applicableTo: 'All customers' },
  { itemNo: 3,  document: 'Copy of Customer NIC / Passport',                                   applicableTo: 'All customers' },
  { itemNo: 4,  document: 'Power of Attorney (if applicable)',                                  applicableTo: 'Where applicable' },
  { itemNo: 5,  document: 'Customer Transfer Form (CTF) - Sales to CS handover',               applicableTo: 'All customers' },
  { itemNo: 6,  document: 'Extra Work Request Form',                                            applicableTo: 'Where applicable' },
  { itemNo: 7,  document: 'Sales and Purchase Agreement (signed)',                              applicableTo: 'All customers' },
  { itemNo: 8,  document: 'Instruction Sheet',                                                  applicableTo: 'All customers' },
  { itemNo: 9,  document: 'Discount Approval Form / Memo',                                     applicableTo: 'Where discount given' },
  { itemNo: 10, document: 'Deed of Transfer (draft & final / registered)',                     applicableTo: 'All customers' },
  { itemNo: 11, document: 'Deed of Assignment',                                                 applicableTo: 'As Applicable' },
  { itemNo: 12, document: 'Proof of income / salary slips (last 6 months)',                    applicableTo: 'Loan customers' },
  { itemNo: 13, document: 'Business registration cert. / tax slips / audited F/S',            applicableTo: 'Self-employed' },
  { itemNo: 14, document: 'Bank statements (last 6 months)',                                   applicableTo: 'Loan customers' },
  { itemNo: 15, document: 'Bank Offer Letter',                                                  applicableTo: 'Loan customers' },
  { itemNo: 16, document: 'Copies of payment / loan disbursement receipts',                    applicableTo: 'All customers' },
  { itemNo: 17, document: 'Specification Sheet',                                                applicableTo: 'All customers' },
  { itemNo: 18, document: 'Survey Plan',                                                        applicableTo: 'All customers' },
  { itemNo: 19, document: 'Building Plan/Apartment Layout',                                    applicableTo: 'All customers' },
  { itemNo: 20, document: 'Non-Vesting Certificate & Street Line Certificate',                 applicableTo: 'All customers' },
  { itemNo: 21, document: 'Certificate of Conformity Copy',                                    applicableTo: 'All customers' },
  { itemNo: 22, document: 'As-Built Drawings',                                                  applicableTo: 'All customers' },
  { itemNo: 23, document: 'Inventory List with Warranties & Guarantees',                       applicableTo: 'All customers' },
  { itemNo: 24, document: 'Handing-Over Sheet (signed confirmation)',                          applicableTo: 'All customers' },
  { itemNo: 25, document: 'Snag Rectification Sheet',                                          applicableTo: 'All customers' },
  { itemNo: 26, document: 'Copies of letters & emails sent / received',                        applicableTo: 'All customers' },
  { itemNo: 27, document: 'Progress Report',                                                    applicableTo: 'All customers' },
  { itemNo: 28, document: 'Customer Complaint Log / Correspondence',                           applicableTo: 'Where applicable' },
  { itemNo: 29, document: 'Payment Plan',                                                       applicableTo: 'All customers' },
]

function generateFileRef() {
  const year = new Date().getFullYear()
  const rand = Math.floor(Math.random() * 9000) + 1000
  return `NN-${year}-${rand}`
}

const toDate = (val) => {
  if (!val) return null
  const d = new Date(val)
  return isNaN(d.getTime()) ? null : d
}
const str  = (val) => (val == null ? '' : String(val))
const ostr = (val) => (val && String(val).trim() !== '' ? String(val) : null)

// GET /api/customers
router.get('/', async (req, res) => {
  try {
    const db    = getDb()
    const search = req.query.search
    const where  = search ? {
      OR: [
        { fullName:        { contains: search, mode: 'insensitive' } },
        { nicPassportNo:   { contains: search, mode: 'insensitive' } },
        { projectName:     { contains: search, mode: 'insensitive' } },
        { fileReferenceNo: { contains: search, mode: 'insensitive' } },
      ],
    } : {}
    const customers = await db.customer.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { createdBy: { select: { fullName: true } }, generatedFiles: true },
    })
    res.json({ success: true, data: customers })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

// GET /api/customers/:id
router.get('/:id', async (req, res) => {
  try {
    const db       = getDb()
    const customer = await db.customer.findUnique({
      where:   { id: req.params.id },
      include: { checklist: { orderBy: { itemNo: 'asc' } }, createdBy: { select: { fullName: true } }, generatedFiles: true },
    })
    res.json({ success: true, data: customer })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

// POST /api/customers
router.post('/', async (req, res) => {
  try {
    const db      = getDb()
    const data    = req.body
    const fileRef = data.fileReferenceNo || generateFileRef()

    const customer = await db.customer.create({
      data: {
        fileReferenceNo:        fileRef,
        fullName:               str(data.fullName),
        nicPassportNo:          str(data.nicPassportNo),
        dateOfBirth:            toDate(data.dateOfBirth) ?? new Date(0),
        nationality:            str(data.nationality),
        maritalStatus:          str(data.maritalStatus),
        permanentAddress:       str(data.permanentAddress),
        correspondenceAddress:  ostr(data.correspondenceAddress),
        mobileNo:               str(data.mobileNo),
        email:                  str(data.email),
        occupation:             str(data.occupation),
        employerBusinessName:   str(data.employerBusinessName),
        businessAddress:        str(data.businessAddress),
        monthlyIncome:          str(data.monthlyIncome),
        sourceOfFunds:          str(data.sourceOfFunds),
        nokName:                str(data.nokName),
        nokRelationship:        str(data.nokRelationship),
        nokContactNo:           str(data.nokContactNo),
        coApplicantFullName:    ostr(data.coApplicantFullName),
        coApplicantNic:         ostr(data.coApplicantNic),
        coApplicantDob:         toDate(data.coApplicantDob),
        coApplicantNationality: ostr(data.coApplicantNationality),
        coApplicantAddress:     ostr(data.coApplicantAddress),
        coApplicantContactNo:   ostr(data.coApplicantContactNo),
        coApplicantEmail:       ostr(data.coApplicantEmail),
        coApplicantOccupation:  ostr(data.coApplicantOccupation),
        projectName:            str(data.projectName),
        parcelLotNo:            str(data.parcelLotNo),
        unitType:               str(data.unitType),
        grossFloorArea:         str(data.grossFloorArea),
        listedSellingPrice:     parseFloat(data.listedSellingPrice) || 0,
        discountAmount:         parseFloat(data.discountAmount)     || 0,
        netSellingPrice:        parseFloat(data.netSellingPrice)    || 0,
        paymentMethod:          data.paymentMethod || 'SMART_PAYMENT_PLAN',
        reservationAmount:      parseFloat(data.reservationAmount)  || null,
        reservationDate:        toDate(data.reservationDate),
        payment10PctDueDate:    toDate(data.payment10PctDueDate),
        payment20PctDueDate:    toDate(data.payment20PctDueDate),
        pct10Mode:              ostr(data.pct10Mode) || 'date',
        pct20Mode:              ostr(data.pct20Mode) || 'date',
        bal70Mode:              ostr(data.bal70Mode) || 'date',
        bal70Date:              toDate(data.bal70Date),
        financialInstitution:   ostr(data.financialInstitution),
        loanAmountApproved:     parseFloat(data.loanAmountApproved) || null,
        spAgreementNo:          ostr(data.spAgreementNo),
        dateOfAgreement:        toDate(data.dateOfAgreement),
        discountFormNo:         ostr(data.discountFormNo),
        specialInstructions:    ostr(data.specialInstructions),
        additionalTermsHeading: ostr(data.additionalTermsHeading),
        additionalTermsContent: ostr(data.additionalTermsContent),
        inst2Mode:              ostr(data.inst2Mode) || 'manual',
        inst2Amount:            parseFloat(data.inst2Amount) || null,
        inst2Date:              toDate(data.inst2Date),
        inst3Mode:              ostr(data.inst3Mode) || 'manual',
        inst3Amount:            parseFloat(data.inst3Amount) || null,
        inst3Date:              toDate(data.inst3Date),
        inst4Mode:              ostr(data.inst4Mode) || 'manual',
        inst4Amount:            parseFloat(data.inst4Amount) || null,
        inst4Date:              toDate(data.inst4Date),
        createdById:            data.createdById,
        checklist: {
          create: CHECKLIST_ITEMS.map(item => ({
            itemNo:       item.itemNo,
            document:     item.document,
            applicableTo: item.applicableTo,
            received:     false,
          })),
        },
      },
      include: { checklist: true },
    })

    await db.auditLog.create({
      data: { userId: data.createdById, customerId: customer.id, action: 'CUSTOMER_CREATED', details: `Customer file created for ${customer.fullName || fileRef}` },
    })

    res.json({ success: true, data: customer })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

// PATCH /api/customers/:id
router.patch('/:id', async (req, res) => {
  try {
    const db  = getDb()
    const { id } = req.params
    const { createdById, ...updateData } = req.body

    const dateFields = ['dateOfBirth','coApplicantDob','reservationDate','payment10PctDueDate',
                        'payment20PctDueDate','dateOfAgreement','bal70Date','inst2Date','inst3Date','inst4Date']
    dateFields.forEach(f => { if (updateData[f]) updateData[f] = new Date(updateData[f]) })

    const numFields = ['listedSellingPrice','discountAmount','netSellingPrice',
                       'reservationAmount','loanAmountApproved','inst2Amount','inst3Amount','inst4Amount']
    numFields.forEach(f => { if (updateData[f] !== undefined) updateData[f] = parseFloat(updateData[f]) || 0 })

    delete updateData.checklist
    delete updateData.createdBy
    delete updateData.generatedFiles

    const customer = await db.customer.update({ where: { id }, data: updateData })
    await db.auditLog.create({
      data: { userId: req.user.userId, customerId: id, action: 'CUSTOMER_UPDATED', details: `Customer record updated for ${customer.fullName}` },
    })
    res.json({ success: true, data: customer })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

// DELETE /api/customers/:id
router.delete('/:id', async (req, res) => {
  try {
    const db = getDb()
    await db.customer.delete({ where: { id: req.params.id } })
    res.json({ success: true })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

// PATCH /api/customers/:id/checklist
router.patch('/:id/checklist', async (req, res) => {
  try {
    const db = getDb()
    const { itemNo, received, dateReceived } = req.body
    const customerId = req.params.id

    const item = await db.checklistItem.findFirst({ where: { customerId, itemNo } })
    if (!item) return res.json({ success: false, message: 'Item not found' })

    const updated = await db.checklistItem.update({
      where: { id: item.id },
      data:  { received, dateReceived: dateReceived ? new Date(dateReceived) : null },
    })
    await db.auditLog.create({
      data: { userId: req.user.userId, customerId, action: 'CHECKLIST_UPDATED', details: `Item ${itemNo} marked as ${received ? 'received' : 'not received'}` },
    })
    res.json({ success: true, data: updated })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

export default router
