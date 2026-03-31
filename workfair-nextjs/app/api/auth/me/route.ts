import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { sql } from '@/lib/db'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const users = await sql`SELECT id, name, email, role, department, avatar_color, work_score FROM users WHERE id = ${session.id}`
  if (!users[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ user: users[0] })
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.delete('wf_token')
  return res
}
