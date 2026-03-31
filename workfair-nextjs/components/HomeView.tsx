'use client'

export default function HomeView({ user, tasks, users, notifications, onConfirm, onViewChange }: {
  user: any; tasks: any[]; users: any[]; notifications: any[]; onConfirm: (id: number) => void; onViewChange: (v: any) => void
}) {
  const myTasks = tasks.filter(t => t.assignee_id === user.id)
  const confirmedTasks = myTasks.filter(t => t.confirmed_at)
  const pendingConfirm = tasks.filter(t => t.confirmer_id === user.id && t.status === 'review' && !t.confirmed_at)
  const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }
  const maxScore = Math.max(...users.map(u => u.work_score || 0), 1)

  const dueSoon = myTasks.filter(t => t.status !== 'done' && t.due_date).slice(0, 5)

  return (
    <div className="p-6 max-w-5xl fade-up">
      <h1 className="text-2xl font-bold mb-1">{greeting()}, {user.name.split(' ')[0]} 👋</h1>
      <p className="text-sm mb-6" style={{ color: '#9898a8' }}>{new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Work Score', value: user.work_score || 0, color: '#818cf8', sub: `#${users.findIndex(u => u.id === user.id) + 1} in team` },
          { label: 'Tasks Confirmed', value: confirmedTasks.length, color: '#10b981', sub: `${pendingConfirm.length} awaiting review` },
          { label: 'Total Tasks', value: myTasks.length, color: '#f59e0b', sub: `${myTasks.filter(t => t.status === 'in_progress').length} in progress` },
        ].map(s => (
          <div key={s.label} className="rounded-xl p-4 transition-colors" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
            <div className="text-xs font-medium mb-1" style={{ color: '#9898a8' }}>{s.label}</div>
            <div className="text-3xl font-bold font-mono" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs mt-1" style={{ color: '#6b6b7a' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Tasks due */}
        <div className="col-span-3 rounded-xl overflow-hidden" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
          <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid #3a3a42' }}>
            <span className="text-sm font-semibold">My Tasks</span>
            <button onClick={() => onViewChange('tasks')} className="text-xs" style={{ color: '#5b6af0' }}>View all →</button>
          </div>
          {dueSoon.length === 0 && <div className="p-6 text-sm text-center" style={{ color: '#6b6b7a' }}>No pending tasks 🎉</div>}
          {dueSoon.map(t => (
            <div key={t.id} className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid #3a3a42' }}>
              <div className="rounded-full flex-shrink-0" style={{ width: 8, height: 8, background: t.status === 'in_progress' ? '#5b6af0' : '#6b6b7a' }} />
              <span className="text-sm flex-1">{t.title}</span>
              {t.tag && <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(91,106,240,0.12)', color: '#818cf8' }}>{t.tag}</span>}
              {t.due_date && <span className="text-xs font-mono" style={{ color: new Date(t.due_date) < new Date() ? '#ef4444' : '#6b6b7a' }}>
                {new Date(t.due_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
              </span>}
            </div>
          ))}
        </div>

        <div className="col-span-2 flex flex-col gap-4">
          {/* Team workload */}
          <div className="rounded-xl" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
            <div className="px-4 py-3" style={{ borderBottom: '1px solid #3a3a42' }}>
              <span className="text-sm font-semibold">Team Workload</span>
            </div>
            <div className="p-4 space-y-3">
              {users.slice(0, 5).map(u => {
                const pct = Math.round((u.work_score / maxScore) * 100)
                return (
                  <div key={u.id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span style={{ color: u.id === user.id ? '#818cf8' : '#e4e4eb' }}>{u.name.split(' ')[0]}</span>
                      <span className="font-mono" style={{ color: '#6b6b7a' }}>{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full" style={{ background: '#2e2e35' }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: u.avatar_color || '#5b6af0' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Pending confirmations */}
          {pendingConfirm.length > 0 && (
            <div className="rounded-xl" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
              <div className="px-4 py-3" style={{ borderBottom: '1px solid #3a3a42' }}>
                <span className="text-sm font-semibold">Need Your Confirmation</span>
              </div>
              {pendingConfirm.slice(0, 2).map(t => (
                <div key={t.id} className="p-3" style={{ borderBottom: '1px solid #3a3a42' }}>
                  <div className="text-xs font-medium mb-2">{t.assignee_name} — {t.title}</div>
                  <button onClick={() => onConfirm(t.id)} className="w-full py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)' }}>
                    ✅ Confirm Task
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
