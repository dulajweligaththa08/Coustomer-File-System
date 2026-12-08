import { createRequire } from 'module'
import { fileURLToPath }  from 'url'
import path               from 'path'
import fs                 from 'fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(date) {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function formatCurrency(amount) {
  if (!amount && amount !== 0) return ''
  return new Intl.NumberFormat('en-LK', { minimumFractionDigits: 2 }).format(amount)
}

function getLogoBase64() {
  try {
    // logo.png sits at webapp/src/api/pdf/logo.png — copy it there from resources/
    const logoPath = path.join(__dirname, 'logo.png')
    if (fs.existsSync(logoPath)) {
      const data = fs.readFileSync(logoPath)
      return `data:image/png;base64,${data.toString('base64')}`
    }
  } catch (_) {}
  return ''
}

function buildHeaderHTML(formNo, formTitle, logoBase64) {
  return `
  <table class="header-table">
    <tr>
      <td class="logo-cell">
        ${logoBase64 ? `<img src="${logoBase64}" alt="NovaNest Logo" class="logo-img"/>` : '<div class="logo-placeholder">NovaNest</div>'}
      </td>
      <td class="title-cell">
        <div class="form-number">${formNo}</div>
        <div class="form-title">${formTitle}</div>
      </td>
      <td class="info-cell">
        <div><strong>Form No.:</strong> ${formNo}</div>
        <div><strong>Rev. No.:</strong> 00</div>
        <div><strong>Issued Date:</strong> 02.09.2026</div>
        <div><strong>Rev. Date:</strong> N/A</div>
      </td>
    </tr>
  </table>`
}

function buildBaseCSS() {
  return `
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: Arial, sans-serif; font-size: 9pt; color: #000; background: #fff; }
    .page { width: 210mm; min-height: 297mm; padding: 15mm 15mm 10mm 15mm; }
    .page-break { page-break-after: always; }

    .header-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; border: 1px solid #000; }
    .header-table td { padding: 6px 8px; vertical-align: middle; }
    .logo-cell { width: 25%; border-right: 1px solid #000; text-align: center; }
    .logo-img { max-height: 60px; max-width: 120px; object-fit: contain; }
    .logo-placeholder { font-size: 14pt; font-weight: bold; color: #C9A84C; }
    .title-cell { width: 45%; text-align: center; border-right: 1px solid #000; }
    .form-number { font-size: 13pt; font-weight: bold; color: #C9A84C; }
    .form-title { font-size: 14pt; font-weight: bold; color: #000; }
    .info-cell { width: 30%; font-size: 8pt; line-height: 1.6; }

    .section-header { background-color: #C9A84C; color: #000; font-weight: bold; font-size: 9pt;
      padding: 5px 8px; margin-top: 10px; margin-bottom: 0; border: 1px solid #000; }

    .data-table { width: 100%; border-collapse: collapse; margin-bottom: 0; }
    .data-table td { border: 1px solid #000; padding: 4px 8px; vertical-align: middle; min-height: 18px; }
    .data-table .label { font-weight: bold; width: 35%; background: #fff; }
    .data-table .value { width: 65%; }

    .checklist-table { width: 100%; border-collapse: collapse; }
    .checklist-table th { background-color: #C9A84C; border: 1px solid #000; padding: 4px 8px;
      font-weight: bold; text-align: left; font-size: 8.5pt; }
    .checklist-table td { border: 1px solid #000; padding: 3px 8px; font-size: 8.5pt; vertical-align: middle; }
    .checklist-table .cat-header td { background-color: #C9A84C; font-weight: bold; font-size: 8.5pt; }
    .checklist-table .col-no { width: 6%; text-align: center; }
    .checklist-table .col-doc { width: 50%; }
    .checklist-table .col-app { width: 22%; }
    .checklist-table .col-recv { width: 11%; text-align: center; }
    .checklist-table .col-date { width: 11%; text-align: center; }

    .payment-table { width: 100%; border-collapse: collapse; }
    .payment-table th { background-color: #C9A84C; border: 1px solid #000; padding: 4px 8px;
      font-weight: bold; font-size: 8.5pt; text-align: left; }
    .payment-table td { border: 1px solid #000; padding: 4px 8px; font-size: 8.5pt; }

    .sig-table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    .sig-table td { border: 1px solid #000; padding: 30px 10px 6px 10px; vertical-align: bottom;
      font-size: 8pt; width: 33.33%; }
    .sig-table .sig-label { font-size: 8pt; }
    .sig-table .sig-date  { font-size: 8pt; margin-top: 4px; }
    .sig-table-2col td { width: 50%; }

    .declaration-text { border: 1px solid #000; padding: 8px; font-size: 8.5pt; line-height: 1.5; margin-bottom: 0; }
    .legal-text { font-size: 8.5pt; line-height: 1.6; margin-bottom: 6px; }

    .checkbox-row { border: 1px solid #000; padding: 6px 10px; display: flex; gap: 40px; align-items: center; }
    .checkbox-item { display: flex; align-items: center; gap: 6px; font-size: 9pt; }
    .checkbox-box { width: 12px; height: 12px; border: 1px solid #000; display: inline-block;
      text-align: center; line-height: 12px; font-size: 9pt; }

    .italic-note { font-style: italic; font-size: 8pt; margin: 6px 0; }

    .top-fields { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
    .top-fields td { border: 1px solid #000; padding: 4px 8px; }
    .top-fields .label { font-weight: bold; width: 35%; }
  </style>`
}

