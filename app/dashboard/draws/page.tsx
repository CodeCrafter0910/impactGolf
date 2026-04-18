import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getStatusColor } from '@/lib/utils'
import { getMonthName } from '@/lib/draw-engine'
import { Trophy, Hash } from 'lucide-react'

export default async function DrawsPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: publishedDraws } = await supabase
    .from('draws')
    .select('*')
    .eq('status', 'published')
    .order('year', { ascending: false })
    .order('month', { ascending: false })

  const { data: myResults } = await supabase
    .from('draw_results')
    .select('*, draw:draws(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const myResultMap = new Map(myResults?.map((r) => [r.draw_id, r]))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Prize Draws</h1>
        <p className="text-slate-400 text-sm mt-1">
          Monthly draws based on your entered Stableford scores.
        </p>
      </div>

      {myResults && myResults.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-slate-300 mb-3">Your Winnings</h2>
          <div className="space-y-3">
            {myResults.map((result) => (
              <div
                key={result.id}
                className="flex items-center justify-between p-4 rounded-xl bg-amber-400/5 border border-amber-400/20"
              >
                <div>
                  <p className="text-sm font-medium text-white">
                    {getMonthName(result.draw?.month)} {result.draw?.year} —{' '}
                    {result.matched_count}-number match
                  </p>
                  <span
                    className={`text-xs mt-1 inline-block px-2 py-0.5 rounded-full ${getStatusColor(result.payment_status)}`}
                  >
                    {result.payment_status}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold text-amber-400">
                    €{(result.prize_amount / 100).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-slate-300 mb-3">Draw Results</h2>
        {publishedDraws && publishedDraws.length > 0 ? (
          <div className="space-y-4">
            {publishedDraws.map((draw) => {
              const myResult = myResultMap.get(draw.id)

              return (
                <div
                  key={draw.id}
                  className="p-5 rounded-2xl bg-slate-900 border border-white/5"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-white">
                        {getMonthName(draw.month)} {draw.year} Draw
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Prize pool: €{(draw.total_prize_pool / 100).toFixed(2)}
                        {draw.jackpot_rollover > 0 &&
                          ` + €${(draw.jackpot_rollover / 100).toFixed(2)} rollover`}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(draw.status)}`}>
                      {draw.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <Hash size={13} className="text-slate-500" />
                    <span className="text-xs text-slate-500">Winning numbers:</span>
                    <div className="flex gap-1.5">
                      {draw.numbers?.map((n: number) => (
                        <span
                          key={n}
                          className="w-7 h-7 rounded-full bg-teal-500/20 border border-teal-500/30 text-teal-300 text-xs font-bold flex items-center justify-center"
                        >
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>

                  {myResult ? (
                    <div className="flex items-center justify-between p-3 rounded-lg bg-amber-400/10 border border-amber-400/20">
                      <span className="text-sm text-amber-300 font-medium">
                        You matched {myResult.matched_count} numbers!
                      </span>
                      <span className="text-sm font-bold text-amber-400">
                        €{(myResult.prize_amount / 100).toFixed(2)}
                      </span>
                    </div>
                  ) : (
                    <div className="p-3 rounded-lg bg-slate-800 text-xs text-slate-500">
                      You did not win this draw.
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-16 rounded-2xl bg-slate-900 border border-white/5">
            <Trophy size={36} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">No draws published yet</p>
            <p className="text-slate-600 text-sm mt-1">
              Keep your scores up to date — draws run every month.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
