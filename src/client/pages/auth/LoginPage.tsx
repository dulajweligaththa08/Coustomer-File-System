import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Eye, EyeOff } from 'lucide-react'
import { api } from '@/lib/api'
import logo from '@/assets/images/logo.png'

export default function LoginPage() {
  const navigate          = useNavigate()
  const { setUser }       = useAuthStore()
  const [email, setEmail] = useState('')
  const [pass,  setPass]  = useState('')
  const [show,  setShow]  = useState(false)
  const [error, setError] = useState('')
  const [busy,  setBusy]  = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const res = await api.login({ email, password: pass })
      if (res.success) {
        setUser(res.user)
        navigate('/dashboard')
      } else {
        setError(res.message || 'Invalid email or password.')
      }
    } catch {
      setError('An unexpected error occurred.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="w-screen h-screen flex overflow-hidden"
         style={{ background: 'linear-gradient(135deg,#0a1929 0%,#243b53 55%,#0a1929 100%)' }}>

      {/* Left panel */}
      <div className="flex flex-col justify-center items-center px-14"
           style={{ width: '46%', minWidth: 380 }}>
        <img src={logo} alt="NovaNest" className="mb-5 object-contain" style={{ height: 96 }} />
        <h1 className="text-3xl font-bold text-white text-center mb-1">NovaNest Properties</h1>
        <p className="font-semibold text-center mb-2" style={{ color: '#C9A84C', fontSize: 15 }}>
          Live Smart. Live Better.
        </p>
        <p className="text-center text-sm leading-relaxed" style={{ color: '#94a3b8', maxWidth: 320 }}>
          Customer File Generation System — automate, generate, and download complete customer document packages.
        </p>
        <div className="flex gap-4 mt-8">
          {[{ label: 'Forms', val: '5' }, { label: 'Automated', val: '100%' }, { label: 'Formats', val: 'PDF+DOCX' }].map(s => (
            <div key={s.label} className="flex flex-col items-center rounded-xl px-5 py-3"
                 style={{ background: 'rgba(255,255,255,0.08)', minWidth: 90 }}>
              <span className="font-bold text-xl" style={{ color: '#C9A84C' }}>{s.val}</span>
              <span className="text-xs mt-1" style={{ color: '#94a3b8' }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex flex-col justify-center items-center" style={{ flex: 1, padding: '32px 48px' }}>
        <div className="w-full rounded-2xl" style={{ background: '#fff', maxWidth: 420, padding: '40px 36px', boxShadow: '0 24px 64px rgba(0,0,0,0.45)' }}>
          <div className="flex flex-col items-center mb-8">
            <div className="flex items-center justify-center rounded-full mb-3"
                 style={{ width: 56, height: 56, background: '#C9A84C' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                   stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                <polyline points="10 17 15 12 10 7"/>
                <line x1="15" y1="12" x2="3" y2="12"/>
              </svg>
            </div>
            <h2 className="text-2xl font-bold" style={{ color: '#1e293b' }}>Welcome Back</h2>
            <p className="text-sm mt-1" style={{ color: '#64748b' }}>Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium" style={{ color: '#374151' }} htmlFor="email">Email Address</label>
              <input id="email" type="email" autoFocus required placeholder="you@novanest.com"
                value={email} onChange={e => setEmail(e.target.value)}
                className="w-full rounded-lg border px-3 text-sm outline-none transition"
                style={{ height: 40, borderColor: '#d1d5db', color: '#1e293b', background: '#fff' }}
                onFocus={e  => e.target.style.borderColor = '#C9A84C'}
                onBlur={e   => e.target.style.borderColor = '#d1d5db'}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium" style={{ color: '#374151' }} htmlFor="pass">Password</label>
              <div className="relative">
                <input id="pass" type={show ? 'text' : 'password'} required placeholder="••••••••"
                  value={pass} onChange={e => setPass(e.target.value)}
                  className="w-full rounded-lg border px-3 text-sm outline-none transition"
                  style={{ height: 40, borderColor: '#d1d5db', color: '#1e293b', background: '#fff', paddingRight: 40 }}
                  onFocus={e => e.target.style.borderColor = '#C9A84C'}
                  onBlur={e  => e.target.style.borderColor = '#d1d5db'}
                />
                <button type="button" onClick={() => setShow(!show)}
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                        style={{ color: '#9ca3af', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                  {show ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>
            {error && (
              <div className="rounded-lg px-4 py-2.5 text-sm"
                   style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}>
                {error}
              </div>
            )}
            <button type="submit" disabled={busy} className="w-full rounded-lg font-semibold text-white transition-all mt-1"
              style={{ height: 44, fontSize: 15, background: busy ? '#d4a843' : '#C9A84C', border: 'none',
                       cursor: busy ? 'not-allowed' : 'pointer', boxShadow: busy ? 'none' : '0 4px 14px rgba(201,168,76,0.4)' }}
              onMouseEnter={e => { if (!busy) (e.target as HTMLButtonElement).style.background = '#b8902f' }}
              onMouseLeave={e => { if (!busy) (e.target as HTMLButtonElement).style.background = '#C9A84C' }}
            >
              {busy ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-xs mt-6" style={{ color: '#94a3b8' }}>
            NovaNest Properties (Pvt) Limited © 2026
          </p>
        </div>
      </div>
    </div>
  )
}
