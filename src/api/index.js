import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'

import authRouter     from './routes/auth.js'
import customersRouter from './routes/customers.js'
import documentsRouter from './routes/documents.js'
import auditRouter    from './routes/audit.js'
import usersRouter    from './routes/users.js'

const app  = express()
const PORT = process.env.PORT || 3001

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())
app.use(cookieParser())

app.use('/api/auth',      authRouter)
app.use('/api/customers', customersRouter)
app.use('/api/documents', documentsRouter)
app.use('/api/audit',     auditRouter)
app.use('/api/users',     usersRouter)

app.get('/api/health', (_, res) => res.json({ ok: true }))

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`)
})
