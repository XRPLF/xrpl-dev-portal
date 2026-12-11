'use strict'

const assert = require('node:assert/strict')
const { mkdtempSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { parseArgs } = require('node:util')
const { RecoveryMonitor } = require('./recovery-core.cjs')
const { RecoveryStore } = require('./recovery-store.cjs')

const { values } = parseArgs({ options: { json: { type: 'boolean' } } })

const account = 'synthetic-recipient'
const start = 4200
const end = 4202
const secondPage = { ledger: end, seq: 0 }
const expected = [
  { hash: 'A'.repeat(64), ledgerIndex: 4201, drops: '3000000' },
  { hash: 'B'.repeat(64), ledgerIndex: 4202, drops: '500000' },
  { hash: 'C'.repeat(64), ledgerIndex: 4202, drops: '500000' },
]

function notification({ hash, ledgerIndex, drops }, result = 'tesSUCCESS') {
  return {
    hash,
    ledger_index: ledgerIndex,
    validated: true,
    tx_json: { TransactionType: 'Payment', Account: 'synthetic-sender', Destination: account },
    meta: { TransactionResult: result, delivered_amount: drops },
  }
}

const [firstMissed, secondMissed, overlap] = expected.map(payment => notification(payment))
const failed = notification({ hash: 'D'.repeat(64), ledgerIndex: end, drops: 'unavailable' }, 'tecUNFUNDED_PAYMENT')
// Exercise the notification and history envelopes with the same payment hash.
const { hash: overlapHash, tx_json: overlapTx, ...overlapFields } = overlap
const liveOverlap = { ...overlapFields, transaction: { ...overlapTx, hash: overlapHash } }
const streamOnly = [expected[2]]
const interrupted = new Error('simulated disconnect before page 2 arrived')

function openStore(file) {
  return new RecoveryStore(file, { account, network: 'synthetic-demo', initialCheckpoint: start })
}

async function readState(store) {
  const rows = store.db.prepare('SELECT hash, ledger_index, amount FROM payments ORDER BY hash').all()
  return {
    checkpoint: await store.getCheckpoint(),
    payments: rows.map(row => ({ hash: row.hash, ledgerIndex: row.ledger_index, drops: JSON.parse(row.amount) })),
  }
}

async function attempt(file, { available = true, interrupt = false, error } = {}) {
  const store = openStore(file)
  const requestedMarkers = []
  const processedHashes = []
  const write = store.recordPayment.bind(store)
  store.recordPayment = (payment) => {
    processedHashes.push(payment.hash)
    return write(payment)
  }
  const client = {
    async subscribe(subscribedAccount) {
      assert.equal(subscribedAccount, account)
      await monitor.receive(liveOverlap)
    },
    async getValidatedLedger() { return end },
    async hasLedgerRange(min, max) {
      assert.deepEqual([min, max], [start, end], 'recovery must verify the fixed validated range')
      return available
    },
    async accountTx(request) {
      assert.deepEqual(
        [request.account, request.ledger_index_min, request.ledger_index_max, request.forward],
        [account, start, end, true],
        'each page must use the same account, range, and order',
      )
      const { marker } = request
      requestedMarkers.push(marker ?? null)
      const page = { validated: true, ledger_index_min: start, ledger_index_max: end }
      if (marker === undefined) return { ...page, transactions: [firstMissed], marker: secondPage }
      assert.deepEqual(marker, secondPage)
      if (interrupt) throw interrupted
      return { ...page, transactions: [secondMissed, overlap, failed] }
    },
  }
  const monitor = new RecoveryMonitor({ account, client, store })
  try {
    if (error) await assert.rejects(monitor.recover(), error)
    else await monitor.recover()
    return { ...await readState(store), requestedMarkers, processedHashes }
  } finally {
    monitor.disconnect()
    store.close()
  }
}

function count(records, hash) {
  return records.filter(record => record.hash === hash).length
}

function total(records) {
  return records.reduce((sum, record) => sum + BigInt(record.drops), 0n).toString()
}

async function run() {
  const dir = mkdtempSync(join(tmpdir(), 'xrpl-payment-recovery-demo-'))
  const file = join(dir, 'payments.sqlite')
  try {
    const stopped = await attempt(file, { interrupt: true, error: { message: interrupted.message } })
    assert.deepEqual(stopped.requestedMarkers, [null, secondPage])
    assert.equal(stopped.checkpoint, start, 'a disconnect must leave the last fully scanned ledger unchanged')
    assert.deepEqual(stopped.payments, [expected[0]], 'page one must already be durable when page two fails')

    const blocked = await attempt(file, { available: false, error: /validated ledger history is incomplete/ })
    assert.deepEqual(blocked.requestedMarkers, [], 'do not replay from an incomplete history range')
    assert.equal(blocked.checkpoint, start, 'unavailable history must not advance the checkpoint')
    assert.deepEqual(blocked.payments, stopped.payments)

    const recovered = await attempt(file)
    assert.deepEqual(recovered.requestedMarkers, [null, secondPage], 'restart must replay both original pages')
    assert.equal(recovered.processedHashes.filter(hash => hash === overlap.hash).length, 2, 'overlap must reach the store from both sources')
    assert.equal(recovered.checkpoint, end, 'complete replay must advance the checkpoint')
    assert.deepEqual(recovered.payments, expected, 'all and only the expected hashes, ledgers, and delivered drops must be present')
    assert.equal(total(recovered.payments), '4000000', 'recorded total must equal the expected delivered drops')

    const reopened = openStore(file)
    try {
      assert.deepEqual(await readState(reopened), { checkpoint: end, payments: expected }, 'the final records and checkpoint must survive reopening SQLite')
    } finally {
      reopened.close()
    }

    const unchecked = [...streamOnly, ...expected]
    assert.deepEqual(expected.filter(payment => count(streamOnly, payment.hash) === 0), expected.slice(0, 2))
    assert.equal(count(unchecked, overlap.hash), 2)
    return {
      source: 'Synthetic XRPL events · draft recovery code · on-disk SQLite',
      checkpoints: { start, interrupted: stopped.checkpoint, incompleteHistory: blocked.checkpoint, recovered: recovered.checkpoint },
      replayPages: recovered.requestedMarkers.length,
      recordsAfterInterrupt: stopped.payments.length,
      records: expected.map(payment => ({
        ...payment,
        streamOnly: count(streamOnly, payment.hash),
        streamPlusHistoryWithoutDeduplication: count(unchecked, payment.hash),
        recovered: count(recovered.payments, payment.hash),
      })),
      totalsInDrops: {
        streamOnly: total(streamOnly),
        streamPlusHistoryWithoutDeduplication: total(unchecked),
        recovered: total(recovered.payments),
      },
      status: 'PASS',
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

function print(report) {
  console.log('XRPL payment recovery demo')
  console.log(`${report.source}\n`)
  console.log(`Started at ledger ${report.checkpoints.start}. The stream-only monitor missed two payments.`)
  console.log(`The connection dropped before page 2 arrived. Page 1 saved ${report.recordsAfterInterrupt} payment and the checkpoint stayed at ${report.checkpoints.interrupted}.`)
  console.log(`With incomplete history, recovery stopped and the checkpoint stayed at ${report.checkpoints.incompleteHistory}.`)
  console.log(`After reopening SQLite, recovery read ${report.replayPages} pages and advanced to ledger ${report.checkpoints.recovered}.\n`)
  console.table(report.records.map(row => ({
    'Demo hash prefix': row.hash.slice(0, 8),
    Ledger: row.ledgerIndex,
    'Delivered drops': row.drops,
    'Stream only': row.streamOnly,
    'Replay with no duplicate check': row.streamPlusHistoryWithoutDeduplication,
    'Saved by #4107': row.recovered,
  })))
  console.log(`The stream recorded ${report.totalsInDrops.streamOnly} drops. Unchecked replay counted ${report.totalsInDrops.streamPlusHistoryWithoutDeduplication} drops. Recovery saved ${report.totalsInDrops.recovered} drops.`)
  console.log('PASS — saved all three payments exactly once, excluded the failed payment, and persisted the final checkpoint.')
}

run().then(report => {
  if (values.json) console.log(JSON.stringify(report, null, 2))
  else print(report)
}).catch(error => {
  console.error('FAIL — XRPL payment recovery regression')
  console.error(error)
  process.exitCode = 1
})
