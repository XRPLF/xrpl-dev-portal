'use strict'

// Read-only integration check for a locally operated standalone rippled.
// Run explicitly: XRPL_STANDALONE_URL=ws://127.0.0.1:16007 node --test recovery-standalone.test.cjs
const test = require('node:test')
const assert = require('node:assert/strict')
const { WebSocketRecoveryClient } = require('./recovery-client.cjs')
const { RecoveryMonitor } = require('./recovery-core.cjs')
const { RecoveryStore } = require('./recovery-store.cjs')

test('read-only recovery against a local standalone server', async (t) => {
  const endpoint = process.env.XRPL_STANDALONE_URL
  if (!endpoint) return t.skip('set XRPL_STANDALONE_URL to run explicitly')
  const url = new URL(endpoint)
  assert.equal(url.protocol, 'ws:')
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname), 'endpoint must be local')
  const socket = new WebSocket(endpoint)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', () => reject(new Error('cannot connect to standalone server')), { once: true })
  })
  const account = 'rHb9CJAWyB4rj91VRWn96DkukG4bwdtyTh'
  let monitor
  const client = new WebSocketRecoveryClient({ socket, networkId: 0,
    onTransaction: event => monitor.receive(event), onDisconnect: () => monitor?.disconnect() })
  let store
  try {
    const info = await client.serverInfo()
    assert.equal(info.peers, 0, 'server must not have network peers')
    assert.equal(info.validation_quorum, 0, 'server must be standalone')
    const ledger = info.validated_ledger.seq
    assert.equal(await client.hasLedgerRange(ledger, ledger), true)
    const history = await client.accountTx({ account, ledger_index_min: ledger, ledger_index_max: ledger, forward: true })
    assert.equal(history.validated, true)
    assert.equal(history.ledger_index_min, ledger)
    assert.equal(history.ledger_index_max, ledger)
    store = new RecoveryStore(':memory:', { account, network: 'isolated-standalone', initialCheckpoint: ledger })
    monitor = new RecoveryMonitor({ account, store, client })
    await monitor.recover()
    assert.equal(await store.getCheckpoint(), ledger)
    assert.equal(monitor.mode, 'live')
    t.diagnostic(`rippled ${info.build_version}, ledger ${ledger}, ${history.transactions.length} history entries`)
  } finally {
    socket.close()
    store?.close()
  }
})
