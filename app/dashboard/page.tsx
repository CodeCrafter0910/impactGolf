import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatDate, getStatusColor } from '@/lib/utils'
import { Target, Trophy, Heart, CreditCard, ArrowRight, AlertCircle } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .single()

  const { data: scores } = await supabase
    .from('golf_scores')
    .select('*')
    .eq('user_id', user.id)
    .order('played_date', { ascending: false })
    .limit(5)

  const { data: charitySelection } = await supabase
    .from('charity_selections')
    .select('*, charity:charities(*)')
    .eq('user_id', user.id)
    .single()

  const { data: winnings } = await supabase
    .from('draw_results')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const { data: upcomingDraw } = await supabase
    .from('draws')
    .select('*')
    .eq('status', 'pending')
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(1)
    .single()

  const totalWon = winnings?.reduce((sum, w) => sum + (w.prize_amount || 0), 0) ?? 0
  const isActive = subscription?.status === 'active'

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Welcome back, {profile?.full_name?.split(' ')[0] ?? 'Golfer'}
        </h1>
        <p className="text-slate-400 text-sm mt-1">Here is your current performance and impact.</p>
      </div>

      {!isActive && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-400/10 border border-amber-400/20">
          <AlertCircle size={18} className="text-amber-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm text-amber-300 font-medium">Subscription inactive</p>
            <p className="text-xs text-amber-400/70 mt-0.5">
              Activate your subscription to enter draws and track scores.{' '}
              <Link href="/api/stripe/checkout" className="underline">
                Subscribe now
              </Link>
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Subscription',
            value: subscription?.status ?? 'inactive',
            sub: subscription?.plan ? `${subscription.plan} plan` : 'No plan',
            icon: CreditCard,
            color: 'text-teal-400',
            bg: 'bg-teal-400/10',
            badge: true,
          },
          {
            label: 'Scores Entered',
            value: String(scores?.length ?? 0),
            sub: 'of 5 maximum',
            icon: Target,
            color: 'text-emerald-400',
            bg: 'bg-emerald-400/10',
          },
          {
            label: 'Charity',
            value: charitySelection?.charity?.name ?? 'Not selected',
            sub: charitySelection ? `${charitySelection.percentage}% contribution` : 'Choose one',
            icon: Heart,
            color: 'text-pink-400',
            bg: 'bg-pink-400/10',
          },
          {
            label: 'Total Won',
            value: `€${(totalWon / 100).toFixed(2)}`,
            sub: `${winnings?.length ?? 0} prizes`,
            icon: Trophy,
            color: 'text-amber-400',
            bg: 'bg-amber-400/10',
          },
        ].map(({ label, value, sub, icon: Icon, color, bg, badge }) => (
          <div key={label} className="p-5 rounded-2xl bg-slate-900 border border-white/5">
            <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
              <Icon size={16} className={color} />
            </div>
            <div className="text-xs text-slate-500 mb-1">{label}</div>
            {badge ? (
              <div className={`text-sm font-semibold px-2 py-0.5 rounded-full inline-block ${getStatusColor(value)}`}>
                {value}
              </div>
            ) : (
              <div className="text-sm font-semibold text-white truncate">{value}</div>
            )}
            <div className="text-xs text-slate-500 mt-1">{sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900 border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Recent Scores</h2>
            <Link
              href="/dashboard/scores"
              className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1"
            >
              Manage <ArrowRight size={12} />
            </Link>
          </div>

          {scores && scores.length > 0 ? (
            <div className="space-y-2">
              {scores.map((score) => (
                <div
                  key={score.id}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-slate-800"
                >
                  <span className="text-sm text-slate-400">{formatDate(score.played_date)}</span>
                  <span className="text-sm font-bold text-white">{score.score} pts</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Target size={28} className="text-slate-700 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No scores yet</p>
              <Link
                href="/dashboard/scores"
                className="text-xs text-teal-400 hover:underline mt-1 inline-block"
              >
                Add your first score
              </Link>
            </div>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Prize History</h2>
            <Link
              href="/dashboard/draws"
              className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1"
            >
              View draws <ArrowRight size={12} />
            </Link>
          </div>

          {winnings && winnings.length > 0 ? (
            <div className="space-y-2">
              {winnings.slice(0, 5).map((win) => (
                <div
                  key={win.id}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-slate-800"
                >
                  <div>
                    <span className="text-sm text-slate-300">
                      {win.matched_count}-number match
                    </span>
                    <span
                      className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${getStatusColor(win.payment_status)}`}
                    >
                      {win.payment_status}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-amber-400">
                    €{(win.prize_amount / 100).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy size={28} className="text-slate-700 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No winnings yet</p>
              <p className="text-xs text-slate-600 mt-1">Enter your scores and wait for the next draw</p>
            </div>
          )}
        </div>
      </div>

      {upcomingDraw && (
        <div className="p-5 rounded-2xl bg-teal-500/5 border border-teal-500/20 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-teal-300">Next draw scheduled</p>
            <p className="text-xs text-teal-400/70 mt-0.5">
              Make sure your scores are up to date before the draw runs.
            </p>
          </div>
          <Link
            href="/dashboard/scores"
            className="text-sm px-4 py-2 rounded-lg bg-teal-500 text-white font-medium hover:bg-teal-400 transition-colors shrink-0"
          >
            Update Scores
          </Link>
        </div>
      )}
    </div>
  )
}