// ─── FM-001: Customer Master File Document Checklist ─────────────────────────
function buildFM001(c, checklist, logoBase64) {
  const catHeaders = {
    1:  'A. SALES &amp; ONBOARDING DOCUMENTS',
    7:  'B. LEGAL &amp; AGREEMENT DOCUMENTS',
    12: 'C. FINANCIAL &amp; LOAN DOCUMENTS (LOAN CUSTOMERS)',
    17: 'D. TECHNICAL &amp; PROPERTY DOCUMENTS',
    23: 'E. HANDOVER DOCUMENTS',
    26: 'F. ONGOING CORRESPONDENCE &amp; RECORDS',
  }
  const rows = checklist.map(item => {
    let catRow = ''
    if (catHeaders[item.itemNo]) {
      catRow = `<tr class="cat-header"><td colspan="5" class="col-doc">${catHeaders[item.itemNo]}</td></tr>`
    }
    return `${catRow}
    <tr>
      <td class="col-no">${item.itemNo}</td>
      <td class="col-doc">${item.document}</td>
      <td class="col-app">${item.applicableTo}</td>
      <td class="col-recv">${item.received ? 'Y' : ''}</td>
      <td class="col-date">${item.dateReceived ? formatDate(item.dateReceived) : ''}</td>
    </tr>`
  }).join('')

  return `
  <div class="page">
    ${buildHeaderHTML('NN-CR-FM-001', 'CUSTOMER MASTER FILE<br>DOCUMENT CHECKLIST', logoBase64)}
    <table class="top-fields" style="margin-bottom:10px;">
      <tr><td class="label">Customer Name</td><td>${c.fullName}</td></tr>
      <tr><td class="label">Project / Unit No.</td><td>${c.projectName} / ${c.parcelLotNo}</td></tr>
      <tr><td class="label">File Reference No.</td><td>${c.fileReferenceNo}</td></tr>
    </table>
    <table class="checklist-table">
      <thead>
        <tr>
          <th class="col-no">No.</th>
          <th class="col-doc">Document</th>
          <th class="col-app">Applicable To</th>
          <th class="col-recv">Received (Y/N)</th>
          <th class="col-date">Date Received</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="italic-note">Note: Items 15-20 are technical/legal documents received from the relevant department and filed by Customer Relations.</p>
    <table class="sig-table sig-table-2col" style="margin-top:14px;">
      <tr>
        <td><div class="sig-label">Compiled by (Customer Relations Officer)</div><div class="sig-date">Date: ______________________</div></td>
        <td><div class="sig-label">Verified by (GM-Sales)</div><div class="sig-date">Date: ______________________</div></td>
      </tr>
    </table>
  </div>`
}

