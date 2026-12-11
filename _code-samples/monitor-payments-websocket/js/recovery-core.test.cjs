'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { RecoveryMonitor } = require('./recovery-core.cjs')

const payment = (hash, ledger, delivered = '10') => ({
  validated: true,
  ledger_index: ledger,
  tx: { hash, TransactionType: 'Payment', Account: 'sender', Destination: 'receiver' },
  meta: { TransactionResult: 'tesSUCCESS', delivered_amount: delivered },
})

function fixture(pages, checkpoint = 10) {
  const saved = new Map()
  const state = { checkpoint, calls: [], subscribed: false }
  const store = {
    getCheckpoint: async () => state.checkpoint,
    commitCheckpoint: async (n) => { state.checkpoint = n },
    recordPayment: async (p) => { if (!saved.has(p.hash)) saved.set(p.hash, p) },
  }
  const client = {
    subscribe: async () => { state.subscribed = true },
    getValidatedLedger: async () => { assert.equal(state.subscribed, true); return 12 },
    hasLedgerRange: async (from, to) => from === 10 && to === 12,
    accountTx: async (request) => {
      state.calls.push(request)
      const i = request.marker == null ? 0 : request.marker
      return { validated: true, ledger_index_min: 10, ledger_index_max: 12, ...pages[i] }
    },
  }
  return { state, saved, store, client, monitor: new RecoveryMonitor({ account: 'receiver', store, client }) }
}

test('replays pages with a fixed range, buffers live duplicates, and handles same-ledger payments', async () => {
  const f = fixture([{ transactions: [payment('a', 11), payment('b', 11)], marker: 1 }, { transactions: [payment('c', 12)] }])
  const readPage = f.client.accountTx
  f.client.accountTx = async (req) => {
    if (req.marker === 1) await f.monitor.receive(payment('a', 11))
    return readPage(req)
  }
  await f.monitor.recover()
  assert.deepEqual([...f.saved.keys()], ['a', 'b', 'c'])
  assert.equal(f.state.checkpoint, 12)
  assert.equal(f.state.calls.length, 2)
  assert.ok(f.state.calls.every(x => x.ledger_index_min === 10 && x.ledger_index_max === 12 && x.forward === true))
  await f.monitor.receive(payment('d', 13))
  assert.equal(f.saved.size, 4)
})

test('restart during pagination replays from old checkpoint and skips already recorded hashes', async () => {
  const f = fixture([{ transactions: [payment('a', 11)], marker: 1 }, { transactions: [payment('b', 12)] }])
  let fail = true
  const original = f.client.accountTx
  f.client.accountTx = async (req) => {
    if (req.marker === 1 && fail) { fail = false; throw new Error('offline') }
    return original(req)
  }
  await assert.rejects(f.monitor.recover(), /offline/)
  assert.equal(f.state.checkpoint, 10)
  assert.deepEqual([...f.saved.keys()], ['a'])
  const restarted = new RecoveryMonitor({ account: 'receiver', store: f.store, client: f.client })
  await restarted.recover()
  assert.deepEqual([...f.saved.keys()], ['a', 'b'])
  assert.equal(f.state.checkpoint, 12)
})

test('missing history or unavailable delivered amount leaves checkpoint unchanged', async () => {
  const missing = fixture([{ ledger_index_min: 11, transactions: [] }])
  await assert.rejects(missing.monitor.recover(), /history range/)
  assert.equal(missing.state.checkpoint, 10)
  const unavailable = fixture([{ transactions: [payment('a', 11, 'unavailable')] }])
  await assert.rejects(unavailable.monitor.recover(), /delivered amount/)
  assert.equal(unavailable.state.checkpoint, 10)
  assert.equal(unavailable.saved.size, 0)
})

test('ignores failed and unrelated payments', async () => {
  const b = payment('b', 11); b.meta.TransactionResult = 'tecFAILED'
  const c = payment('c', 11); c.tx.Destination = 'someone-else'
  const f = fixture([{ transactions: [b, c] }])
  await f.monitor.recover()
  assert.equal(f.saved.size, 0)
  assert.equal(f.state.checkpoint, 12)
})

test('unvalidated replay records fail closed rather than advance the checkpoint', async () => {
  const a = payment('a', 11); a.validated = false
  const f = fixture([{ transactions: [a] }])
  await assert.rejects(f.monitor.recover(), /unvalidated transaction/)
  assert.equal(f.state.checkpoint, 10)
})

test('disconnect during replay stops checkpoint advancement', async () => {
  const f = fixture([{ transactions: [payment('a', 11)] }])
  f.client.accountTx = async () => { f.monitor.disconnect(); return { validated: true, ledger_index_min: 10, ledger_index_max: 12, transactions: [] } }
  await assert.rejects(f.monitor.recover(), /connection lost/)
  assert.equal(f.state.checkpoint, 10)
})

test('repeated pagination marker fails closed', async () => {
  const f = fixture([{ transactions: [], marker: 1 }, { transactions: [], marker: 1 }])
  await assert.rejects(f.monitor.recover(), /repeated/)
  assert.equal(f.state.checkpoint, 10)
})

test('a gap in server history prevents checkpoint advancement', async () => {
  const f = fixture([{ transactions: [] }])
  f.client.hasLedgerRange = async () => false
  await assert.rejects(f.monitor.recover(), /history is incomplete/)
  assert.equal(f.state.checkpoint, 10)
})

test('an invalid delivered amount or missing transaction result fails closed', async () => {
  for (const invalid of [123, '', '1.5', {}, { currency: 'USD', value: '1' }]) {
    const f = fixture([{ transactions: [payment('a', 11, invalid)] }])
    await assert.rejects(f.monitor.recover(), /delivered amount/)
    assert.equal(f.state.checkpoint, 10)
  }
  const missingResult = payment('b', 11)
  delete missingResult.meta.TransactionResult
  const f = fixture([{ transactions: [missingResult] }])
  await assert.rejects(f.monitor.recover(), /transaction result/)
  assert.equal(f.state.checkpoint, 10)
})

test('durable storage errors do not advance the replay checkpoint', async () => {
  const f = fixture([{ transactions: [payment('a', 11)] }])
  f.store.recordPayment = async () => { throw new Error('database unavailable') }
  await assert.rejects(f.monitor.recover(), /database unavailable/)
  assert.equal(f.state.checkpoint, 10)
})

test('a transaction outside the replay range fails closed', async () => {
  const f = fixture([{ transactions: [payment('a', 13)] }])
  await assert.rejects(f.monitor.recover(), /outside requested ledger range/)
  assert.equal(f.state.checkpoint, 10)
})

test('a full live buffer disconnects instead of dropping notifications', async () => {
  const f = fixture([{ transactions: [] }])
  f.monitor.maxBuffered = 1
  f.client.accountTx = async () => {
    await f.monitor.receive(payment('a', 11))
    await assert.rejects(f.monitor.receive(payment('b', 11)), /buffer is full/)
    return { validated: true, ledger_index_min: 10, ledger_index_max: 12, transactions: [] }
  }
  await assert.rejects(f.monitor.recover(), /connection lost/)
  assert.equal(f.state.checkpoint, 10)
})
