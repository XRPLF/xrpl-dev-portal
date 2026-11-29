'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { RecoveryStore } = require('./recovery-store.cjs')
const { RecoveryMonitor } = require('./recovery-core.cjs')

test('payment and checkpoint persist across restart; duplicate hashes are idempotent', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xrpl-recovery-test-'))
  const filename = path.join(dir, 'recovery.sqlite')
  const config = { account: 'receiver', network: 'standalone', initialCheckpoint: 10 }
  const record = { hash: 'hash-a', amount: '10', ledgerIndex: 11, source: 'sender', destinationTag: null }
  let store
  try {
    store = new RecoveryStore(filename, config)
    await store.recordPayment(record)
    await store.recordPayment(record)
    assert.equal(store.db.prepare('SELECT count(*) AS n FROM payments').get().n, 1)
    await store.commitCheckpoint(12)
    store.close()
    store = new RecoveryStore(filename, config)
    assert.equal(await store.getCheckpoint(), 12)
    assert.equal(store.db.prepare('SELECT count(*) AS n FROM payments').get().n, 1)
    await assert.rejects(store.recordPayment({ ...record, amount: '99' }), /conflicting duplicate/)
    assert.equal(store.db.prepare('SELECT amount FROM payments').get().amount, '"10"')
    await assert.rejects(store.commitCheckpoint(11), /backwards/)
    store.close()
    store = undefined
    assert.throws(() => new RecoveryStore(filename, { ...config, network: 'other' }), /different account or network/)
  } finally {
    if (store) store.close()
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('recovery resumes after a real database reopen without recording a duplicate', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xrpl-recovery-test-'))
  const filename = path.join(dir, 'recovery.sqlite')
  const config = { account: 'receiver', network: 'standalone', initialCheckpoint: 10 }
  const event = (hash, index) => ({ validated: true, ledger_index: index,
    tx: { hash, TransactionType: 'Payment', Account: 'sender', Destination: 'receiver' },
    meta: { TransactionResult: 'tesSUCCESS', delivered_amount: '10' } })
  let crash = true
  const client = {
    subscribe: async () => {},
    getValidatedLedger: async () => 12,
    hasLedgerRange: async () => true,
    accountTx: async ({ marker }) => {
      if (marker === 1 && crash) { crash = false; throw new Error('connection lost') }
      return { validated: true, ledger_index_min: 10, ledger_index_max: 12,
        transactions: marker == null ? [event('first', 11)] : [event('second', 12)],
        marker: marker == null ? 1 : undefined }
    },
  }
  let store
  try {
    store = new RecoveryStore(filename, config)
    let monitor = new RecoveryMonitor({ account: config.account, store, client })
    await assert.rejects(monitor.recover(), /connection lost/)
    assert.equal(await store.getCheckpoint(), 10)
    store.close()
    store = new RecoveryStore(filename, config)
    monitor = new RecoveryMonitor({ account: config.account, store, client })
    await monitor.recover()
    assert.equal(await store.getCheckpoint(), 12)
    assert.equal(store.db.prepare('SELECT count(*) AS n FROM payments').get().n, 2)
  } finally {
    if (store) store.close()
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
