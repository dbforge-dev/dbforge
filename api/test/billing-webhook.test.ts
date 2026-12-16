import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { planFromPriceId } from '../src/plans'
import { handleBillingEvent } from '../src/billing-webhook'

// One Stripe account serves every app; only DBForge's own prices may change a user's plan.

let calls: { sql: string; params: unknown[] }[] = []
const query = async (sql: string, params: unknown[]) => { calls.push({ sql, params }) }
const price = (id: string) => async () => id
const sub = (id: string, priceId: string, status = 'active') => ({ id, status, items: { data: [{ price: { id: priceId } }] }, metadata: { userId: '7' } })

beforeEach(() => {
  calls = []
  process.env.STRIPE_PRICE_INDIE = 'price_indie'
  process.env.STRIPE_PRICE_BUILDER = 'price_builder'
})

test('planFromPriceId: own prices map, unknown/empty is null (never hobby)', () => {
  assert.equal(planFromPriceId('price_indie'), 'indie')
  assert.equal(planFromPriceId('price_builder'), 'builder')
  assert.equal(planFromPriceId('price_other_app'), null)
  assert.equal(planFromPriceId(''), null)
  assert.equal(planFromPriceId(undefined), null)
  assert.equal(planFromPriceId('', {}), null, 'unset env vars never match an empty price')
})

test("another app's checkout (with a metadata.userId) is ignored", async () => {
  const out = await handleBillingEvent({ type: 'checkout.session.completed', data: { object: { id: 'cs_x', subscription: 'sub_x', metadata: { userId: '7' } } } }, query, price('price_vibe'))
  assert.equal(out, 'other_app')
  assert.deepEqual(calls, [])
})

test("another app's subscription update is ignored; the held row's plan is not reset", async () => {
  const out = await handleBillingEvent({ type: 'customer.subscription.updated', data: { object: sub('sub_x', 'price_vibe') } }, query, price(''))
  assert.equal(out, 'other_app')
  assert.deepEqual(calls, [])
})

test('an unknown price changes nothing (checkout and update)', async () => {
  assert.equal(await handleBillingEvent({ type: 'checkout.session.completed', data: { object: { id: 'cs_u', metadata: { userId: '7' } } } }, query, price('price_unknown')), 'other_app')
  assert.equal(await handleBillingEvent({ type: 'customer.subscription.updated', data: { object: sub('sub_u', 'price_unknown', 'past_due') } }, query, price('')), 'other_app')
  assert.deepEqual(calls, [])
})

test('an ended subscription with an unknown price only ends the row holding that exact id', async () => {
  for (const type of ['customer.subscription.updated', 'customer.subscription.deleted']) {
    calls = []
    await handleBillingEvent({ type, data: { object: sub('sub_x', 'price_vibe', 'canceled') } }, query, price(''))
    assert.equal(calls.length, 1)
    assert.match(calls[0].sql, /SET plan = 'hobby', stripe_subscription_id = NULL WHERE stripe_subscription_id = \$1/)
    assert.deepEqual(calls[0].params, ['sub_x'])
  }
})

test("DBForge's own events still apply", async () => {
  assert.equal(await handleBillingEvent({ type: 'checkout.session.completed', data: { object: { id: 'cs_o', subscription: 'sub_o', metadata: { userId: '7' } } } }, query, price('price_builder')), 'applied')
  assert.deepEqual(calls[0].params, ['builder', 'sub_o', '7'])
  assert.equal(await handleBillingEvent({ type: 'customer.subscription.updated', data: { object: sub('sub_o', 'price_indie') } }, query, price('')), 'applied')
  assert.deepEqual(calls[1].params, ['indie', 'sub_o'])
  assert.equal(await handleBillingEvent({ type: 'customer.subscription.deleted', data: { object: sub('sub_o', 'price_indie', 'canceled') } }, query, price('')), 'applied')
  assert.deepEqual(calls[2].params, ['sub_o'])
})
