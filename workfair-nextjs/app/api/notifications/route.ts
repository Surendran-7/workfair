import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const notifications = await sql`
    SELECT * FROM notifications
    WHERE user_id = ${session.id}
    ORDER BY created_at DESC
    LIMIT 20`

  return NextResponse.json({ notifications })
}

export async function PATCH(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await sql`UPDATE notifications SET read = true WHERE user_id = ${session.id}`
  return NextResponse.json({ ok: true })
}
