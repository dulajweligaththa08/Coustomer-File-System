import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getDb } from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

// JWT_SECRET must come from the environment — never hardcode a default.
const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not set. Define it in the environment before starting the server.')
}
const COOKIE_OPTS = {
  httpOnly: true,
  secure:   process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge:   30 * 24 * 60 * 60 * 1000, // 30 days
}

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const db   = getDb()
    const user = await db.user.findUnique({ where: { email } })
    if (!user || !user.isActive) return res.json({ success: false, message: 'Invalid credentials' })

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) return res.json({ success: false, message: 'Invalid credentials' })

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '30d' })
    res.cookie('token', token, COOKIE_OPTS)

    await db.auditLog.create({
      data: { userId: user.id, action: 'LOGIN', details: `User ${user.email} logged in` },
    })

    res.json({ success: true, user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role } })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

// POST /api/auth/logout
router.post('/logout', requireAuth, async (req, res) => {
  try {
    const db = getDb()
    await db.auditLog.create({
      data: { userId: req.user.userId, action: 'LOGOUT', details: 'User logged out' },
    })
  } catch (_) {}
  res.clearCookie('token')
  res.json({ success: true })
})

// GET /api/auth/session
router.get('/session', requireAuth, async (req, res) => {
  try {
    const db   = getDb()
    const user = await db.user.findUnique({ where: { id: req.user.userId } })
    if (!user || !user.isActive) {
      res.clearCookie('token')
      return res.json({ success: false })
    }
    res.json({ success: true, user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role } })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

// GET /api/auth/dashboard-stats
router.get('/dashboard-stats', requireAuth, async (req, res) => {
  try {
    const db = getDb()
    const [totalCustomers, totalFiles] = await Promise.all([
      db.customer.count(),
      db.generatedFile.count(),
    ])
    const recentActivity = await db.auditLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user:     { select: { fullName: true } },
        customer: { select: { fullName: true } },
      },
    })
    res.json({ success: true, data: { totalCustomers, totalFiles, successRate: 98, recentActivity } })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

export default router
