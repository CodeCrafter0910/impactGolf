import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  generateRandomNumbers,
  generateAlgorithmicNumbers,
  countMatches,
  calculatePrizes,
} from '@/lib/draw-engine'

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
  if (draw.status === 'published') {
    return NextResponse.json({ error: 'Draw is already published.' }, { status: 400 })
  }

  let drawNumbers: number[]

  if (draw.draw_type === 'algorithmic') {
    const { data: allScores } = await supabase
      .from('golf_scores')
      .select('score')

    const frequencies: Record<number, number> = {}
    allScores?.forEach(({ score }) => {
      frequencies[score] = (frequencies[score] ?? 0) + 1
    })

    drawNumbers = generateAlgorithmicNumbers(frequencies)
  } else {
    drawNumbers = generateRandomNumbers()
  }

  const { data: activeSubscribers } = await supabase
    .from('subscriptions')
    .select('user_id')
    .eq('status', 'active')

  const userIds = activeSubscribers?.map((s) => s.user_id) ?? []

  await supabase
    .from('draw_results')
    .delete()
    .eq('draw_id', params.id)

  const winners: {
    user_id: string
    matched_count: number
    prize_amount: number
    draw_id: string
    payment_status: string
    verified: boolean
  }[] = []

  let count5 = 0
  let count4 = 0
  let count3 = 0

  const userScoreMap: Record<string, number[]> = {}

  for (const userId of userIds) {
    const { data: scores } = await supabase
      .from('golf_scores')
      .select('score')
      .eq('user_id', userId)

    if (!scores || scores.length === 0) continue

    const scoreValues = scores.map((s) => s.score)
    userScoreMap[userId] = scoreValues

    const matched = countMatches(scoreValues, drawNumbers)
    if (matched >= 3) {
      if (matched === 5) count5++
      else if (matched === 4) count4++
      else count3++
    }
  }

  const prizes = calculatePrizes(
    draw.total_prize_pool,
    draw.jackpot_rollover,
    count5,
    count4,
    count3
  )

  for (const userId of userIds) {
    const scoreValues = userScoreMap[userId]
    if (!scoreValues) continue

    const matched = countMatches(scoreValues, drawNumbers)
    if (matched < 3) continue

    let prizeAmount = 0
    if (matched === 5) prizeAmount = Math.round(prizes.jackpot)
    else if (matched === 4) prizeAmount = Math.round(prizes.tier4)
    else if (matched === 3) prizeAmount = Math.round(prizes.tier3)

    winners.push({
      draw_id: params.id,
      user_id: userId,
      matched_count: matched,
      prize_amount: prizeAmount,
      payment_status: 'pending',
      verified: false,
    })
  }

  if (winners.length > 0) {
    await supabase.from('draw_results').insert(winners)
  }

  await supabase
    .from('draws')
    .update({
      numbers: drawNumbers,
      status: 'simulated',
      updated_at: new Date().toISOString(),
    })
    .eq('id', params.id)

  return NextResponse.json({
    numbers: drawNumbers,
    winners: winners.length,
    breakdown: { count5, count4, count3, prizes },
    newRollover: prizes.newRollover,
  })
}
