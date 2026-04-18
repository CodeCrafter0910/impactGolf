'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'
import { Plus, Trash2, Edit2, Check, X, Target, Info } from 'lucide-react'
import type { GolfScore } from '@/types'

export default function ScoresPage() {
  const supabase = createClient()
  const [scores, setScores] = useState<GolfScore[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [newScore, setNewScore] = useState('')
  const [newDate, setNewDate] = useState('')
  const [editScore, setEditScore] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchScores = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('golf_scores')
      .select('*')
      .eq('user_id', user.id)
      .order('played_date', { ascending: false })

    setScores(data ?? [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchScores()
  }, [fetchScores])

  const handleAdd = async () => {
    setError('')
    const score = parseInt(newScore)

    if (!newDate) { setError('Please select a date.'); return }
    if (isNaN(score) || score < 1 || score > 45) { setError('Score must be between 1 and 45.'); return }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    setSaving(true)

    if (scores.length >= 5) {
      const oldest = scores[scores.length - 1]
      await supabase.from('golf_scores').delete().eq('id', oldest.id)
    }

    const { error: insertError } = await supabase.from('golf_scores').insert({
      user_id: user.id,
      score,
      played_date: newDate,
    })

    if (insertError) {
      if (insertError.code === '23505') {
        setError('You already have a score for this date. Edit or delete it instead.')
      } else {
        setError(insertError.message)
      }
      setSaving(false)
      return
    }

    setNewScore('')
    setNewDate('')
    setAdding(false)
    setSaving(false)
    fetchScores()
  }

  const handleDelete = async (id: string) => {
    await supabase.from('golf_scores').delete().eq('id', id)
    fetchScores()
  }

  const handleEdit = async (id: string) => {
    const score = parseInt(editScore)
    if (isNaN(score) || score < 1 || score > 45) { setError('Score must be between 1 and 45.'); return }

    await supabase.from('golf_scores').update({ score, updated_at: new Date().toISOString() }).eq('id', id)
    setEditId(null)
    setEditScore('')
    setError('')
    fetchScores()
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Scores</h1>
          <p className="text-slate-400 text-sm mt-1">
            Enter your last 5 Stableford scores. Newer scores automatically replace the oldest.
          </p>
        </div>
        {!adding && scores.length < 5 && (
          <button
            onClick={() => { setAdding(true); setError('') }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-500 text-white text-sm font-medium hover:bg-teal-400 transition-colors"
          >
            <Plus size={15} />
            Add Score
          </button>
        )}
        {!adding && scores.length >= 5 && (
          <button
            onClick={() => { setAdding(true); setError('') }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm font-medium hover:bg-slate-700 transition-colors"
          >
            <Plus size={15} />
            Replace Oldest
          </button>
        )}
      </div>

      <div className="p-4 rounded-xl bg-slate-800/50 border border-white/5 flex items-start gap-3">
        <Info size={15} className="text-teal-400 mt-0.5 shrink-0" />
        <div className="text-xs text-slate-400 leading-relaxed">
          You can store up to 5 scores at a time. Only one score is allowed per date. Adding a 6th score removes the oldest one. Scores are shown newest first.
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {adding && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-teal-500/30">
          <h3 className="text-sm font-semibold text-white mb-4">Add New Score</h3>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Stableford Score (1–45)
              </label>
              <input
                type="number"
                min={1}
                max={45}
                value={newScore}
                onChange={(e) => setNewScore(e.target.value)}
                placeholder="e.g. 28"
                className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Date Played
              </label>
              <input
                type="date"
                max={today}
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-white/10 text-white focus:outline-none focus:border-teal-500 text-sm"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-500 text-white text-sm font-medium hover:bg-teal-400 transition-colors disabled:opacity-50"
            >
              <Check size={14} />
              {saving ? 'Saving...' : 'Save Score'}
            </button>
            <button
              onClick={() => { setAdding(false); setError(''); setNewScore(''); setNewDate('') }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm font-medium hover:bg-slate-700 transition-colors"
            >
              <X size={14} />
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm">Loading scores...</div>
        ) : scores.length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-slate-900 border border-white/5">
            <Target size={36} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">No scores yet</p>
            <p className="text-slate-600 text-sm mt-1">Add your first Stableford score to get started.</p>
          </div>
        ) : (
          scores.map((score, index) => (
            <div
              key={score.id}
              className="flex items-center gap-4 p-4 rounded-xl bg-slate-900 border border-white/5"
            >
              <div className="text-xs text-slate-600 font-mono w-4 shrink-0">{index + 1}</div>
              <div className="flex-1">
                <div className="text-sm font-medium text-slate-300">
                  {formatDate(score.played_date)}
                </div>
                {index === scores.length - 1 && scores.length === 5 && (
                  <div className="text-xs text-amber-500/70 mt-0.5">Oldest — replaced next</div>
                )}
              </div>

              {editId === score.id ? (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={45}
                    value={editScore}
                    onChange={(e) => setEditScore(e.target.value)}
                    className="w-20 px-2 py-1.5 rounded-lg bg-slate-800 border border-teal-500/40 text-white text-sm text-center focus:outline-none"
                    autoFocus
                  />
                  <button
                    onClick={() => handleEdit(score.id)}
                    className="p-1.5 rounded-lg bg-teal-500/20 text-teal-400 hover:bg-teal-500/30 transition-colors"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    onClick={() => { setEditId(null); setEditScore(''); setError('') }}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="text-xl font-extrabold text-white">{score.score}</span>
                  <span className="text-xs text-slate-500">pts</span>
                  <div className="flex gap-1 ml-2">
                    <button
                      onClick={() => { setEditId(score.id); setEditScore(String(score.score)); setError('') }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(score.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
