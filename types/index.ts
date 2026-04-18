export type UserRole = 'subscriber' | 'admin'

export type SubscriptionStatus = 'active' | 'inactive' | 'cancelled' | 'lapsed'

export type SubscriptionPlan = 'monthly' | 'yearly'

export type DrawType = 'random' | 'algorithmic'

export type DrawStatus = 'pending' | 'simulated' | 'published'

export type PaymentStatus = 'pending' | 'paid' | 'rejected'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  user_id: string
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  plan: SubscriptionPlan | null
  status: SubscriptionStatus
  amount: number | null
  current_period_start: string | null
  current_period_end: string | null
  created_at: string
  updated_at: string
}

export interface GolfScore {
  id: string
  user_id: string
  score: number
  played_date: string
  created_at: string
  updated_at: string
}

export interface Charity {
  id: string
  name: string
  description: string | null
  image_url: string | null
  website: string | null
  featured: boolean
  active: boolean
  created_at: string
  updated_at: string
}

export interface CharitySelection {
  id: string
  user_id: string
  charity_id: string
  percentage: number
  created_at: string
  updated_at: string
  charity?: Charity
}

export interface Draw {
  id: string
  month: number
  year: number
  draw_type: DrawType
  numbers: number[] | null
  status: DrawStatus
  total_prize_pool: number
  jackpot_rollover: number
  created_at: string
  updated_at: string
}

export interface DrawResult {
  id: string
  draw_id: string
  user_id: string
  matched_count: number
  prize_amount: number
  payment_status: PaymentStatus
  proof_url: string | null
  verified: boolean
  created_at: string
  updated_at: string
  profile?: Profile
  draw?: Draw
}

export interface UserWithSubscription extends Profile {
  subscription?: Subscription
}

export interface DrawResultWithProfile extends DrawResult {
  profile: Profile
}

export interface PrizeBreakdown {
  jackpot: number
  tier4: number
  tier3: number
  newRollover: number
}
