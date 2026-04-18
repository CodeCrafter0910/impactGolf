import type { PrizeBreakdown } from '@/types'

export function generateRandomNumbers(): number[] {
  const selected: number[] = []
  while (selected.length < 5) {
    const n = Math.floor(Math.random() * 45) + 1
    if (!selected.includes(n)) {
      selected.push(n)
    }
  }
  return selected.sort((a, b) => a - b)
}

export function generateAlgorithmicNumbers(
  scoreFrequencies: Record<number, number>
): number[] {
  const weights: Array<[number, number]> = []

  for (let i = 1; i <= 45; i++) {
    const freq = scoreFrequencies[i] ?? 0
    weights.push([i, freq + 1])
  }

  const selected: number[] = []
  const pool = [...weights]

  while (selected.length < 5 && pool.length > 0) {
    const total = pool.reduce((sum, [, w]) => sum + w, 0)
    let rand = Math.random() * total

    for (let i = 0; i < pool.length; i++) {
      rand -= pool[i][1]
      if (rand <= 0) {
        selected.push(pool[i][0])
        pool.splice(i, 1)
        break
      }
    }
  }

  return selected.sort((a, b) => a - b)
}

export function countMatches(
  userScores: number[],
  drawNumbers: number[]
): number {
  return userScores.filter((s) => drawNumbers.includes(s)).length
}

export function calculatePrizes(
  prizePool: number,
  jackpotRollover: number,
  winners5: number,
  winners4: number,
  winners3: number
): PrizeBreakdown {
  const jackpotFund = prizePool * 0.4 + jackpotRollover
  const tier4Fund = prizePool * 0.35
  const tier3Fund = prizePool * 0.25

  const jackpot = winners5 > 0 ? jackpotFund / winners5 : 0
  const tier4 = winners4 > 0 ? tier4Fund / winners4 : 0
  const tier3 = winners3 > 0 ? tier3Fund / winners3 : 0
  const newRollover = winners5 === 0 ? jackpotFund : 0

  return { jackpot, tier4, tier3, newRollover }
}

export function getMonthName(month: number): string {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ]
  return months[month - 1] ?? ''
}

export function getCurrentMonthYear(): { month: number; year: number } {
  const now = new Date()
  return { month: now.getMonth() + 1, year: now.getFullYear() }
}
