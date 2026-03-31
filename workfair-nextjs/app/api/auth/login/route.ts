import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { sql } from '@/lib/db'
import { signToken } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()
    if (!email || !password)
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 })

    const users = await sql`SELECT * FROM users WHERE email = ${email} LIMIT 1`
    const user = users[0]
    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })

    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })

    const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role })

    const res = NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department, avatar_color: user.avatar_color, work_score: user.work_score }
    })
    res.cookies.set('wf_token', token, { httpOnly: false, maxAge: 60 * 60 * 24 * 7, path: '/', sameSite: 'lax' })
    return res
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
