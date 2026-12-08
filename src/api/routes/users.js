import { Router }    from 'express'
import bcrypt        from 'bcryptjs'
import { getDb }     from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

// GET /api/users
router.get('/', async (req, res) => {
  try {
    const db    = getDb()
    const users = await db.user.findMany({
      select: { id: true, fullName: true, email: true, role: true, isActive: true, createdAt: true },
    })
    res.json({ success: true, data: users })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

// POST /api/users
router.post('/', async (req, res) => {
  try {
    const db           = getDb()
    const passwordHash = await bcrypt.hash(req.body.password, 10)
    const user         = await db.user.create({
      data: { fullName: req.body.fullName, email: req.body.email, passwordHash, role: req.body.role },
    })
    res.json({ success: true, data: { id: user.id, fullName: user.fullName, email: user.email, role: user.role } })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

// PATCH /api/users/:id
router.patch('/:id', async (req, res) => {
  try {
    const db         = getDb()
    const updateData = { fullName: req.body.fullName, email: req.body.email, role: req.body.role, isActive: req.body.isActive }
    if (req.body.password) updateData.passwordHash = await bcrypt.hash(req.body.password, 10)
    const user = await db.user.update({ where: { id: req.params.id }, data: updateData })
    res.json({ success: true, data: { id: user.id, fullName: user.fullName, email: user.email, role: user.role } })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

// DELETE /api/users/:id  (soft-deactivate)
router.delete('/:id', async (req, res) => {
  try {
    const db = getDb()
    await db.user.update({ where: { id: req.params.id }, data: { isActive: false } })
    res.json({ success: true })
  } catch (err) {
    res.json({ success: false, message: err.message })
  }
})

export default router
