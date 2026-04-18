import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { calculatePrizes } from '@/lib/draw-engine'

export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { data: draw } = await supabase
    .from('draws')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!draw) return NextResponse.json({ error: 'Draw not found.' }, { status: 404 })

  if (draw.status !== 'simulated') {
    return NextResponse.json(
      { error: 'Run a simulation first before publishing.' },
      { status: 400 }
    )
  }

  const { data: results } = await supabase
    .from('draw_results')
    .select('matched_count')
    .eq('draw_id', params.id)

  const count5 = results?.filter((r) => r.matched_count === 5).length ?? 0
  const count4 = results?.filter((r) => r.matched_count === 4).length ?? 0
  const count3 = results?.filter((r) => r.matched_count === 3).length ?? 0

  const prizes = calculatePrizes(
    draw.total_prize_pool,
    draw.jackpot_rollover,
    count5,
    count4,
    count3
  )

  await supabase
    .from('draws')
    .update({
      status: 'published',
      jackpot_rollover: Math.round(prizes.newRollover),
      updated_at: new Date().toISOString(),
    })
    .eq('id', params.id)

  return NextResponse.json({ published: true, winners: results?.length ?? 0 })
}
