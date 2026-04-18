'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Heart, Plus, Trash2, Star, Eye, EyeOff } from 'lucide-react'
import type { Charity } from '@/types'

export default function AdminCharitiesPage() {
  const supabase = createClient()
  const [charities, setCharities] = useState<Charity[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    description: '',
    image_url: '',
    website: '',
    featured: false,
  })

  const fetchCharities = useCallback(async () => {
    const { data } = await supabase
      .from('charities')
      .select('*')
      .order('created_at', { ascending: false })
    setCharities(data ?? [])
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchCharities() }, [fetchCharities])

  const handleCreate = async () => {
    if (!form.name.trim()) { setError('Charity name is required.'); return }
    setSaving(true)
    setError('')

    const { error: err } = await supabase.from('charities').insert({
      name: form.name.trim(),
      description: form.description.trim() || null,
      image_url: form.image_url.trim() || null,
      website: form.website.trim() || null,
      featured: form.featured,
    })

    if (err) {
      setError(err.message)
    } else {
      setForm({ name: '', description: '', image_url: '', website: '', featured: false })
      setShowForm(false)
      fetchCharities()
    }
    setSaving(false)
  }

  const toggleFeatured = async (id: string, current: boolean) => {
    await supabase.from('charities').update({ featured: !current }).eq('id', id)
    fetchCharities()
  }

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from('charities').update({ active: !current }).eq('id', id)
    fetchCharities()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this charity? This cannot be undone.')) return
    await supabase.from('charities').delete().eq('id', id)
    fetchCharities()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Charities</h1>
          <p className="text-slate-400 text-sm mt-1">
            {charities.filter((c) => c.active).length} active charities listed
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-pink-500 text-white text-sm font-medium hover:bg-pink-400 transition-colors"
        >
          <Plus size={14} />
          Add Charity
        </button>
      </div>

      {showForm && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-pink-500/30">
          <h2 className="text-sm font-semibold text-white mb-4">New Charity</h2>

          {error && (
            <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Name *</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Charity name"
                className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="What does this charity do?"
                rows={3}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500 resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Image URL</label>
                <input
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Website</label>
                <input
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="w-4 h-4 rounded accent-teal-500"
              />
              <span className="text-sm text-slate-300">Featured on homepage</span>
            </label>
          </div>

          <div className="flex gap-2 mt-4">
            <button
              onClick={handleCreate}
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-teal-500 text-white text-sm font-medium hover:bg-teal-400 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Create Charity'}
            </button>
            <button
              onClick={() => { setShowForm(false); setError('') }}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm font-medium hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {loading ? (
          <div className="text-slate-500 text-sm py-8">Loading charities...</div>
        ) : charities.length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-slate-900 border border-white/5">
            <Heart size={36} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400">No charities added yet</p>
          </div>
        ) : (
          charities.map((charity) => (
            <div
              key={charity.id}
              className={`p-5 rounded-2xl border transition-colors ${
                charity.active ? 'bg-slate-900 border-white/5' : 'bg-slate-900/50 border-white/5 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-white">{charity.name}</h3>
                    {charity.featured && (
                      <span className="text-xs bg-amber-400/10 text-amber-400 px-2 py-0.5 rounded-full">
                        Featured
                      </span>
                    )}
                    {!charity.active && (
                      <span className="text-xs bg-slate-700 text-slate-400 px-2 py-0.5 rounded-full">
                        Hidden
                      </span>
                    )}
                  </div>
                  {charity.description && (
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{charity.description}</p>
                  )}
                  {charity.website && (
                    <a
                      href={charity.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-teal-400 hover:underline mt-1 inline-block"
                    >
                      {charity.website}
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1.5 ml-3 shrink-0">
                  <button
                    onClick={() => toggleFeatured(charity.id, charity.featured)}
                    title={charity.featured ? 'Remove from featured' : 'Set as featured'}
                    className={`p-1.5 rounded-lg transition-colors ${
                      charity.featured
                        ? 'text-amber-400 bg-amber-400/10'
                        : 'text-slate-500 hover:text-amber-400 hover:bg-amber-400/10'
                    }`}
                  >
                    <Star size={13} />
                  </button>
                  <button
                    onClick={() => toggleActive(charity.id, charity.active)}
                    title={charity.active ? 'Hide charity' : 'Show charity'}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-teal-400 hover:bg-teal-400/10 transition-colors"
                  >
                    {charity.active ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  <button
                    onClick={() => handleDelete(charity.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
