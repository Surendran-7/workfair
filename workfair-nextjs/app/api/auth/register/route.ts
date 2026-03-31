import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { sql } from '@/lib/db'
import { signToken } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, department, role } = await req.json()
    if (!name || !email || !password)
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 })

    const existing = await sql`SELECT id FROM users WHERE email = ${email} LIMIT 1`
    if (existing.length > 0)
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 })

    const colors = ['#5b6af0', '#10b981', '#f59e0b', '#7c4dff', '#ef4444', '#06b6d4']
    const avatarColor = colors[Math.floor(Math.random() * colors.length)]
    const passwordHash = await bcrypt.hash(password, 10)

    const result = await sql`
      INSERT INTO users (name, email, password_hash, department, role, avatar_color, work_score)
      VALUES (${name}, ${email}, ${passwordHash}, ${department || 'IT'}, ${role || 'Team Member'}, ${avatarColor}, 0)
      RETURNING id, name, email, role, department, avatar_color, work_score
    `
    const user = result[0]
    const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role })

    const res = NextResponse.json({ user })
    res.cookies.set('wf_token', token, { httpOnly: false, maxAge: 60 * 60 * 24 * 7, path: '/', sameSite: 'lax' })
        return res
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
