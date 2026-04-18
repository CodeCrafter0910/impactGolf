import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Heart, ExternalLink, Star } from 'lucide-react'
import Link from 'next/link'

export default async function CharitiesPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: charities } = await supabase
    .from('charities')
    .select('*')
    .eq('active', true)
    .order('featured', { ascending: false })
    .order('name')

  return (
    <>
      <Navbar user={user} />
      <main className="min-h-screen bg-slate-950 pt-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400 text-xs font-medium mb-4">
              <Heart size={12} className="fill-current" />
              Verified Charities
            </div>
            <h1 className="text-4xl font-bold text-white mb-4">
              Who you&apos;re playing for
            </h1>
            <p className="text-slate-400 max-w-lg mx-auto">
              Every subscription supports one of these causes. Choose the one that matters most to you when you join.
            </p>
          </div>

          {charities && charities.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {charities.map((charity) => (
                <div
                  key={charity.id}
                  className="rounded-2xl bg-slate-900 border border-white/5 overflow-hidden card-hover"
                >
                  {charity.image_url ? (
                    <img
                      src={charity.image_url}
                      alt={charity.name}
                      className="w-full h-40 object-cover"
                    />
                  ) : (
                    <div className="w-full h-40 bg-gradient-to-br from-teal-900/50 to-slate-800 flex items-center justify-center">
                      <Heart size={32} className="text-teal-700" />
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h2 className="font-semibold text-white leading-snug">{charity.name}</h2>
                      {charity.featured && (
                        <Star size={13} className="text-amber-400 fill-current shrink-0 mt-0.5" />
                      )}
                    </div>

                    {charity.description && (
                      <p className="text-sm text-slate-400 leading-relaxed mb-4">
                        {charity.description}
                      </p>
                    )}

                    <div className="flex items-center gap-3">
                      {charity.website && (
                        <a
                          href={charity.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-teal-400 hover:text-teal-300 transition-colors"
                        >
                          Website <ExternalLink size={10} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Heart size={40} className="text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400">Charities coming soon.</p>
            </div>
          )}

          <div className="text-center mt-16">
            <p className="text-slate-400 mb-4">Ready to play and give?</p>
            <Link
              href="/auth/signup"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-teal-500 text-white font-semibold hover:bg-teal-400 transition-colors"
            >
              Subscribe Now
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
