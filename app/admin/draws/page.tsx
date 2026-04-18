'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getStatusColor } from '@/lib/utils'
import { getMonthName, getCurrentMonthYear } from '@/lib/draw-engine'
import { Trophy, Play, Zap, Check, AlertCircle } from 'lucide-react'
import type { Draw } from '@/types'

export default function AdminDrawsPage() {
  const supabase = createClient()
  const [draws, setDraws] = useState<Draw[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [newDrawType, setNewDrawType] = useState<'random' | 'algorithmic'>('random')
  const [newPrizePool, setNewPrizePool] = useState('')
  const [creating, setCreating] = useState(false)
  const [showCreate, setShowCreate] = useState(false)

  const { month, year } = getCurrentMonthYear()

  const fetchDraws = useCallback(async () => {
    const { data } = await supabase
      .from('draws')
      .select('*')
      .order('year', { ascending: false })
      .order('month', { ascending: false })
    setDraws(data ?? [])
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchDraws() }, [fetchDraws])

  const createDraw = async () => {
    if (!newPrizePool) return
    setCreating(true)
    setError('')

    const { error: err } = await supabase.from('draws').insert({
      month,
      year,
      draw_type: newDrawType,
      status: 'pending',
      total_prize_pool: Math.round(parseFloat(newPrizePool) * 100),
      jackpot_rollover: 0,
    })

    if (err) {
      setError(err.message)
    } else {
      setShowCreate(false)
      setNewPrizePool('')
      fetchDraws()
    }
    setCreating(false)
  }

  const simulate = async (drawId: string) => {
    setActionLoading(drawId + '-simulate')
    setMessage('')
    setError('')

    const res = await fetch(`/api/admin/draws/${drawId}/simulate`, { method: 'POST' })
    const data = await res.json()

    if (data.error) {
      setError(data.error)
    } else {
      setMessage('Simulation complete. Review the results before publishing.')
      fetchDraws()
    }
    setActionLoading(null)
  }

  const publish = async (drawId: string) => {
    setActionLoading(drawId + '-publish')
    setMessage('')
    setError('')

    const res = await fetch(`/api/admin/draws/${drawId}/publish`, { method: 'POST' })
    const data = await res.json()

    if (data.error) {
      setError(data.error)
    } else {
      setMessage('Draw published successfully! Winners have been notified.')
      fetchDraws()
    }
    setActionLoading(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Prize Draws</h1>
          <p className="text-slate-400 text-sm mt-1">Configure, simulate, and publish monthly draws.</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-500 text-white text-sm font-medium hover:bg-teal-400 transition-colors"
        >
          <Trophy size={14} />
          Create Draw
        </button>
      </div>

      {message && (
        <div className="flex items-start gap-2 p-4 rounded-xl bg-teal-500/10 border border-teal-500/20">
          <Check size={15} className="text-teal-400 mt-0.5" />
          <p className="text-sm text-teal-300">{message}</p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
          <AlertCircle size={15} className="text-red-400 mt-0.5" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {showCreate && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-teal-500/30">
          <h2 className="text-sm font-semibold text-white mb-4">
            New Draw — {getMonthName(month)} {year}
          </h2>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Draw Type
              </label>
              <select
                value={newDrawType}
                onChange={(e) => setNewDrawType(e.target.value as 'random' | 'algorithmic')}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-white/10 text-white text-sm focus:outline-none focus:border-teal-500"
              >
                <option value="random">Random</option>
                <option value="algorithmic">Algorithmic (weighted by score frequency)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Total Prize Pool (€)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={newPrizePool}
                onChange={(e) => setNewPrizePool(e.target.value)}
                placeholder="e.g. 500.00"
                className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={createDraw}
              disabled={creating || !newPrizePool}
              className="px-4 py-2 rounded-lg bg-teal-500 text-white text-sm font-medium hover:bg-teal-400 transition-colors disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Create Draw'}
            </button>
            <button
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm font-medium hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <div className="text-slate-500 text-sm py-8">Loading draws...</div>
        ) : draws.length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-slate-900 border border-white/5">
            <Trophy size={36} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">No draws yet</p>
            <p className="text-slate-600 text-sm mt-1">Create the first monthly draw above.</p>
          </div>
        ) : (
          draws.map((draw) => (
            <div key={draw.id} className="p-5 rounded-2xl bg-slate-900 border border-white/5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-white">
                    {getMonthName(draw.month)} {draw.year}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Type: {draw.draw_type} · Pool: €{(draw.total_prize_pool / 100).toFixed(2)}
                    {draw.jackpot_rollover > 0 &&
                      ` + €${(draw.jackpot_rollover / 100).toFixed(2)} rollover`}
                  </p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(draw.status)}`}>
                  {draw.status}
                </span>
              </div>

              {draw.numbers && draw.numbers.length > 0 && (
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs text-slate-500">Numbers:</span>
                  <div className="flex gap-1.5">
                    {draw.numbers.map((n: number) => (
                      <span
                        key={n}
                        className="w-7 h-7 rounded-full bg-teal-500/20 border border-teal-500/30 text-teal-300 text-xs font-bold flex items-center justify-center"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                {draw.status === 'pending' && (
                  <button
                    onClick={() => simulate(draw.id)}
                    disabled={actionLoading === draw.id + '-simulate'}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-300 text-xs font-medium hover:bg-blue-500/30 transition-colors disabled:opacity-50"
                  >
                    <Zap size={12} />
                    {actionLoading === draw.id + '-simulate' ? 'Running...' : 'Simulate'}
                  </button>
                )}
                {draw.status === 'simulated' && (
                  <>
                    <button
                      onClick={() => simulate(draw.id)}
                      disabled={actionLoading === draw.id + '-simulate'}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-600 transition-colors disabled:opacity-50"
                    >
                      <Zap size={12} />
                      Re-simulate
                    </button>
                    <button
                      onClick={() => publish(draw.id)}
                      disabled={actionLoading === draw.id + '-publish'}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500 text-white text-xs font-medium hover:bg-teal-400 transition-colors disabled:opacity-50"
                    >
                      <Play size={12} />
                      {actionLoading === draw.id + '-publish' ? 'Publishing...' : 'Publish Results'}
                    </button>
                  </>
                )}
                {draw.status === 'published' && (
                  <span className="text-xs text-slate-500">Results published and locked.</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
