export type Plan = 'hobby' | 'indie' | 'builder'

export const PLAN_LIMITS: Record<Plan, { projects: number; label: string; price: number }> = {
  hobby:   { projects: 1,  label: 'Hobby',   price: 0  },
  indie:   { projects: 3,  label: 'Indie',   price: 5  },
  builder: { projects: 10, label: 'Builder', price: 15 },
}

/**
 * The paid plan for one of DBForge's own Stripe prices, or null for any other price. One Stripe account serves every
 * app, so an unknown price is another app's (or a mistake) and must never change a user's plan.
 */
export function planFromPriceId(priceId: string | null | undefined, env: NodeJS.ProcessEnv = process.env): Plan | null {
  if (!priceId) return null
  if (env.STRIPE_PRICE_INDIE && priceId === env.STRIPE_PRICE_INDIE) return 'indie'
  if (env.STRIPE_PRICE_BUILDER && priceId === env.STRIPE_PRICE_BUILDER) return 'builder'
  return null
}
