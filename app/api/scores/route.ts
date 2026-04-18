import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('golf_scores')
    .select('*')
    .eq('user_id', user.id)
    .order('played_date', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json(data)
}

export async function POST(request: Request) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { score, played_date } = body

  if (!score || score < 1 || score > 45) {
    return NextResponse.json({ error: 'Score must be between 1 and 45.' }, { status: 400 })
  }

  if (!played_date) {
    return NextResponse.json({ error: 'Date is required.' }, { status: 400 })
  }

  const { data: existing } = await supabase
    .from('golf_scores')
    .select('id')
    .eq('user_id', user.id)
    .order('played_date', { ascending: true })

  if (existing && existing.length >= 5) {
    await supabase.from('golf_scores').delete().eq('id', existing[0].id)
  }

  const { data, error } = await supabase
    .from('golf_scores')
    .insert({ user_id: user.id, score: parseInt(score), played_date })
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json(
        { error: 'A score for this date already exists.' },
        { status: 409 }
      )
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
