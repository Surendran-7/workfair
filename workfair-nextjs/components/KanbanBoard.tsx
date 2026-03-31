'use client'

const COLS = [
  { id: 'todo', label: 'To Do', color: '#6b6b7a' },
  { id: 'in_progress', label: 'In Progress', color: '#5b6af0' },
  { id: 'review', label: 'In Review', color: '#f59e0b' },
  { id: 'done', label: 'Done', color: '#10b981' },
]

const TAG_COLORS: Record<string, { bg: string; text: string }> = {
  Dev:    { bg: 'rgba(91,106,240,0.15)',  text: '#818cf8' },
  Design: { bg: 'rgba(245,158,11,0.15)', text: '#f59e0b' },
  QA:     { bg: 'rgba(16,185,129,0.15)', text: '#10b981' },
  HR:     { bg: 'rgba(239,68,68,0.15)',  text: '#ef4444' },
}

const PRIORITY_COLORS: Record<string, string> = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' }

export default function KanbanBoard({ tasks, currentUser, onUpdate, showToast }: {
  tasks: any[]; currentUser: any; onUpdate: () => void; showToast: (m: string) => void
}) {
  const tasksByStatus = (status: string) => tasks.filter(t => t.status === status)

  const moveTask = async (taskId: number, status: string) => {
    await fetch(`/api/tasks/${taskId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }), credentials: 'include' })
    onUpdate()
    showToast('Task moved!')
  }

  const confirmTask = async (task: any) => {
    const res = await fetch(`/api/tasks/${task.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'confirm' }), credentials: 'include' })
    const data = await res.json()
    onUpdate()
    showToast(`✅ Confirmed! +${data.points || 0}pts awarded`)
  }

  const flagTask = async (task: any) => {
    await fetch(`/api/tasks/${task.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'flag' }), credentials: 'include' })
    onUpdate()
    showToast('🚩 Task flagged (-20pts)')
  }

  return (
    <div className="kanban-board">
      {COLS.map(col => {
        const colTasks = tasksByStatus(col.id)
        return (
          <div key={col.id} style={{ minWidth: 272, maxWidth: 272, flexShrink: 0 }}>
            <div className="flex items-center gap-2 mb-3 px-1">
              <div className="rounded-full" style={{ width: 10, height: 10, background: col.color }} />
              <span className="text-sm font-semibold">{col.label}</span>
              <span className="text-xs px-1.5 py-0.5 rounded-full font-mono ml-1" style={{ background: '#242429', color: '#6b6b7a' }}>{colTasks.length}</span>
            </div>

            <div className="space-y-2">
              {colTasks.map(task => {
                const tagStyle = TAG_COLORS[task.tag] || TAG_COLORS.Dev
                const isConfirmer = task.confirmer_id === currentUser.id
                const isAssignee = task.assignee_id === currentUser.id
                const initials = (task.assignee_name || '').split(' ').map((w: string) => w[0]).join('').slice(0, 2)

                return (
                  <div key={task.id} className="rounded-xl p-3.5 relative transition-all" style={{ background: '#26262c', border: '1px solid #3a3a42', cursor: 'pointer' }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = '#45454f')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = '#3a3a42')}>

                    {/* Priority bar */}
                    <div className="absolute left-0 top-0 bottom-0 rounded-l-xl" style={{ width: 3, background: PRIORITY_COLORS[task.priority] || '#6b6b7a' }} />

                    <div className="flex items-center gap-2 mb-2">
                      {task.tag && <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: tagStyle.bg, color: tagStyle.text }}>{task.tag}</span>}
                      {task.flagged && <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>Flagged</span>}
                    </div>

                    <div className="text-sm font-semibold mb-1 leading-snug">{task.title}</div>
                    {task.description && <div className="text-xs mb-2.5 leading-relaxed" style={{ color: '#9898a8' }}>{task.description.slice(0, 80)}{task.description.length > 80 ? '...' : ''}</div>}

                    <div className="flex items-center gap-2 text-xs" style={{ color: '#6b6b7a' }}>
                      {task.due_date && <span className={new Date(task.due_date) < new Date() && task.status !== 'done' ? 'text-red-400' : ''}>📅 {new Date(task.due_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>}
                      <span className="flex-1" />
                      {task.assignee_name && (
                        <div title={task.assignee_name} className="rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ width: 22, height: 22, background: task.assignee_color || '#5b6af0' }}>
                          {initials}
                        </div>
                      )}
                    </div>

                    {/* Confirm/Flag buttons for confirmer */}
                    {isConfirmer && task.status === 'review' && !task.confirmed_at && (
                      <div className="flex gap-1.5 mt-2.5">
                        <button onClick={() => confirmTask(task)} className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)' }}>✅ Confirm</button>
                        <button onClick={() => flagTask(task)} className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}>🚩 Flag</button>
                      </div>
                    )}

                    {/* Move to review button for assignee */}
                    {isAssignee && task.status === 'in_progress' && (
                      <button onClick={() => moveTask(task.id, 'review')} className="w-full mt-2.5 py-1.5 rounded-lg text-xs font-semibold" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>→ Submit for Review</button>
                    )}

                    {task.status === 'done' && task.confirmed_at && (
                      <div className="mt-2 text-xs" style={{ color: '#10b981' }}>✅ Confirmed · +{task.score_value}pts</div>
                    )}
                  </div>
                )
              })}

              <button onClick={() => showToast('Use "New Task" button to add a task')} className="w-full py-2 rounded-xl text-sm transition-colors" style={{ border: '1.5px dashed #3a3a42', color: '#6b6b7a', background: 'transparent' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#242429'; (e.currentTarget as HTMLElement).style.color = '#9898a8' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#6b6b7a' }}>
                ＋ Add task
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
