'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface WinnerActionsProps {
  resultId: string
  status: string
}

export function WinnerActions({ resultId, status }: WinnerActionsProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const update = async (newStatus: string) => {
    setLoading(true)
    await supabase
      .from('draw_results')
      .update({ payment_status: newStatus, verified: newStatus === 'paid', updated_at: new Date().toISOString() })
      .eq('id', resultId)
    setLoading(false)
    router.refresh()
  }

  if (status === 'paid') {
    return <span className="text-xs text-slate-600">Completed</span>
  }

  return (
    <div className="flex gap-1.5">
      {status === 'pending' && (
        <>
          <button
            onClick={() => update('paid')}
            disabled={loading}
            className="px-2.5 py-1 rounded-md bg-teal-500/20 text-teal-300 text-xs font-medium hover:bg-teal-500/30 transition-colors disabled:opacity-50"
          >
            Mark Paid
          </button>
          <button
            onClick={() => update('rejected')}
            disabled={loading}
            className="px-2.5 py-1 rounded-md bg-red-500/10 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-colors disabled:opacity-50"
          >
            Reject
          </button>
        </>
      )}
      {status === 'rejected' && (
        <button
          onClick={() => update('pending')}
          disabled={loading}
          className="px-2.5 py-1 rounded-md bg-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-600 transition-colors disabled:opacity-50"
        >
          Reopen
        </button>
      )}
    </div>
  )
}
