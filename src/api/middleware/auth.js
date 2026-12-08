import jwt from 'jsonwebtoken'

// JWT_SECRET must come from the environment — never hardcode a default.
// Set it in .env locally and in the host's environment variables in production.
const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not set. Define it in the environment before starting the server.')
}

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