// ─── FM-002: KYC Form ─────────────────────────────────────────────────────────
function buildFM002(c, checklist, logoBase64) {
  const kycDocs = [
    { no: 1, doc: 'Signed Sales Application' },
    { no: 2, doc: 'Copy of NIC / Passport' },
    { no: 3, doc: 'Power of Attorney (if applicable)' },
    { no: 4, doc: 'Proof of Income / Salary Slips (last 6 months) - loan customers' },
    { no: 5, doc: 'Business Registration Certificate / Tax Slips / Audited F/S - self-employed' },
    { no: 6, doc: 'Bank Statements (last 6 months) - loan customers' },
  ]
  const kycRows = kycDocs.map(d => {
    const found = checklist.find(ci => ci.itemNo === d.no)
    return `<tr><td style="text-align:center;">${d.no}</td><td>${d.doc}</td><td style="text-align:center;">${found?.received ? 'Y' : ''}</td></tr>`
  }).join('')

  return `
  <div class="page page-break">
    ${buildHeaderHTML('NN-CR-FM-002', 'KYC FORM', logoBase64)}
    <div class="section-header">PERSONAL DETAILS</div>
    <table class="data-table">
      <tr><td class="label">Full Name (as per NIC/Passport)</td><td class="value">${c.fullName}</td></tr>
      <tr><td class="label">NIC / Passport No.</td><td class="value">${c.nicPassportNo}</td></tr>
      <tr><td class="label">Date of Birth</td><td class="value">${formatDate(c.dateOfBirth)}</td></tr>
      <tr><td class="label">Nationality</td><td class="value">${c.nationality}</td></tr>
      <tr><td class="label">Marital Status</td><td class="value">${c.maritalStatus}</td></tr>
      <tr><td class="label">Permanent Address</td><td class="value">${c.permanentAddress}</td></tr>
      <tr><td class="label">Correspondence Address (if different)</td><td class="value">${c.correspondenceAddress || ''}</td></tr>
      <tr><td class="label">Mobile No.</td><td class="value">${c.mobileNo}</td></tr>
      <tr><td class="label">Email Address</td><td class="value">${c.email}</td></tr>
    </table>
    <div class="section-header">EMPLOYMENT / INCOME DETAILS</div>
    <table class="data-table">
      <tr><td class="label">Occupation</td><td class="value">${c.occupation}</td></tr>
      <tr><td class="label">Employer / Business Name</td><td class="value">${c.employerBusinessName}</td></tr>
      <tr><td class="label">Business Address</td><td class="value">${c.businessAddress}</td></tr>
      <tr><td class="label">Monthly Income (approx.)</td><td class="value">${c.monthlyIncome}</td></tr>
      <tr><td class="label">Source of Funds</td><td class="value">${c.sourceOfFunds}</td></tr>
    </table>
    <div class="section-header">NEXT OF KIN / EMERGENCY CONTACT</div>
    <table class="data-table">
      <tr><td class="label">Name</td><td class="value">${c.nokName}</td></tr>
      <tr><td class="label">Relationship</td><td class="value">${c.nokRelationship}</td></tr>
      <tr><td class="label">Contact No.</td><td class="value">${c.nokContactNo}</td></tr>
    </table>
    <div class="section-header">SUPPORTING DOCUMENTS CHECKLIST</div>
    <table class="checklist-table">
      <thead><tr><th class="col-no">No.</th><th>Document</th><th style="width:15%;text-align:center;">Received (Y/N)</th></tr></thead>
      <tbody>${kycRows}</tbody>
    </table>
    <div class="section-header">DECLARATION</div>
    <div class="declaration-text">I confirm that the details provided above are accurate and I consent to NovaNest (Pvt) Limited collecting and processing this information for the purpose of this transaction.</div>
    <table class="sig-table">
      <tr>
        <td><div class="sig-label">Customer Signature</div><div class="sig-date">Date: ______________________</div></td>
        <td><div class="sig-label">Sales Executive</div><div class="sig-date">Date: ______________________</div></td>
        <td><div class="sig-label">GM-Sales</div><div class="sig-date">Date: ______________________</div></td>
      </tr>
    </table>
  </div>`
}

