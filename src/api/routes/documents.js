import { Router }      from 'express'
import { getDb }       from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import { buildFullHTML } from '../pdf/htmlBuilder.js'

const router = Router()
router.use(requireAuth)

/**
 * POST /api/documents/generate/:customerId
 *
 * Returns a PDF as a binary response the browser can trigger as a download.
 */
router.post('/generate/:customerId', async (req, res) => {
  try {
    const db       = getDb()
    const customer = await db.customer.findUnique({
      where:   { id: req.params.customerId },
      include: { checklist: { orderBy: { itemNo: 'asc' } } },
    })
    if (!customer) return res.json({ success: false, message: 'Customer not found' })

    const puppeteer = (await import('puppeteer')).default
    const browser   = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox'] })
    const page      = await browser.newPage()
    const html      = buildFullHTML(customer, customer.checklist)

    await page.setContent(html, { waitUntil: 'networkidle0', timeout: 60000 })
    const pdfBuffer = await page.pdf({
      format:          'A4',
      printBackground: true,
      margin:          { top: '0', right: '0', bottom: '0', left: '0' },
      timeout:         60000,
    })
    await browser.close()

    const filename = `NovaNest_${customer.fullName.replace(/\s+/g, '_')}_${customer.fileReferenceNo}.pdf`

    await db.generatedFile.create({ data: { customerId: customer.id, generatedById: req.user.userId } })
    await db.auditLog.create({
      data: { userId: req.user.userId, customerId: customer.id, action: 'DOCUMENTS_GENERATED', details: `PDF generated: ${filename}` },
    })

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.send(Buffer.from(pdfBuffer))
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

export default router
