import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const complaints = await sql`
    SELECT id, complaint_type, severity, routed_to, status, submitted_at, resolved_at
    FROM complaints
    WHERE reporter_id = ${session.id}
    ORDER BY submitted_at DESC`

  return NextResponse.json({ complaints })
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { complaint_type, severity, description, routed_to } = await req.json()
    if (!complaint_type || !description)
      return NextResponse.json({ error: 'Type and description required' }, { status: 400 })

    const result = await sql`
      INSERT INTO complaints (reporter_id, complaint_type, severity, description, routed_to, status)
      VALUES (${session.id}, ${complaint_type}, ${severity || 'medium'}, ${description}, ${routed_to || 'HR Department'}, 'submitted')
      RETURNING id, complaint_type, severity, routed_to, status, submitted_at`

    return NextResponse.json({ complaint: result[0] }, { status: 201 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