// ─── FM-003: Sales Application Form ──────────────────────────────────────────
function buildFM003(c, logoBase64) {
  const pmSmart   = c.paymentMethod === 'SMART_PAYMENT_PLAN'          ? '&#10003;' : ''
  const pmIntFree = c.paymentMethod === 'INTEREST_FREE_PAYMENT_PLAN'  ? '&#10003;' : ''
  const pmHybrid  = c.paymentMethod === 'HYBRID_PAYMENT_PLAN'         ? '&#10003;' : ''
  const pmInvest  = c.paymentMethod === 'INVESTMENT_PLAN'             ? '&#10003;' : ''

  return `
  <div class="page page-break">
    ${buildHeaderHTML('NN-CR-FM-003', 'SALES APPLICATION FORM', logoBase64)}
    <div class="section-header">APPLICANT DETAILS</div>
    <table class="data-table">
      <tr><td class="label">Full Name</td><td class="value">${c.fullName}</td></tr>
      <tr><td class="label">NIC / Passport No.</td><td class="value">${c.nicPassportNo}</td></tr>
      <tr><td class="label">Date of Birth</td><td class="value">${formatDate(c.dateOfBirth)}</td></tr>
      <tr><td class="label">Nationality</td><td class="value">${c.nationality}</td></tr>
      <tr><td class="label">Residential Address</td><td class="value">${c.permanentAddress}</td></tr>
      <tr><td class="label">Contact No.</td><td class="value">${c.mobileNo}</td></tr>
      <tr><td class="label">Email Address</td><td class="value">${c.email}</td></tr>
      <tr><td class="label">Occupation / Employer</td><td class="value">${c.occupation} / ${c.employerBusinessName}</td></tr>
    </table>
    <div class="section-header">CO-APPLICANT DETAILS (IF ANY)</div>
    <table class="data-table">
      <tr><td class="label">Full Name</td><td class="value">${c.coApplicantFullName || ''}</td></tr>
      <tr><td class="label">NIC / Passport No.</td><td class="value">${c.coApplicantNic || ''}</td></tr>
      <tr><td class="label">Date of Birth</td><td class="value">${c.coApplicantDob ? formatDate(c.coApplicantDob) : ''}</td></tr>
      <tr><td class="label">Nationality</td><td class="value">${c.coApplicantNationality || ''}</td></tr>
      <tr><td class="label">Residential Address</td><td class="value">${c.coApplicantAddress || ''}</td></tr>
      <tr><td class="label">Contact No.</td><td class="value">${c.coApplicantContactNo || ''}</td></tr>
      <tr><td class="label">Email Address</td><td class="value">${c.coApplicantEmail || ''}</td></tr>
      <tr><td class="label">Occupation / Employer</td><td class="value">${c.coApplicantOccupation || ''}</td></tr>
    </table>
    <div class="section-header">PROJECT / UNIT DETAILS</div>
    <table class="data-table">
      <tr><td class="label">Project Name</td><td class="value">${c.projectName}</td></tr>
      <tr><td class="label">Parcel/Lot No.</td><td class="value">${c.parcelLotNo}</td></tr>
      <tr><td class="label">Type</td><td class="value">${c.unitType}</td></tr>
      <tr><td class="label">Gross Floor Area (Approx.)</td><td class="value">${c.grossFloorArea ? `Approx. ${c.grossFloorArea} sq.ft` : ''}</td></tr>
      <tr><td class="label">Listed Selling Price (LSP)</td><td class="value">LKR ${formatCurrency(c.listedSellingPrice)}</td></tr>
      <tr><td class="label">Discount Approved (if any)</td><td class="value">${c.discountAmount ? 'LKR ' + formatCurrency(c.discountAmount) : ''}</td></tr>
      <tr><td class="label">Net Selling Price</td><td class="value">LKR ${formatCurrency(c.netSellingPrice)}</td></tr>
    </table>
    <div class="section-header">PAYMENT PLAN</div>
    <div class="checkbox-row">
      <div class="checkbox-item"><span class="checkbox-box">${pmSmart}</span> Smart Payment Plan</div>
      <div class="checkbox-item"><span class="checkbox-box">${pmIntFree}</span> Interest-Free Payment Plan</div>
      <div class="checkbox-item"><span class="checkbox-box">${pmHybrid}</span> Hybrid Payment Plan</div>
      <div class="checkbox-item"><span class="checkbox-box">${pmInvest}</span> Investment Plan</div>
    </div>
    <div class="section-header">RESERVATION &amp; PAYMENT SCHEDULE</div>
    <table class="data-table">
      <tr><td class="label">Reservation Amount</td><td class="value">${c.reservationAmount ? 'LKR ' + formatCurrency(c.reservationAmount) : ''}</td></tr>
      <tr><td class="label">Reservation Date</td><td class="value">${c.reservationDate ? formatDate(c.reservationDate) : ''}</td></tr>
      <tr><td class="label">10% Payment Due (within 30 days)</td><td class="value">${c.pct10Mode === 'plan_attached' ? 'As per Payment Plan Attached' : (c.payment10PctDueDate ? formatDate(c.payment10PctDueDate) : '')}</td></tr>
      <tr><td class="label">20% Payment Due (within 90 days)</td><td class="value">${c.pct20Mode === 'plan_attached' ? 'As per Payment Plan Attached' : (c.payment20PctDueDate ? formatDate(c.payment20PctDueDate) : '')}</td></tr>
      <tr><td class="label">Balance 70% - Per Approved Schedule</td><td class="value">${c.bal70Mode === 'plan_attached' ? 'As per Payment Plan Attached' : (c.bal70Date ? formatDate(c.bal70Date) : '')}</td></tr>
    </table>
  </div>
  <div class="page page-break">
    ${buildHeaderHTML('NN-CR-FM-003', 'SALES APPLICATION FORM', logoBase64)}
    <div class="section-header">LEGAL ACKNOWLEDGMENT &amp; RESERVATION TERMS</div>
    <p class="legal-text">In the event of cancellation or failure to agree to the payment plan within sixty (60) days from the date of reservation, the Company shall be entitled to retain the reservation fee, being ten percent (10%) of the Total Selling Price, as liquidated damages.</p>
    <p class="legal-text">A reservation fee amounting to ten percent (10%) of the Selling Price shall be payable upon reservation and shall be non-refundable.</p>
    <p class="legal-text">The Purchaser shall agree to execute the Sale &amp; Purchase Agreement ("S&amp;P") within 60 days of reservation.</p>
    <p class="legal-text">Failure by the Purchaser to execute the Sale and Purchase Agreement ("S&amp;P") within the stipulated time period shall constitute a default and may result in cancellation of the reservation and forfeiture of the reservation fee.</p>
    <p class="legal-text">Upon the due execution of the Sale and Purchase Agreement (S&amp;P), this Sales Application Form shall automatically lapse and cease to have any force or effect.</p>
    <p class="legal-text">All statutory taxes, stamp duty, registration charges, legal fees and any other related payment shall be borne by the Purchaser.</p>
    <p class="legal-text">Bank financing is solely the responsibility of the Purchaser and failure to secure financing shall not entitle the Purchaser to a refund.</p>
    <p class="legal-text">The developer reserves the right to terminate reservation upon payment default.</p>
    <p class="legal-text">Unit assignment or resale prior to deed transfer requires written approval of Developer.</p>
    <div class="section-header">DECLARATION</div>
    <div class="declaration-text">I, the undersigned, having read and understood this application form, hereby agree to purchase the condominium apartment described herein and accept all obligations associated therewith.</div>
    <table class="sig-table">
      <tr>
        <td><div class="sig-label">Applicant Signature</div><div class="sig-date">Date: ______________________</div></td>
        <td><div class="sig-label">Co-Applicant Signature</div><div class="sig-date">Date: ______________________</div></td>
        <td><div class="sig-label">Sales Executive</div><div class="sig-date">Date: ______________________</div></td>
      </tr>
    </table>
    <table class="sig-table sig-table-2col" style="margin-top:8px;">
      <tr>
        <td><div class="sig-label">Approved by – GM-Sales</div><div class="sig-date">Date: ______________________</div></td>
        <td><div class="sig-label">Approved by – Chief Executive Officer</div><div class="sig-date">Date: ______________________</div></td>
      </tr>
    </table>
    ${c.additionalTermsContent ? `
    <p style="font-size:9pt;font-weight:bold;margin-top:14px;margin-bottom:4px;">${c.additionalTermsHeading || 'Additional Terms &amp; Conditions'}</p>
    <p style="font-size:9pt;line-height:1.6;white-space:pre-wrap;margin:0;">${c.additionalTermsContent}</p>
    ` : ''}
  </div>`
}

