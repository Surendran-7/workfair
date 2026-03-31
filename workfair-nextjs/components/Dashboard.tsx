'use client'
import { useState, useEffect, useCallback } from 'react'
import KanbanBoard from './KanbanBoard'
import HomeView from './HomeView'
import { TasksView, ReportsView, SafetyView, AddTaskModal, ChatBot } from './views'

const VIEWS = ['home', 'board', 'tasks', 'reports', 'safety', 'inbox'] as const
type View = typeof VIEWS[number]

export default function Dashboard({ user, onLogout }: { user: any; onLogout: () => void }) {
  const [view, setView] = useState<View>('home')
  const [notifications, setNotifications] = useState<any[]>([])
  const [showModal, setShowModal] = useState(false)
  const [users, setUsers] = useState<any[]>([])
  const [tasks, setTasks] = useState<any[]>([])
  const [toast, setToast] = useState('')

  const initials = user.name.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2)

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const loadData = useCallback(async () => {
    const [nRes, uRes, tRes] = await Promise.all([
      fetch('/api/notifications', { credentials: 'include' }), 
      fetch('/api/users', { credentials: 'include' }), 
      fetch('/api/tasks', { credentials: 'include' })
    ])
    if (nRes.ok) { const d = await nRes.json(); setNotifications(d.notifications || []) }
    if (uRes.ok) { const d = await uRes.json(); setUsers(d.users || []) }
    if (tRes.ok) { const d = await tRes.json(); setTasks(d.tasks || []) }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const handleLogout = async () => {
    await fetch('/api/auth/me', { method: 'DELETE', credentials: 'include' })
    onLogout()
  }

  const unread = notifications.filter(n => !n.read).length

  const navItems = [
    { id: 'home', icon: '🏠', label: 'Home' },
    { id: 'inbox', icon: '📥', label: 'Inbox', count: unread },
    { id: 'tasks', icon: '✅', label: 'My Tasks' },
    { id: 'board', icon: '📋', label: 'Board' },
    { id: 'reports', icon: '📊', label: 'Reports' },
    { id: 'safety', icon: '🛡️', label: 'Safety' },
  ]

  const titles: Record<string, string> = { home: 'Home', inbox: 'Inbox', tasks: 'My Tasks', board: 'Kanban Board', reports: 'Reports & Analytics', safety: 'Safety & Well-being' }

  return (
    <div className="flex min-h-screen" style={{ background: '#141417' }}>

      {/* SIDEBAR */}
      <aside className="fixed top-0 left-0 flex flex-col z-50" style={{ width: 220, minHeight: '100vh', background: '#141417', borderRight: '1px solid #3a3a42' }}>
        <div style={{ padding: '1rem', borderBottom: '1px solid #3a3a42' }}>
          <div className="flex items-center gap-2 mb-4">
            <div className="rounded-lg flex items-center justify-center text-base" style={{ width: 28, height: 28, background: '#5b6af0' }}>⚖️</div>
            <span className="font-bold text-base tracking-tight">WorkFair</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs" style={{ background: '#242429', border: '1.5px solid #3a3a42', color: '#6b6b7a' }}>
            🔍 <span className="flex-1">Search...</span><span className="text-xs px-1 rounded" style={{ background: '#2e2e35', fontFamily: 'monospace' }}>⌘K</span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setView(item.id as View)}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors text-left"
              style={{ color: view === item.id ? '#818cf8' : '#9898a8', background: view === item.id ? 'rgba(91,106,240,0.12)' : 'transparent' }}>
              <span className="text-base">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {item.count ? <span className="text-xs px-1.5 py-0.5 rounded-full font-mono" style={{ background: '#2e2e35', color: '#9898a8' }}>{item.count}</span> : null}
            </button>
          ))}

          <div style={{ borderTop: '1px solid #3a3a42', marginTop: '0.75rem', paddingTop: '0.75rem' }}>
            <div className="text-xs font-semibold uppercase tracking-wider mb-2 px-2" style={{ color: '#6b6b7a' }}>Projects</div>
            {[{ color: '#5b6af0', name: 'Sprint Q1 2026' }, { color: '#10b981', name: 'Backend API' }, { color: '#f59e0b', name: 'UI Redesign' }].map(p => (
              <button key={p.name} onClick={() => setView('board')} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors" style={{ color: '#9898a8' }}>
                <div className="rounded-full" style={{ width: 8, height: 8, background: p.color, flexShrink: 0 }} />
                {p.name}
              </button>
            ))}
          </div>
        </nav>

        <div style={{ borderTop: '1px solid #3a3a42', padding: '0.75rem' }}>
          <div className="flex items-center gap-2 px-1 py-1 rounded-lg cursor-pointer" style={{ transition: 'background 0.15s' }} onClick={handleLogout}>
            <div className="rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ width: 30, height: 30, background: user.avatar_color || '#5b6af0' }}>{initials}</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold truncate">{user.name}</div>
              <div className="text-xs" style={{ color: '#6b6b7a' }}>{user.role}</div>
            </div>
            <span className="text-xs" style={{ color: '#6b6b7a' }}>⏻</span>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex flex-col flex-1" style={{ marginLeft: 220 }}>
        {/* TOPBAR */}
        <div className="flex items-center gap-3 sticky top-0 z-40 px-6" style={{ height: 52, background: '#141417', borderBottom: '1px solid #3a3a42' }}>
          <span className="font-semibold text-sm flex-1">{titles[view]}</span>
          <div className="flex items-center gap-2">
            <div className="flex -space-x-1.5">
              {users.slice(0, 4).map(u => (
                <div key={u.id} title={u.name} className="rounded-full flex items-center justify-center text-xs font-bold text-white border-2" style={{ width: 26, height: 26, background: u.avatar_color, borderColor: '#141417' }}>
                  {u.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
                </div>
              ))}
            </div>
            <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold" style={{ background: '#5b6af0', color: '#fff' }}>
              + New Task
            </button>
          </div>
        </div>

        {/* CONTENT */}
        <main className="flex-1 overflow-auto">
          {view === 'home' && <HomeView user={user} tasks={tasks} users={users} notifications={notifications} onConfirm={async (taskId) => { await fetch(`/api/tasks/${taskId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'confirm' }) }); loadData(); showToast('✅ Task confirmed!') }} onViewChange={setView} />}
          {view === 'board' && <KanbanBoard tasks={tasks} currentUser={user} onUpdate={loadData} showToast={showToast} />}
          {view === 'tasks' && <TasksView tasks={tasks} currentUser={user} onUpdate={loadData} showToast={showToast} />}
          {view === 'reports' && <ReportsView users={users} tasks={tasks} />}
          {view === 'safety' && <SafetyView userId={user.id} showToast={showToast} />}
          {view === 'inbox' && <InboxView notifications={notifications} onMarkRead={async () => { await fetch('/api/notifications', { method: 'PATCH' }); loadData() }} />}
        </main>
      </div>

      {/* MODALS */}
      {showModal && <AddTaskModal users={users} currentUser={user} onClose={() => setShowModal(false)} onCreated={() => { setShowModal(false); loadData(); showToast('📤 Task created!') }} />}
      <ChatBot user={user} />

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-lg text-sm z-50 transition-all" style={{ background: '#26262c', border: '1px solid #45454f', boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}>
          {toast}
        </div>
      )}
    </div>
  )
}

function InboxView({ notifications, onMarkRead }: { notifications: any[]; onMarkRead: () => void }) {
  const icons: Record<string, string> = { confirm: '✅', flag: '🚩', pending: '👆' }
  return (
    <div className="p-6 max-w-2xl fade-up">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">Inbox</h2>
          <p className="text-sm" style={{ color: '#9898a8' }}>{notifications.filter(n => !n.read).length} unread</p>
        </div>
        <button onClick={onMarkRead} className="text-xs px-3 py-1.5 rounded-lg" style={{ background: '#242429', border: '1px solid #3a3a42', color: '#9898a8' }}>Mark all read</button>
      </div>
      <div className="rounded-xl overflow-hidden" style={{ background: '#26262c', border: '1px solid #3a3a42' }}>
        {notifications.length === 0 && <div className="p-8 text-center text-sm" style={{ color: '#6b6b7a' }}>No notifications yet</div>}
        {notifications.map(n => (
          <div key={n.id} className="flex items-center gap-3 px-4 py-3.5" style={{ borderBottom: '1px solid #3a3a42', background: n.read ? 'transparent' : 'rgba(91,106,240,0.04)' }}>
            <span className="text-lg">{icons[n.type] || '🔔'}</span>
            <div className="flex-1">
              <div className="text-sm">{n.message}</div>
              <div className="text-xs mt-0.5" style={{ color: '#6b6b7a' }}>{new Date(n.created_at).toLocaleDateString()}</div>
            </div>
            {!n.read && <div className="w-2 h-2 rounded-full" style={{ background: '#5b6af0' }} />}
          </div>
        ))}
      </div>
    </div>
  )
}
