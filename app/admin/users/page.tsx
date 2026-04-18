import { createClient } from '@/lib/supabase/server'
import { formatDate, getStatusColor } from '@/lib/utils'
import { Users } from 'lucide-react'

export default async function AdminUsersPage() {
  const supabase = createClient()

  const { data: users } = await supabase
    .from('profiles')
    .select(`
      *,
      subscription:subscriptions(*),
      scores:golf_scores(id),
      charity_selection:charity_selections(*, charity:charities(name))
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-slate-400 text-sm mt-1">
            {users?.length ?? 0} registered accounts
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900 border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">User</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Role</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Subscription</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Scores</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Charity</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-5 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users && users.length > 0 ? (
                users.map((user: any) => (
                  <tr key={user.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-5 py-3">
                      <div>
                        <p className="text-sm font-medium text-white">
                          {user.full_name ?? 'No name'}
                        </p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          user.role === 'admin'
                            ? 'bg-amber-400/10 text-amber-400'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(
                          user.subscription?.status ?? 'inactive'
                        )}`}
                      >
                        {user.subscription?.status ?? 'inactive'}
                      </span>
                      {user.subscription?.plan && (
                        <p className="text-xs text-slate-600 mt-0.5">{user.subscription.plan}</p>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-sm text-slate-300">
                        {user.scores?.length ?? 0}/5
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs text-slate-400">
                        {user.charity_selection?.charity?.name ?? '—'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs text-slate-500">
                        {formatDate(user.created_at)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <Users size={28} className="text-slate-700 mx-auto mb-2" />
                    <p className="text-slate-500 text-sm">No users yet</p>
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
