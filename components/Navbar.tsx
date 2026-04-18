'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X, Leaf } from 'lucide-react'

interface NavbarProps {
  user?: { email?: string } | null
}

export function Navbar({ user }: NavbarProps) {
  const [open, setOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
              <Leaf size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              Impact<span className="text-teal-400">Golf</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/charities"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Charities
            </Link>
            <Link
              href="/#how-it-works"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              How It Works
            </Link>
            <Link
              href="/#prizes"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Prizes
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="text-sm px-4 py-2 rounded-lg bg-teal-500 text-white font-medium hover:bg-teal-400 transition-colors"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="text-sm text-slate-300 hover:text-white transition-colors px-3 py-2"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="text-sm px-4 py-2 rounded-lg bg-teal-500 text-white font-medium hover:bg-teal-400 transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden glass border-t border-white/5 px-4 py-4 space-y-3">
          <Link
            href="/charities"
            className="block text-sm text-slate-400 hover:text-white py-2"
            onClick={() => setOpen(false)}
          >
            Charities
          </Link>
          <Link
            href="/#how-it-works"
            className="block text-sm text-slate-400 hover:text-white py-2"
            onClick={() => setOpen(false)}
          >
            How It Works
          </Link>
          <Link
            href="/#prizes"
            className="block text-sm text-slate-400 hover:text-white py-2"
            onClick={() => setOpen(false)}
          >
            Prizes
          </Link>
          <div className="pt-2 border-t border-white/5 flex flex-col gap-2">
            {user ? (
              <Link
                href="/dashboard"
                className="text-sm px-4 py-2 rounded-lg bg-teal-500 text-white font-medium text-center"
                onClick={() => setOpen(false)}
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="text-sm text-slate-300 py-2 text-center"
                  onClick={() => setOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="text-sm px-4 py-2 rounded-lg bg-teal-500 text-white font-medium text-center"
                  onClick={() => setOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
