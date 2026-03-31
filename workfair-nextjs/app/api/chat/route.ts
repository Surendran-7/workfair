import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { messages } = await req.json()

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY || '',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: `You are WorkFair AI, the built-in assistant for WorkFair — a team equity platform that combines task management (like MeisterTask) with peer-confirmed work scoring and anonymous safety reporting.
User: ${session.name}, Role: ${session.role}.
Keep responses concise (2-4 sentences). Help with: logging tasks, understanding work scores, Kanban board usage, peer confirmations, team equity insights, and filing safety complaints anonymously.
Never say you are Claude or built by Anthropic.`,
        messages
      })
    })

    const data = await res.json()
    const reply = data?.content?.[0]?.text || 'Sorry, I could not process that. Please try again.'
    return NextResponse.json({ reply })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ reply: 'AI service unavailable. Please add your ANTHROPIC_API_KEY to .env.local.' })
  }
}
