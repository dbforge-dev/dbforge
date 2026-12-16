import { planFromPriceId } from './plans'

// One Stripe account serves every app, and this webhook can receive every app's events. Other apps also put a user id
// in metadata.userId, so only DBForge's own prices (STRIPE_PRICE_INDIE / STRIPE_PRICE_BUILDER) may change a plan.
// Anything else is acknowledged, logged as other_app, and changes nothing, except that a cancellation may end a row
// that already holds that exact subscription id.

export type Query = (sql: string, params: unknown[]) => Promise<unknown>
export type RetrievePriceId = (sessionId: string) => Promise<string | null | undefined>

export interface WebhookEvent { type: string; data: { object: any } }
export type Outcome = 'applied' | 'other_app' | 'ignored'

const ENDED = new Set(['canceled', 'incomplete_expired', 'unpaid'])

function otherApp(type: string, id: string | undefined): Outcome {
  console.log(`[billing] Stripe ${String(type).slice(0, 60)} ignored: other_app (${id ?? 'no id'})`)
  return 'other_app'
}

export async function handleBillingEvent(event: WebhookEvent, query: Query, retrievePriceId: RetrievePriceId): Promise<Outcome> {
  const s = event.data.object
  switch (event.type) {
    case 'checkout.session.completed': {
      const plan = planFromPriceId(await retrievePriceId(s.id))
      if (!plan) return otherApp(event.type, s.id)
      const userId = s.metadata?.userId
      if (!userId) return 'ignored'
      await query(`UPDATE _dbforge.users SET plan = $1, stripe_subscription_id = $2 WHERE id = $3`, [plan, s.subscription, userId])
      return 'applied'
    }
    case 'customer.subscription.updated': {
      const plan = planFromPriceId(s.items?.data?.[0]?.price?.id)
      if (plan) {
        await query(`UPDATE _dbforge.users SET plan = $1 WHERE stripe_subscription_id = $2`, [plan, s.id])
        return 'applied'
      }
      // Unknown price: never set a plan. If the subscription has ended, end the row that holds it (if any).
      if (ENDED.has(s.status)) await endHeldRow(query, s.id)
      return otherApp(event.type, s.id)
    }
    case 'customer.subscription.deleted': {
      // Matched by subscription id only: another app's cancellation can only end a row that holds it.
      await endHeldRow(query, s.id)
      return planFromPriceId(s.items?.data?.[0]?.price?.id) ? 'applied' : otherApp(event.type, s.id)
    }
  }
  return 'ignored'
}

async function endHeldRow(query: Query, subscriptionId: string | undefined): Promise<void> {
  if (!subscriptionId) return
  await query(`UPDATE _dbforge.users SET plan = 'hobby', stripe_subscription_id = NULL WHERE stripe_subscription_id = $1`, [subscriptionId])
}
