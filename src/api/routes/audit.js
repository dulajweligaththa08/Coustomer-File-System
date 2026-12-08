import { Router }    from 'express'
import { getDb }     from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

// GET /api/audit/logs
router.get('/logs', async (req, res) => {
  try {
    const db    = getDb()
    const where = {}
    if (req.query.userId)     where.userId     = req.query.userId
    if (req.query.customerId) where.customerId = req.query.customerId
    if (req.query.action)     where.action     = req.query.action

    const logs = await db.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: parseInt(req.query.limit) || 200,
      include: {
        user:     { select: { fullName: true, role: true } },
        customer: { select: { fullName: true, fileReferenceNo: true } },
      },
    })
    res.json({ success: true, data: logs })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

export default router