// ─── FM-004: Discount Approval Form ──────────────────────────────────────────
function buildFM004(c, logoBase64) {
  if (!c.discountAmount || c.discountAmount === 0) return ''
  const discountPct = c.listedSellingPrice > 0
    ? ((c.discountAmount / c.listedSellingPrice) * 100).toFixed(2)
    : '0.00'
  return `
  <div class="page page-break">
    ${buildHeaderHTML('NN-CR-FM-004', 'DISCOUNT APPROVAL FORM', logoBase64)}
    <p class="italic-note" style="margin-bottom:10px;">Approval from the Chief Executive Officer is required for any discount exceeding LKR 1,000,000 from the Listed Selling Price.</p>
    <table class="data-table">
      <tr><td class="label">Date of Request</td><td class="value">${formatDate(new Date())}</td></tr>
      <tr><td class="label">Customer Name</td><td class="value">${c.fullName}</td></tr>
      <tr><td class="label">Project Name</td><td class="value">${c.projectName}</td></tr>
      <tr><td class="label">Unit / Lot No.</td><td class="value">${c.parcelLotNo}</td></tr>
      <tr><td class="label">Listed Selling Price (LSP)</td><td class="value">LKR ${formatCurrency(c.listedSellingPrice)}</td></tr>
      <tr><td class="label">Requested Discount Amount (LKR)</td><td class="value">LKR ${formatCurrency(c.discountAmount)}</td></tr>
      <tr><td class="label">Requested Discount (%)</td><td class="value">${discountPct}%</td></tr>
      <tr><td class="label">Net Selling Price After Discount</td><td class="value">LKR ${formatCurrency(c.netSellingPrice)}</td></tr>
    </table>
    <div class="section-header">REQUESTED BY</div>
    <table class="sig-table sig-table-2col">
      <tr>
        <td><div class="sig-label">Sales Executive</div><div class="sig-date">Date: ______________________</div></td>
        <td><div class="sig-label">Head of Sales</div><div class="sig-date">Date: ______________________</div></td>
      </tr>
    </table>
    <div class="section-header">RECOMMENDATION</div>
    <table style="width:100%;border-collapse:collapse;margin-top:0;">
      <tr><td style="border:1px solid #000;padding:8px;min-height:60px;height:60px;vertical-align:top;"></td></tr>
    </table>
    <table style="width:100%;border-collapse:collapse;">
      <tr><td style="border:1px solid #000;border-top:none;padding:6px 8px;font-size:8pt;">Recommended by – GM-Sales<br>Date: ______________________</td></tr>
    </table>
    <div class="section-header">APPROVAL (DISCOUNTS EXCEEDING LKR 1,000,000 REQUIRE CEO APPROVAL)</div>
    <table style="width:100%;border-collapse:collapse;margin-top:0;">
      <tr><td style="border:1px solid #000;padding:8px;min-height:60px;height:60px;vertical-align:top;"></td></tr>
    </table>
    <table style="width:100%;border-collapse:collapse;">
      <tr><td style="border:1px solid #000;border-top:none;padding:6px 8px;font-size:8pt;">Chief Executive Officer<br>Date: ______________________</td></tr>
    </table>
  </div>`
}

