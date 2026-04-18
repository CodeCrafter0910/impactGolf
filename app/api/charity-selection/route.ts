import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('charity_selections')
    .select('*, charity:charities(*)')
    .eq('user_id', user.id)
    .single()

  if (error && error.code !== 'PGRST116') {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data ?? null)
}

export async function POST(request: Request) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { charity_id, percentage } = body

  if (!charity_id) return NextResponse.json({ error: 'Charity is required.' }, { status: 400 })

  const pct = parseInt(percentage ?? '10')
  if (pct < 10 || pct > 100) {
    return NextResponse.json({ error: 'Percentage must be between 10 and 100.' }, { status: 400 })
  }

  const { data: existing } = await supabase
    .from('charity_selections')
    .select('id')
    .eq('user_id', user.id)
    .single()

  let result
  if (existing) {
    const { data, error } = await supabase
      .from('charity_selections')
      .update({ charity_id, percentage: pct, updated_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .select()
      .single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    result = data
  } else {
    const { data, error } = await supabase
      .from('charity_selections')
      .insert({ user_id: user.id, charity_id, percentage: pct })
      .select()
      .single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    result = data
  }

  return NextResponse.json(result)
}
