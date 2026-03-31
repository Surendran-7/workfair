'use client'
import { useState, useRef, useEffect } from 'react'

/* ════════════ TASKS VIEW ════════════ */
export function TasksView({ tasks, currentUser, onUpdate, showToast }: { tasks: any[]; currentUser: any; onUpdate: () => void; showToast: (m: string) => void }) {
  const myTasks = tasks.filter(t => t.assignee_id === currentUser.id)

  const statusChip = (s: string, confirmed: any, flagged: boolean) => {
    if (flagged) return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>Flagged</span>
    if (s === 'done' && confirmed) return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>Confirmed</span>
    if (s === 'review') return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>In Review</span>
    if (s === 'in_progress') return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(91,106,240,0.12)', color: '#818cf8' }}>In Progress</span>
    return <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: '#242429', color: '#9898a8' }}>To Do</span>
  }

  const moveToReview = async (id: number) => {
    await fetch(`/api/tasks/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'review' }) })
    onUpdate(); showToast('📤 Submitted for peer confirmation!')
  }

  return (
    <div className="p-6 max-w-4xl fade-up">
      <h2 className="text-xl font-bold mb-1">My Tasks</h2>
      <p className="text-sm mb-4" style={{ color: '#9898a8' }}>{myTasks.length} tasks across all projects</p>
      <div className="rounded-xl overflow-hidden" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid #3a3a42' }}>
              {['Task', 'Tag', 'Status', 'Due', 'Score'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#6b6b7a' }}>{h}</th>
              ))}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {myTasks.length === 0 && (
              <tr><td colSpan={6} className="text-center py-8 text-sm" style={{ color: '#6b6b7a' }}>No tasks yet — create one!</td></tr>
            )}
            {myTasks.map(t => (
              <tr key={t.id} style={{ borderBottom: '1px solid #3a3a42' }} className="transition-colors"
                onMouseEnter={e => (e.currentTarget.style.background = '#2a2a30')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <td className="px-4 py-3 text-sm font-medium">{t.title}</td>
                <td className="px-4 py-3">
                  {t.tag && <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(91,106,240,0.12)', color: '#818cf8' }}>{t.tag}</span>}
                </td>
                <td className="px-4 py-3">{statusChip(t.status, t.confirmed_at, t.flagged)}</td>
                <td className="px-4 py-3 text-xs font-mono" style={{ color: t.due_date && new Date(t.due_date) < new Date() && t.status !== 'done' ? '#ef4444' : '#6b6b7a' }}>
                  {t.due_date ? new Date(t.due_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—'}
                </td>
                <td className="px-4 py-3 text-sm font-mono" style={{ color: t.score_value > 0 && t.confirmed_at ? '#10b981' : t.flagged ? '#ef4444' : '#6b6b7a' }}>
                  {t.confirmed_at ? `+${t.score_value}` : t.flagged ? '-20' : '—'}
                </td>
                <td className="px-4 py-3">
                  {t.status === 'in_progress' && !t.flagged && (
                    <button onClick={() => moveToReview(t.id)} className="text-xs px-2 py-1 rounded-lg" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)' }}>
                      Submit →
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ════════════ REPORTS VIEW ════════════ */
export function ReportsView({ users, tasks }: { users: any[]; tasks: any[] }) {
  const maxScore = Math.max(...users.map(u => u.work_score || 0), 1)
  const confirmedTasks = tasks.filter(t => t.confirmed_at)
  const confirmRate = tasks.length > 0 ? Math.round((confirmedTasks.length / tasks.length) * 100) : 0

  return (
    <div className="p-6 max-w-4xl fade-up">
      <h2 className="text-xl font-bold mb-4">Reports & Analytics</h2>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="rounded-xl p-5" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
          <div className="text-xs font-medium mb-2" style={{ color: '#9898a8' }}>Team Equity Score</div>
          <div className="text-5xl font-bold font-mono mb-1" style={{ color: '#f59e0b' }}>67</div>
          <div className="h-2 rounded-full mb-2" style={{ background: '#2e2e35' }}><div className="h-full rounded-full" style={{ width: '67%', background: '#f59e0b' }} /></div>
          <div className="text-xs" style={{ color: '#6b6b7a' }}>Moderate imbalance — target 85+</div>
        </div>
        <div className="rounded-xl p-5" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
          <div className="text-xs font-medium mb-2" style={{ color: '#9898a8' }}>Confirmation Rate</div>
          <div className="text-5xl font-bold font-mono mb-1" style={{ color: '#10b981' }}>{confirmRate}%</div>
          <div className="h-2 rounded-full mb-2" style={{ background: '#2e2e35' }}><div className="h-full rounded-full" style={{ width: `${confirmRate}%`, background: '#10b981' }} /></div>
          <div className="text-xs" style={{ color: '#6b6b7a' }}>{confirmedTasks.length} of {tasks.length} tasks confirmed</div>
        </div>
      </div>

      <div className="rounded-xl mb-4" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
        <div className="px-5 py-3" style={{ borderBottom: '1px solid #3a3a42' }}><span className="text-sm font-semibold">Workload Distribution</span></div>
        <div className="p-5 space-y-3">
          {users.map(u => {
            const pct = Math.round((u.work_score / maxScore) * 100)
            return (
              <div key={u.id} className="flex items-center gap-3">
                <div className="text-sm" style={{ width: 100, color: '#e4e4eb', flexShrink: 0 }}>{u.name.split(' ')[0]}</div>
                <div className="flex-1 h-2 rounded-full" style={{ background: '#2e2e35' }}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: u.avatar_color || '#5b6af0' }} />
                </div>
                <div className="text-xs font-mono" style={{ color: '#6b6b7a', width: 36, textAlign: 'right' }}>{pct}%</div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="rounded-xl overflow-hidden" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
        <table className="w-full">
          <thead><tr style={{ borderBottom: '1px solid #3a3a42' }}>
            {['Member', 'Role', 'Tasks Done', 'Confirmed', 'Work Score'].map(h => (
              <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#6b6b7a' }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.id} style={{ borderBottom: '1px solid #3a3a42' }}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="rounded-full text-xs font-bold text-white flex items-center justify-center" style={{ width: 24, height: 24, background: u.avatar_color, flexShrink: 0 }}>
                      {u.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
                    </div>
                    <span className="text-sm font-medium">{u.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm" style={{ color: '#9898a8' }}>{u.role}</td>
                <td className="px-4 py-3 text-sm font-mono">{u.total_tasks || 0}</td>
                <td className="px-4 py-3 text-sm font-mono">{u.confirmed_tasks || 0}</td>
                <td className="px-4 py-3 text-sm font-mono font-bold" style={{ color: i === 0 ? '#10b981' : '#818cf8' }}>{u.work_score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ════════════ SAFETY VIEW ════════════ */
export function SafetyView({ userId, showToast }: { userId: number; showToast: (m: string) => void }) {
  const [complaints, setComplaints] = useState<any[]>([])
  const [form, setForm] = useState({ complaint_type: 'Workplace Harassment', severity: 'medium', description: '', routed_to: 'HR Department' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch('/api/complaints').then(r => r.ok ? r.json() : { complaints: [] }).then(d => setComplaints(d.complaints || []))
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.description.trim()) { showToast('Please describe the incident'); return }
    setSubmitting(true)
    const res = await fetch('/api/complaints', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (!res.ok) { showToast('Error submitting complaint'); setSubmitting(false); return }
    const data = await res.json()
    if (res.ok) {
      setComplaints(p => [data.complaint, ...p])
      setForm(f => ({ ...f, description: '' }))
      showToast('🔒 Complaint submitted anonymously!')
    }
    setSubmitting(false)
  }

  const inp = { style: { background: '#242429', border: '1.5px solid #3a3a42', color: '#e4e4eb', width: '100%', borderRadius: 8, padding: '0.6rem 0.9rem', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none', marginBottom: '0.75rem' } as React.CSSProperties }

  return (
    <div className="p-6 max-w-3xl fade-up">
      <h2 className="text-xl font-bold mb-1">Safety & Well-being</h2>
      <p className="text-sm mb-4" style={{ color: '#9898a8' }}>Anonymous reporting — end-to-end encrypted</p>

      <div className="flex gap-2 items-start p-4 rounded-xl mb-5" style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)' }}>
        <span className="text-xl">🔒</span>
        <p className="text-sm leading-relaxed" style={{ color: '#9898a8' }}>
          <strong style={{ color: '#e4e4eb' }}>Your identity is 100% protected.</strong> All complaints are anonymized before being routed. Your name will never be shared without your explicit consent.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl p-5" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
          <h3 className="text-sm font-semibold mb-4">🚨 File a Complaint</h3>
          <form onSubmit={submit}>
            <label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Complaint type</label>
            <select {...inp} value={form.complaint_type} onChange={e => setForm(p => ({ ...p, complaint_type: e.target.value }))}>
              {['Workplace Harassment', 'Verbal Abuse', 'Workload Discrimination', 'Hostile Work Environment', 'Other'].map(o => <option key={o}>{o}</option>)}
            </select>

            <label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Severity</label>
            <select {...inp} value={form.severity} onChange={e => setForm(p => ({ ...p, severity: e.target.value }))}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High — Immediate action needed</option>
            </select>

            <label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Route to</label>
            <select {...inp} value={form.routed_to} onChange={e => setForm(p => ({ ...p, routed_to: e.target.value }))}>
              {['HR Department', 'Senior Manager', 'Ethics Committee', 'External Ombudsman'].map(o => <option key={o}>{o}</option>)}
            </select>

            <label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Description</label>
            <textarea {...inp} style={{ ...inp.style, minHeight: 100, resize: 'vertical', marginBottom: '1rem' }} placeholder="Describe the incident anonymously..."
              value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />

            <button type="submit" disabled={submitting} className="w-full py-2.5 rounded-lg text-sm font-semibold" style={{ background: '#ef4444', color: '#fff', opacity: submitting ? 0.7 : 1 }}>
              {submitting ? 'Submitting...' : 'Submit Anonymously'}
            </button>
          </form>
        </div>

        <div>
          <div className="rounded-xl overflow-hidden mb-3" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
            <div className="px-4 py-3" style={{ borderBottom: '1px solid #3a3a42' }}><span className="text-sm font-semibold">Your History</span></div>
            {complaints.length === 0 && <div className="p-4 text-xs text-center" style={{ color: '#6b6b7a' }}>No complaints filed</div>}
            {complaints.map(c => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid #3a3a42' }}>
                <div>
                  <div className="text-sm font-medium">{c.complaint_type}</div>
                  <div className="text-xs mt-0.5" style={{ color: '#6b6b7a' }}>{new Date(c.submitted_at).toLocaleDateString()} · {c.routed_to}</div>
                </div>
                <span className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full" style={c.status === 'resolved' ? { background: 'rgba(16,185,129,0.12)', color: '#10b981' } : { background: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>
                  {c.status === 'resolved' ? 'Resolved' : 'In Review'}
                </span>
              </div>
            ))}
          </div>
          <div className="rounded-xl p-4" style={{ background: 'rgba(91,106,240,0.06)', border: '1px solid rgba(91,106,240,0.2)' }}>
            <div className="text-sm font-semibold mb-1">📞 Need immediate help?</div>
            <p className="text-xs leading-relaxed" style={{ color: '#9898a8' }}>Contact your Employee Assistance Program (EAP) or speak directly with HR. You are never alone.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ════════════ ADD TASK MODAL ════════════ */
export function AddTaskModal({ users, currentUser, onClose, onCreated }: { users: any[]; currentUser: any; onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ title: '', description: '', assignee_id: currentUser.id, confirmer_id: '', priority: 'medium', tag: 'Dev', hours_spent: '', due_date: '' })
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    setLoading(true)
    await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    onCreated()
  }

  const inp = (field: string, type = 'text') => ({
    type, value: (form as any)[field],
    onChange: (e: any) => setForm(p => ({ ...p, [field]: e.target.value })),
    className: 'w-full rounded-lg px-3 py-2 text-sm outline-none',
    style: { background: '#242429', border: '1.5px solid #3a3a42', color: '#e4e4eb' } as React.CSSProperties,
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)' }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="rounded-2xl p-6 w-full max-w-md" style={{ background: '#26262c', border: '1px solid #3a3a42', boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }}>
        <div className="flex items-center justify-between mb-5">
          <span className="font-bold text-base">Add New Task</span>
          <button onClick={onClose} className="text-sm px-2 py-1 rounded-lg" style={{ background: '#242429', color: '#9898a8' }}>✕</button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div><label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Task name *</label><input {...inp('title')} placeholder="e.g. Implement login flow" required /></div>
          <div><label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Description</label><textarea {...inp('description')} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ background: '#242429', border: '1.5px solid #3a3a42', color: '#e4e4eb', minHeight: 70, resize: 'vertical' }} placeholder="What needs to be done..." /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Assign to</label>
              <select {...inp('assignee_id')} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ background: '#242429', border: '1.5px solid #3a3a42', color: '#e4e4eb' }}>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}{u.id === currentUser.id ? ' (me)' : ''}</option>)}
              </select>
            </div>
            <div><label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Confirmer</label>
              <select {...inp('confirmer_id')} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ background: '#242429', border: '1.5px solid #3a3a42', color: '#e4e4eb' }}>
                <option value="">— Select —</option>
                {users.filter(u => u.id !== currentUser.id).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Priority</label>
              <select {...inp('priority')} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ background: '#242429', border: '1.5px solid #3a3a42', color: '#e4e4eb' }}>
                <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
              </select>
            </div>
            <div><label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Tag</label>
              <select {...inp('tag')} className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ background: '#242429', border: '1.5px solid #3a3a42', color: '#e4e4eb' }}>
                <option>Dev</option><option>Design</option><option>QA</option><option>HR</option>
              </select>
            </div>
            <div><label className="block text-xs font-medium mb-1" style={{ color: '#9898a8' }}>Due date</label><input {...inp('due_date', 'date')} /></div>
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg text-sm font-medium" style={{ background: '#242429', border: '1px solid #3a3a42', color: '#9898a8' }}>Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 py-2.5 rounded-lg text-sm font-semibold" style={{ background: '#5b6af0', color: '#fff', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ════════════ CHATBOT ════════════ */
export function ChatBot({ user }: { user: any }) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([{ role: 'assistant', content: 'Hi! I\'m WorkFair AI 👋 Ask me anything about tasks, scores, or filing a complaint.' }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async () => {
    if (!input.trim() || loading) return
    const userMsg = input.trim(); setInput('')
    setMessages(p => [...p, { role: 'user', content: userMsg }])
    setLoading(true)
    try {
      const history = [...messages, { role: 'user', content: userMsg }].slice(-10)
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history }) })
      const data = await res.json()
      setMessages(p => [...p, { role: 'assistant', content: data.reply }])
    } catch { setMessages(p => [...p, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }]) }
    setLoading(false)
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="rounded-2xl overflow-hidden flex flex-col" style={{ width: 340, height: 460, background: '#26262c', border: '1px solid #3a3a42', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
          <div className="flex items-center gap-2.5 px-4 py-3" style={{ background: '#2e2e35', borderBottom: '1px solid #3a3a42' }}>
            <div className="rounded-lg flex items-center justify-center" style={{ width: 32, height: 32, background: '#5b6af0', fontSize: '0.9rem' }}>⚖️</div>
            <div><div className="text-sm font-semibold">WorkFair AI</div><div className="text-xs" style={{ color: '#10b981' }}>● Online</div></div>
            <button onClick={() => setOpen(false)} className="ml-auto text-sm" style={{ color: '#6b6b7a' }}>✕</button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.map((m, i) => (
              <div key={i} className={`text-sm px-3 py-2 rounded-xl max-w-[88%] leading-relaxed ${m.role === 'user' ? 'ml-auto' : ''}`}
                style={m.role === 'user' ? { background: '#5b6af0', color: '#fff', borderBottomRightRadius: 4 } : { background: '#2e2e35', border: '1px solid #3a3a42', borderBottomLeftRadius: 4 }}>
                {m.content}
              </div>
            ))}
            {loading && <div className="text-sm px-3 py-2 rounded-xl italic" style={{ background: '#2e2e35', border: '1px solid #3a3a42', color: '#6b6b7a', maxWidth: '70%', borderBottomLeftRadius: 4 }}>Thinking...</div>}
            <div ref={endRef} />
          </div>

          <div className="flex gap-2 p-3" style={{ borderTop: '1px solid #3a3a42' }}>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Ask anything..." className="flex-1 rounded-lg px-3 py-2 text-sm outline-none" style={{ background: '#242429', border: '1.5px solid #3a3a42', color: '#e4e4eb' }} />
            <button onClick={send} disabled={loading} className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#5b6af0', color: '#fff', flexShrink: 0 }}>➤</button>
          </div>
        </div>
      )}
      <button onClick={() => setOpen(o => !o)} className="w-12 h-12 rounded-full flex items-center justify-center text-xl transition-transform" style={{ background: '#5b6af0', color: '#fff', boxShadow: '0 8px 24px rgba(91,106,240,0.4)' }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.08)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}>
        {open ? '✕' : '⚖️'}
      </button>
    </div>
  )
}