// ─── FM-005: Instruction Sheet ────────────────────────────────────────────────
function buildFM005(c, logoBase64) {
  const lsp      = c.listedSellingPrice
  const resAmt   = c.reservationAmount || 0
  const pct10Amt = lsp * 0.10
  const pct20Amt = lsp * 0.20
  const bal70Amt = c.netSellingPrice - resAmt - pct10Amt - pct20Amt

  const row2Amt  = c.inst2Mode === 'schedule_attached' ? '' : formatCurrency(c.inst2Amount != null ? c.inst2Amount : pct10Amt)
  const row3Amt  = c.inst3Mode === 'schedule_attached' ? '' : formatCurrency(c.inst3Amount != null ? c.inst3Amount : pct20Amt)
  const row4Amt  = c.inst4Mode === 'schedule_attached' ? '' : formatCurrency(c.inst4Amount != null ? c.inst4Amount : (bal70Amt > 0 ? bal70Amt : 0))
  const row2Date = c.inst2Mode === 'schedule_attached' ? 'As per Payment Schedule Attached' : (c.inst2Date ? formatDate(c.inst2Date) : (c.pct10Mode === 'plan_attached' ? 'As per Payment Plan Attached' : (c.payment10PctDueDate ? formatDate(c.payment10PctDueDate) : '')))
  const row3Date = c.inst3Mode === 'schedule_attached' ? 'As per Payment Schedule Attached' : (c.inst3Date ? formatDate(c.inst3Date) : (c.pct20Mode === 'plan_attached' ? 'As per Payment Plan Attached' : (c.payment20PctDueDate ? formatDate(c.payment20PctDueDate) : '')))
  const row4Date = c.inst4Mode === 'schedule_attached' ? 'As per Payment Schedule Attached' : (c.inst4Date ? formatDate(c.inst4Date) : (c.bal70Mode === 'plan_attached' ? 'As per Payment Plan Attached' : (c.bal70Date ? formatDate(c.bal70Date) : '')))

  return `
  <div class="page page-break">
    ${buildHeaderHTML('NN-CR-FM-005', 'Instruction Sheet', logoBase64)}
    <table class="top-fields" style="margin-bottom:10px;">
      <tr><td class="label">Customer Name</td><td>${c.fullName}</td></tr>
      <tr><td class="label">NIC / Passport No.</td><td>${c.nicPassportNo}</td></tr>
      <tr><td class="label">Project Name</td><td>${c.projectName}</td></tr>
      <tr><td class="label">Unit / Lot No.</td><td>${c.parcelLotNo}</td></tr>
      <tr><td class="label">Sales and Purchase Agreement No.</td><td>${c.spAgreementNo || ''}</td></tr>
      <tr><td class="label">Date of Agreement</td><td>${c.dateOfAgreement ? formatDate(c.dateOfAgreement) : ''}</td></tr>
    </table>
    <div class="section-header">FINANCIAL SUMMARY</div>
    <table class="data-table">
      <tr><td class="label">Listed Selling Price (LSP)</td><td class="value">LKR ${formatCurrency(lsp)}</td></tr>
      <tr><td class="label">Discount Approved (Ref. Discount Form No.)</td><td class="value">${c.discountAmount ? 'LKR ' + formatCurrency(c.discountAmount) + (c.discountFormNo ? '  Ref: ' + c.discountFormNo : '') : ''}</td></tr>
      <tr><td class="label">Net Selling Price</td><td class="value">LKR ${formatCurrency(c.netSellingPrice)}</td></tr>
      <tr><td class="label">Financial Institution (if loan)</td><td class="value">${c.financialInstitution || ''}</td></tr>
      <tr><td class="label">Loan Amount Approved</td><td class="value">${c.loanAmountApproved ? 'LKR ' + formatCurrency(c.loanAmountApproved) : ''}</td></tr>
    </table>
    <div class="section-header">PAYMENT SCHEDULE</div>
    <table class="payment-table">
      <thead>
        <tr>
          <th style="width:8%;">Installment</th>
          <th>Description</th>
          <th style="width:25%;">Amount (LKR)</th>
          <th style="width:20%;">Due Date</th>
        </tr>
      </thead>
      <tbody>
        <tr><td style="text-align:center;">1</td><td>Reservation</td><td>${formatCurrency(resAmt)}</td><td>${c.reservationDate ? formatDate(c.reservationDate) : ''}</td></tr>
        <tr><td style="text-align:center;">2</td><td>10% - within 30 days of reservation</td><td>${row2Amt}</td><td>${row2Date}</td></tr>
        <tr><td style="text-align:center;">3</td><td>20% - within 90 days of reservation</td><td>${row3Amt}</td><td>${row3Date}</td></tr>
        <tr><td style="text-align:center;">4</td><td>Balance 70% - per approved schedule</td><td>${row4Amt}</td><td>${row4Date}</td></tr>
      </tbody>
    </table>
    <div class="section-header">SPECIAL INSTRUCTIONS / REMARKS</div>
    <table style="width:100%;border-collapse:collapse;">
      <tr><td style="border:1px solid #000;padding:8px;min-height:60px;height:60px;vertical-align:top;">${c.specialInstructions || ''}</td></tr>
    </table>
    <table class="sig-table" style="margin-top:14px;">
      <tr>
        <td><div class="sig-label">Customer Signature</div><div class="sig-date">Date: ______________________</div></td>
        <td><div class="sig-label">Prepared by (Sales Executive)</div><div class="sig-date">Date: ______________________</div></td>
        <td><div class="sig-label">Checked by (Head of Sales)</div><div class="sig-date">Date: ______________________</div></td>
      </tr>
    </table>
    <table class="sig-table" style="margin-top:8px;">
      <tr>
        <td><div class="sig-label">Approved by (GM-Sales)</div><div class="sig-date">Date: ______________________</div></td>
        <td><div class="sig-label">Approved by Finance Manager</div><div class="sig-date">Date: ______________________</div></td>
        <td><div class="sig-label">Approved by Chief Executive Officer</div><div class="sig-date">Date: ______________________</div></td>
      </tr>
    </table>
  </div>`
}

// ─── Public export ────────────────────────────────────────────────────────────
export function buildFullHTML(customer, checklist) {
  const logoBase64 = getLogoBase64()
  const css  = buildBaseCSS()
  const fm001 = buildFM001(customer, checklist, logoBase64)
  const fm002 = buildFM002(customer, checklist, logoBase64)
  const fm003 = buildFM003(customer, logoBase64)
  const fm004 = buildFM004(customer, logoBase64)
  const fm005 = buildFM005(customer, logoBase64)
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8">${css}</head>
<body>
${fm001}
${fm002}
${fm003}
${fm004 || ''}
${fm005}
</body>
</html>`
}
