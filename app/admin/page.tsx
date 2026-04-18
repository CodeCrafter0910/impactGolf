import { createClient } from '@/lib/supabase/server'
import { Users, Trophy, Heart, CreditCard } from 'lucide-react'

export default async function AdminPage() {
  const supabase = createClient()

  const [
    { count: totalUsers },
    { count: activeSubscribers },
    { count: totalCharities },
    { data: draws },
    { data: results },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase
      .from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active'),
    supabase
      .from('charities')
      .select('*', { count: 'exact', head: true })
      .eq('active', true),
    supabase
      .from('draws')
      .select('total_prize_pool, jackpot_rollover')
      .eq('status', 'published'),
    supabase.from('draw_results').select('prize_amount').eq('payment_status', 'pending'),
  ])

  const totalPrizePool =
    draws?.reduce((sum, d) => sum + d.total_prize_pool + d.jackpot_rollover, 0) ?? 0

  const pendingPayouts =
    results?.reduce((sum, r) => sum + r.prize_amount, 0) ?? 0

  const stats = [
    {
      label: 'Total Users',
      value: totalUsers ?? 0,
      icon: Users,
      color: 'text-teal-400',
      bg: 'bg-teal-400/10',
    },
    {
      label: 'Active Subscribers',
      value: activeSubscribers ?? 0,
      icon: CreditCard,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10',
    },
    {
      label: 'Active Charities',
      value: totalCharities ?? 0,
      icon: Heart,
      color: 'text-pink-400',
      bg: 'bg-pink-400/10',
    },
    {
      label: 'Pending Payouts',
      value: `€${(pendingPayouts / 100).toFixed(2)}`,
      icon: Trophy,
      color: 'text-amber-400',
      bg: 'bg-amber-400/10',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Overview</h1>
        <p className="text-slate-400 text-sm mt-1">Platform-wide statistics and activity.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="p-5 rounded-2xl bg-slate-900 border border-white/5">
            <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
              <Icon size={16} className={color} />
            </div>
            <div className="text-xs text-slate-500 mb-1">{label}</div>
            <div className="text-2xl font-extrabold text-white">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900 border border-white/5">
          <h2 className="text-sm font-semibold text-white mb-4">Prize Pool Summary</h2>
          <div className="space-y-3">
            {[
              { label: 'Total drawn across all months', value: `€${(totalPrizePool / 100).toFixed(2)}` },
              { label: 'Pending winner payouts', value: `€${(pendingPayouts / 100).toFixed(2)}`, highlight: true },
            ].map(({ label, value, highlight }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <span className="text-sm text-slate-400">{label}</span>
                <span className={`text-sm font-semibold ${highlight ? 'text-amber-400' : 'text-white'}`}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-white/5">
          <h2 className="text-sm font-semibold text-white mb-4">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { label: 'Manage Users', href: '/admin/users', color: 'text-teal-400' },
              { label: 'Configure & Run Draws', href: '/admin/draws', color: 'text-emerald-400' },
              { label: 'Manage Charities', href: '/admin/charities', color: 'text-pink-400' },
              { label: 'Verify Winners', href: '/admin/winners', color: 'text-amber-400' },
            ].map(({ label, href, color }) => (
              <a
                key={href}
                href={href}
                className={`flex items-center justify-between p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors group`}
              >
                <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                  {label}
                </span>
                <span className={`text-xs ${color}`}>→</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
