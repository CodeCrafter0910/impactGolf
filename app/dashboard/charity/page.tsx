'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Heart, Check, ExternalLink } from 'lucide-react'
import type { Charity, CharitySelection } from '@/types'

export default function CharityPage() {
  const supabase = createClient()
  const [charities, setCharities] = useState<Charity[]>([])
  const [selection, setSelection] = useState<CharitySelection | null>(null)
  const [selectedId, setSelectedId] = useState<string>('')
  const [percentage, setPercentage] = useState(10)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [{ data: charityData }, { data: selectionData }] = await Promise.all([
      supabase.from('charities').select('*').eq('active', true).order('name'),
      supabase.from('charity_selections').select('*, charity:charities(*)').eq('user_id', user.id).single(),
    ])

    setCharities(charityData ?? [])
    if (selectionData) {
      setSelection(selectionData)
      setSelectedId(selectionData.charity_id)
      setPercentage(selectionData.percentage)
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchData() }, [fetchData])

  const handleSave = async () => {
    if (!selectedId) return
    setSaving(true)
    setSaved(false)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (selection) {
      await supabase
        .from('charity_selections')
        .update({ charity_id: selectedId, percentage, updated_at: new Date().toISOString() })
        .eq('user_id', user.id)
    } else {
      await supabase.from('charity_selections').insert({
        user_id: user.id,
        charity_id: selectedId,
        percentage,
      })
    }

    setSaving(false)
    setSaved(true)
    fetchData()
    setTimeout(() => setSaved(false), 3000)
  }

  if (loading) {
    return <div className="text-slate-500 text-sm py-8">Loading charities...</div>
  }

  const currentCharity = charities.find((c) => c.id === selection?.charity_id)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">My Charity</h1>
        <p className="text-slate-400 text-sm mt-1">
          Choose the cause you want to support. At least 10% of your subscription goes directly to them.
        </p>
      </div>

      {currentCharity && (
        <div className="p-5 rounded-2xl bg-pink-500/5 border border-pink-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Heart size={14} className="text-pink-400 fill-current" />
            <span className="text-xs text-pink-400 font-medium">Currently supporting</span>
          </div>
          <p className="font-semibold text-white">{currentCharity.name}</p>
          <p className="text-xs text-slate-400 mt-1">
            {selection?.percentage}% of your subscription goes to this charity.
          </p>
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-slate-300 mb-4">Your contribution</h2>
        <div className="p-5 rounded-2xl bg-slate-900 border border-white/5">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm text-slate-300">
              Charity percentage: <span className="text-white font-semibold">{percentage}%</span>
            </label>
            <span className="text-xs text-slate-500">Minimum 10%</span>
          </div>
          <input
            type="range"
            min={10}
            max={50}
            step={5}
            value={percentage}
            onChange={(e) => setPercentage(Number(e.target.value))}
            className="w-full accent-teal-500"
          />
          <div className="flex justify-between text-xs text-slate-600 mt-1">
            <span>10%</span>
            <span>50%</span>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-300 mb-4">Choose a charity</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {charities.map((charity) => (
            <button
              key={charity.id}
              onClick={() => setSelectedId(charity.id)}
              className={`text-left p-4 rounded-xl border transition-all ${
                selectedId === charity.id
                  ? 'border-teal-500 bg-teal-500/10'
                  : 'border-white/10 bg-slate-900 hover:border-white/20'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-white truncate">{charity.name}</p>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {charity.description}
                  </p>
                  {charity.website && (
                    <a
                      href={charity.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs text-teal-400 hover:text-teal-300 mt-2"
                    >
                      Visit <ExternalLink size={10} />
                    </a>
                  )}
                </div>
                {selectedId === charity.id && (
                  <div className="w-5 h-5 rounded-full bg-teal-500 flex items-center justify-center shrink-0">
                    <Check size={11} className="text-white" />
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={!selectedId || saving}
          className="px-6 py-2.5 rounded-xl bg-teal-500 text-white text-sm font-semibold hover:bg-teal-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving...' : 'Save Selection'}
        </button>
        {saved && (
          <span className="text-sm text-teal-400 flex items-center gap-1">
            <Check size={14} /> Saved successfully
          </span>
        )}
      </div>
    </div>
  )
}
