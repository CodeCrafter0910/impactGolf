import { createClient } from '@/lib/supabase/server'
import { getStatusColor } from '@/lib/utils'
import { getMonthName } from '@/lib/draw-engine'
import { CheckSquare } from 'lucide-react'
import { WinnerActions } from './WinnerActions'

export default async function AdminWinnersPage() {
  const supabase = createClient()

  const { data: results } = await supabase
    .from('draw_results')
    .select(`
      *,
      profile:profiles(full_name, email),
      draw:draws(month, year)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Winners</h1>
        <p className="text-slate-400 text-sm mt-1">
          Verify proof submissions and mark payouts as complete.
        </p>
      </div>

      <div className="rounded-2xl bg-slate-900 border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Winner</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Draw</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Match</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Prize</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Proof</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {results && results.length > 0 ? (
                results.map((result: any) => (
                  <tr key={result.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-5 py-3">
                      <p className="text-sm text-white font-medium">
                        {result.profile?.full_name ?? 'Unknown'}
                      </p>
                      <p className="text-xs text-slate-500">{result.profile?.email}</p>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-slate-300">
                        {getMonthName(result.draw?.month)} {result.draw?.year}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-white font-bold">
                        {result.matched_count}
                      </span>
                      <span className="text-xs text-slate-500 ml-1">match</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm font-bold text-amber-400">
                        €{(result.prize_amount / 100).toFixed(2)}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {result.proof_url ? (
                        <a
                          href={result.proof_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-teal-400 hover:underline"
                        >
                          View proof
                        </a>
                      ) : (
                        <span className="text-xs text-slate-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(result.payment_status)}`}>
                        {result.payment_status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <WinnerActions resultId={result.id} status={result.payment_status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <CheckSquare size={28} className="text-slate-700 mx-auto mb-2" />
                    <p className="text-slate-500 text-sm">No winners yet</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
