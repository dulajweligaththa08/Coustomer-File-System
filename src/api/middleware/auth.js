import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'novanest-secret-key-change-this-in-production'

/**
 * Verifies the JWT from the Authorization header or the `token` cookie.
 * Attaches the decoded payload to req.user on success.
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization
  const token  = (header && header.startsWith('Bearer ') ? header.slice(7) : null)
              ?? req.cookies?.token

  if (!token) return res.status(401).json({ success: false, message: 'Not authenticated' })

  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ success: false, message: 'Session expired' })
  }
}
