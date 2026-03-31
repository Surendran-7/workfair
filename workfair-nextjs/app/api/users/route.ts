import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const users = await sql`
    SELECT 
      u.id, u.name, u.email, u.department, u.role, u.avatar_color, u.work_score,
      COUNT(DISTINCT t.id) FILTER (WHERE t.assignee_id = u.id) as total_tasks,
      COUNT(DISTINCT t.id) FILTER (WHERE t.assignee_id = u.id AND t.status = 'done' AND t.confirmed_at IS NOT NULL) as confirmed_tasks
    FROM users u
    LEFT JOIN tasks t ON t.assignee_id = u.id
    GROUP BY u.id
    ORDER BY u.work_score DESC
  `

  return NextResponse.json({ users })
}
