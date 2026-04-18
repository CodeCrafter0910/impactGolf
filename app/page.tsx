import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import {
  ArrowRight,
  Heart,
  Trophy,
  Target,
  Users,
  Star,
  ChevronRight,
} from 'lucide-react'

export default async function HomePage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: charities } = await supabase
    .from('charities')
    .select('*')
    .eq('featured', true)
    .eq('active', true)
    .limit(3)

  const { count: subscriberCount } = await supabase
    .from('subscriptions')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'active')

  const { data: latestDraw } = await supabase
    .from('draws')
    .select('*')
    .eq('status', 'published')
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(1)
    .single()

  return (
    <>
      <Navbar user={user} />

      <main>
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-teal-950/30 to-slate-950" />
          <div className="absolute inset-0">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
          </div>

          <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-medium mb-8 animate-fade-in">
              <Heart size={12} className="fill-current" />
              <span>Golf that gives back</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 animate-slide-up">
              Every round you play
              <br />
              <span className="gradient-text">changes a life</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up">
              Subscribe, enter your Stableford scores, support a charity you
              love, and compete in monthly prize draws. Your game, your values,
              your impact.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up">
              <Link
                href="/auth/signup"
                className="group flex items-center gap-2 px-8 py-4 rounded-xl bg-teal-500 text-white font-semibold text-base hover:bg-teal-400 transition-all duration-200 shadow-lg shadow-teal-500/20 hover:shadow-teal-500/40 hover:scale-105"
              >
                Start Playing for Good
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
              <Link
                href="#how-it-works"
                className="flex items-center gap-2 px-8 py-4 rounded-xl border border-white/10 text-slate-300 font-medium text-base hover:border-white/20 hover:text-white transition-colors"
              >
                See How It Works
              </Link>
            </div>

            <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto animate-fade-in">
              {[
                { value: `${subscriberCount ?? 0}+`, label: 'Active Players' },
                { value: '10%+', label: 'Goes to Charity' },
                { value: 'Monthly', label: 'Prize Draws' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl font-bold text-white mb-1">
                    {stat.value}
                  </div>
                  <div className="text-xs text-slate-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-24 bg-slate-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Simple to join.{' '}
                <span className="gradient-text">Meaningful to play.</span>
              </h2>
              <p className="text-slate-400 text-lg max-w-xl mx-auto">
                Four steps that connect your golf game to causes that matter.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: '01',
                  icon: Users,
                  title: 'Subscribe',
                  desc: 'Choose monthly or yearly. A portion of every subscription funds the prize pool and your chosen charity.',
                  color: 'text-teal-400',
                  bg: 'bg-teal-400/10',
                },
                {
                  step: '02',
                  icon: Target,
                  title: 'Enter Your Scores',
                  desc: 'Log your last 5 Stableford scores (1–45). Each score must have a date — no duplicates per day.',
                  color: 'text-emerald-400',
                  bg: 'bg-emerald-400/10',
                },
                {
                  step: '03',
                  icon: Heart,
                  title: 'Choose a Charity',
                  desc: 'Select from our verified charity directory. At least 10% of your subscription goes directly to them.',
                  color: 'text-pink-400',
                  bg: 'bg-pink-400/10',
                },
                {
                  step: '04',
                  icon: Trophy,
                  title: 'Win Monthly',
                  desc: 'Draws happen every month. Match 3, 4, or 5 numbers from your scores to win prizes from the pool.',
                  color: 'text-amber-400',
                  bg: 'bg-amber-400/10',
                },
              ].map(({ step, icon: Icon, title, desc, color, bg }) => (
                <div
                  key={step}
                  className="relative p-6 rounded-2xl bg-slate-900 border border-white/5 card-hover"
                >
                  <div className="text-xs font-bold text-slate-600 mb-4 font-mono">
                    {step}
                  </div>
                  <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-4`}>
                    <Icon size={20} className={color} />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="prizes" className="py-24 bg-gradient-to-b from-slate-950 to-teal-950/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Real prizes. <span className="gradient-text">Every month.</span>
              </h2>
              <p className="text-slate-400 text-lg max-w-xl mx-auto">
                The prize pool grows with every subscriber. Three ways to win —
                and the jackpot rolls over if nobody claims it.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {[
                {
                  match: '5 Numbers',
                  share: '40%',
                  label: 'Jackpot',
                  rollover: true,
                  highlight: true,
                  color: 'border-amber-400/30 bg-amber-400/5',
                  badge: 'bg-amber-400/10 text-amber-400',
                },
                {
                  match: '4 Numbers',
                  share: '35%',
                  label: 'Second Tier',
                  rollover: false,
                  highlight: false,
                  color: 'border-teal-400/20 bg-teal-400/5',
                  badge: 'bg-teal-400/10 text-teal-400',
                },
                {
                  match: '3 Numbers',
                  share: '25%',
                  label: 'Third Tier',
                  rollover: false,
                  highlight: false,
                  color: 'border-slate-600/30 bg-slate-800/50',
                  badge: 'bg-slate-700 text-slate-300',
                },
              ].map(({ match, share, label, rollover, color, badge }) => (
                <div
                  key={match}
                  className={`p-6 rounded-2xl border card-hover ${color}`}
                >
                  <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${badge} mb-4`}>
                    {label}
                  </div>
                  <div className="text-4xl font-extrabold text-white mb-1">
                    {share}
                  </div>
                  <div className="text-sm text-slate-400 mb-3">
                    of prize pool
                  </div>
                  <div className="text-sm font-medium text-slate-300">
                    Match {match}
                  </div>
                  {rollover && (
                    <div className="mt-3 text-xs text-amber-400 bg-amber-400/10 px-2 py-1 rounded-lg inline-block">
                      Rolls over if unclaimed
                    </div>
                  )}
                </div>
              ))}
            </div>

            {latestDraw && (
              <div className="text-center">
                <div className="inline-block px-6 py-3 rounded-xl bg-slate-800 border border-white/5">
                  <span className="text-sm text-slate-400">Latest jackpot pool: </span>
                  <span className="text-sm font-semibold text-white">
                    €{((latestDraw.total_prize_pool * 0.4 + latestDraw.jackpot_rollover) / 100).toFixed(2)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {charities && charities.length > 0 && (
          <section className="py-24 bg-slate-950">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-4">
                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    Charities we <span className="gradient-text">support</span>
                  </h2>
                  <p className="text-slate-400">
                    Choose the cause that means most to you.
                  </p>
                </div>
                <Link
                  href="/charities"
                  className="flex items-center gap-1 text-sm text-teal-400 hover:text-teal-300 transition-colors"
                >
                  View all charities <ChevronRight size={14} />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {charities.map((charity) => (
                  <div
                    key={charity.id}
                    className="p-6 rounded-2xl bg-slate-900 border border-white/5 card-hover"
                  >
                    {charity.image_url && (
                      <img
                        src={charity.image_url}
                        alt={charity.name}
                        className="w-full h-32 object-cover rounded-xl mb-4"
                      />
                    )}
                    <div className="flex items-center gap-2 mb-2">
                      <Star size={12} className="text-amber-400 fill-current" />
                      <span className="text-xs text-amber-400 font-medium">Featured</span>
                    </div>
                    <h3 className="font-semibold text-white mb-2">{charity.name}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
                      {charity.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="py-24 bg-gradient-to-r from-teal-900/30 to-emerald-900/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">
              Ready to play with purpose?
            </h2>
            <p className="text-lg text-slate-400 mb-10 max-w-xl mx-auto">
              Join hundreds of golfers who are turning their weekend rounds into
              real-world change — while competing for monthly prizes.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/auth/signup"
                className="group flex items-center gap-2 px-8 py-4 rounded-xl bg-teal-500 text-white font-semibold text-base hover:bg-teal-400 transition-all duration-200 shadow-lg shadow-teal-500/20 hover:scale-105"
              >
                Subscribe — From €9.99/month
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
            </div>
            <p className="text-xs text-slate-500 mt-4">
              Cancel anytime. No hidden fees.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
