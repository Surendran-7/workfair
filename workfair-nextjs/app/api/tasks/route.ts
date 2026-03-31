import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const assigneeId = searchParams.get('assignee_id')

  let tasks
  if (status && assigneeId) {
    tasks = await sql`
      SELECT t.*, 
        u1.name as assignee_name, u1.avatar_color as assignee_color,
        u2.name as confirmer_name
      FROM tasks t
      LEFT JOIN users u1 ON t.assignee_id = u1.id
      LEFT JOIN users u2 ON t.confirmer_id = u2.id
      WHERE t.status = ${status} AND t.assignee_id = ${assigneeId}
      ORDER BY t.created_at DESC`
  } else if (status) {
    tasks = await sql`
      SELECT t.*, 
        u1.name as assignee_name, u1.avatar_color as assignee_color,
        u2.name as confirmer_name
      FROM tasks t
      LEFT JOIN users u1 ON t.assignee_id = u1.id
      LEFT JOIN users u2 ON t.confirmer_id = u2.id
      WHERE t.status = ${status}
      ORDER BY t.created_at DESC`
  } else if (assigneeId) {
    tasks = await sql`
      SELECT t.*, 
        u1.name as assignee_name, u1.avatar_color as assignee_color,
        u2.name as confirmer_name
      FROM tasks t
      LEFT JOIN users u1 ON t.assignee_id = u1.id
      LEFT JOIN users u2 ON t.confirmer_id = u2.id
      WHERE t.assignee_id = ${assigneeId}
      ORDER BY t.created_at DESC`
  } else {
    tasks = await sql`
      SELECT t.*, 
        u1.name as assignee_name, u1.avatar_color as assignee_color,
        u2.name as confirmer_name
      FROM tasks t
      LEFT JOIN users u1 ON t.assignee_id = u1.id
      LEFT JOIN users u2 ON t.confirmer_id = u2.id
      ORDER BY t.created_at DESC`
  }

  return NextResponse.json({ tasks })
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const { title, description, assignee_id, confirmer_id, team_id, priority, tag, hours_spent, due_date } = body

    const scoreMap: Record<string, number> = { low: 30, medium: 60, high: 100 }
    const score = scoreMap[priority] || 60

    const result = await sql`
      INSERT INTO tasks (title, description, assignee_id, confirmer_id, team_id, priority, tag, hours_spent, score_value, due_date, status)
      VALUES (${title}, ${description || ''}, ${assignee_id || session.id}, ${confirmer_id || null}, ${team_id || null}, ${priority || 'medium'}, ${tag || 'Dev'}, ${hours_spent || null}, ${score}, ${due_date || null}, 'todo')
      RETURNING *`

    // Notify confirmer
    if (confirmer_id) {
      await sql`
        INSERT INTO notifications (user_id, message, type)
        VALUES (${confirmer_id}, ${`${session.name} added a task that needs your confirmation: "${title}"`}, 'pending')`
    }

    return NextResponse.json({ task: result[0] }, { status: 201 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
  }
}
