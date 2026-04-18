import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-09-30.acacia',
})

export const MONTHLY_PRICE_ID = process.env.STRIPE_MONTHLY_PRICE_ID!
export const YEARLY_PRICE_ID = process.env.STRIPE_YEARLY_PRICE_ID!

export const PLAN_AMOUNTS = {
  monthly: 999,
  yearly: 9999,
}
