import Link from 'next/link'
import { Leaf } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-slate-950 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-teal-500 flex items-center justify-center">
                <Leaf size={14} className="text-white" />
              </div>
              <span className="font-bold text-base">
                Impact<span className="text-teal-400">Golf</span>
              </span>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
              A platform where every Stableford score you enter supports a
              charity you believe in — while giving you a shot at monthly prizes.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-4">Platform</h4>
            <ul className="space-y-2">
              {[
                { label: 'How It Works', href: '/#how-it-works' },
                { label: 'Prize Draws', href: '/#prizes' },
                { label: 'Charities', href: '/charities' },
                { label: 'Subscribe', href: '/auth/signup' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-4">Account</h4>
            <ul className="space-y-2">
              {[
                { label: 'Sign In', href: '/auth/login' },
                { label: 'Create Account', href: '/auth/signup' },
                { label: 'Dashboard', href: '/dashboard' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} ImpactGolf. All rights reserved.
          </p>
          <p className="text-xs text-slate-600">
            Built for people who care about more than just the score.
          </p>
        </div>
      </div>
    </footer>
  )
}
