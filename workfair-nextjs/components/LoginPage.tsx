'use client'
import { useState } from 'react'

export default function LoginPage({ onLogin }: { onLogin: (u: any) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', department: 'Information Technology', role: 'Team Member' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setLoading(true)
    const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
    const body = mode === 'login' ? { email: form.email, password: form.password } : form
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'include' })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Something went wrong'); setLoading(false); return }
      onLogin(data.user)
    } catch { setError('Network error'); setLoading(false) }
  }

  const inp = (field: string) => ({
    value: form[field as keyof typeof form],
    onChange: (e: any) => setForm(p => ({ ...p, [field]: e.target.value })),
    className: 'w-full rounded-lg px-3 py-2.5 text-sm outline-none transition-colors',
    style: { background: '#242429', border: '1.5px solid #3a3a42', color: '#e4e4eb' } as React.CSSProperties,
    onFocus: (e: any) => e.target.style.borderColor = '#5b6af0',
    onBlur: (e: any) => e.target.style.borderColor = '#3a3a42',
  })

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#141417' }}>
      <div style={{ background: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(91,106,240,0.15) 0%, transparent 70%)', position: 'fixed', inset: 0, pointerEvents: 'none' }} />
      <div className="w-full max-w-sm relative z-10 fade-up">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ background: '#5b6af0' }}>⚖️</div>
          <span className="text-xl font-bold tracking-tight">WorkFair</span>
        </div>
        <div className="rounded-2xl p-7" style={{ background: '#26262c', border: '1px solid #3a3a42', boxShadow: '0 24px 60px rgba(0,0,0,0.4)' }}>
          <h1 className="text-xl font-bold mb-1">{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
          <p className="text-sm mb-6" style={{ color: '#9898a8' }}>{mode === 'login' ? 'Sign in to your workspace' : 'Join WorkFair today'}</p>

          <form onSubmit={handle} className="space-y-3">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Full name</label>
                <input {...inp('name')} placeholder="e.g. Arjun Kumar" required />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Work email</label>
              <input {...inp('email')} type="email" placeholder="you@company.com" required />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Password</label>
              <input {...inp('password')} type="password" placeholder="••••••••" required />
            </div>
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Department</label>
                  <select {...inp('department')} className="w-full rounded-lg px-3 py-2.5 text-sm outline-none" style={{ background: '#242429', border: '1.5px solid #3a3a42', color: '#e4e4eb' }}>
                    <option>Information Technology</option><option>Engineering</option><option>Marketing</option><option>Sales</option><option>Construction</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Role</label>
                  <select {...inp('role')} className="w-full rounded-lg px-3 py-2.5 text-sm outline-none" style={{ background: '#242429', border: '1.5px solid #3a3a42', color: '#e4e4eb' }}>
                    <option>Team Member</option><option>Team Lead</option><option>Manager</option>
                  </select>
                </div>
              </div>
            )}
            {error && <p className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{error}</p>}
            <button type="submit" disabled={loading} className="w-full rounded-lg py-2.5 text-sm font-semibold transition-opacity mt-1" style={{ background: '#5b6af0', color: '#fff', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign in →' : 'Create account →'}
            </button>
          </form>

          <div className="text-center mt-4 text-xs" style={{ color: '#6b6b7a' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setError('') }} className="font-medium" style={{ color: '#5b6af0' }}>
              {mode === 'login' ? 'Register' : 'Sign in'}
            </button>
          </div>

          {mode === 'login' && (
            <div className="mt-4 p-3 rounded-lg text-xs" style={{ background: '#1c1c21', border: '1px solid #3a3a42', color: '#6b6b7a' }}>
              Demo: <span style={{ color: '#e4e4eb' }}>arjun@workfair.com</span> / <span style={{ color: '#e4e4eb' }}>password123</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
