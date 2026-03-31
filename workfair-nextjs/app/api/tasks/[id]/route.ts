import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const taskId = parseInt(params.id)
  const body = await req.json()
  const { action, status, flag_reason } = body

  try {
    if (action === 'confirm') {
      const tasks = await sql`SELECT * FROM tasks WHERE id = ${taskId} LIMIT 1`
      const task = tasks[0]
      if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 })

      // Award score to assignee
      await sql`UPDATE users SET work_score = work_score + ${task.score_value} WHERE id = ${task.assignee_id}`

      // Mark task confirmed
      await sql`UPDATE tasks SET status = 'done', confirmed_at = NOW(), updated_at = NOW() WHERE id = ${taskId}`

      // Notify assignee
      await sql`
        INSERT INTO notifications (user_id, message, type)
        VALUES (${task.assignee_id}, ${`${session.name} confirmed your task "${task.title}" (+${task.score_value}pts)`}, 'confirm')`

      return NextResponse.json({ ok: true, points: task.score_value })
    }

    if (action === 'flag') {
      const tasks = await sql`SELECT * FROM tasks WHERE id = ${taskId} LIMIT 1`
      const task = tasks[0]
      if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 })

      // Deduct 20 pts
      await sql`UPDATE users SET work_score = GREATEST(0, work_score - 20) WHERE id = ${task.assignee_id}`
      await sql`UPDATE tasks SET flagged = true, flag_reason = ${flag_reason || 'Unverified'}, status = 'todo', updated_at = NOW() WHERE id = ${taskId}`

      await sql`
        INSERT INTO notifications (user_id, message, type)
        VALUES (${task.assignee_id}, ${`Your task "${task.title}" was flagged (-20pts)`}, 'flag')`

      return NextResponse.json({ ok: true })
    }

    if (status) {
      await sql`UPDATE tasks SET status = ${status}, updated_at = NOW() WHERE id = ${taskId}`
      return NextResponse.json({ ok: true })
    }

    return NextResponse.json({ error: 'No valid action' }, { status: 400 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await sql`DELETE FROM tasks WHERE id = ${parseInt(params.id)}`
  return NextResponse.json({ ok: true })
}
