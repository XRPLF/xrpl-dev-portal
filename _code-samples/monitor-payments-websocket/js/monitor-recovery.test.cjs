'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { parseOptions, runSession } = require('./monitor-recovery.cjs')
const { RecoveryStore } = require('./recovery-store.cjs')

test('requires explicit endpoint and rejects insecure remote endpoints', () => {
  assert.throws(() => parseOptions([]), /Usage/)
  assert.throws(() => parseOptions(['ws://example.com', 'account', '0', '10', 'file']), /Use wss/)
  assert.throws(() => parseOptions(['wss://user:pass@example.com', 'account', '0', '10', 'file']), /credentials/)
  assert.equal(parseOptions(['ws://127.0.0.1:6006', 'account', '0', '10', 'file']).networkId, 0)
})

test('session replays a missed payment and stops on disconnect', async () => {
  const event = { validated: true, ledger_index: 11, hash: 'A', tx_json: {
    TransactionType: 'Payment', Account: 'sender', Destination: 'receiver' },
  meta: { TransactionResult: 'tesSUCCESS', delivered_amount: '10' } }
  class Socket extends EventTarget {
    constructor() { super(); this.readyState = 0; setImmediate(() => { this.readyState = 1; this.dispatchEvent(new Event('open')) }) }
    send(data) {
      const request = JSON.parse(data)
      const result = request.command === 'server_info' ? { info: { network_id: 0, validated_ledger: { seq: 12 }, complete_ledgers: '10-12' } } :
        request.command === 'account_tx' ? { validated: true, ledger_index_min: 10, ledger_index_max: 12, transactions: [event] } : {}
      setImmediate(() => this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ id: request.id, status: 'success', result }) })))
      if (request.command === 'account_tx') setTimeout(() => this.close(), 50)
    }
    close() { if (this.readyState !== 3) { this.readyState = 3; this.dispatchEvent(new Event('close')) } }
  }
  const store = new RecoveryStore(':memory:', { account: 'receiver', network: 'test', initialCheckpoint: 10 })
  try {
    await runSession({ endpoint: 'ws://localhost', account: 'receiver', networkId: 0, store, WebSocketClass: Socket })
    assert.equal(await store.getCheckpoint(), 12)
    assert.equal(store.db.prepare('SELECT count(*) AS n FROM payments').get().n, 1)
  } finally { store.close() }
})

test('a connection that never opens times out so the caller can retry', async () => {
  let socket
  class StalledSocket extends EventTarget {
    constructor() { super(); socket = this }
    close() { this.closed = true }
  }
  await runSession({ endpoint: 'ws://localhost', account: 'receiver', networkId: 0,
    store: {}, WebSocketClass: StalledSocket, connectTimeoutMs: 10 })
  assert.equal(socket.closed, true)
})

test('socket handler reports malformed messages and processing exceptions', async () => {
  const { WebSocketRecoveryClient } = require('./recovery-client.cjs')
  class Socket extends EventTarget { close() { this.closed = true } }
  const first = new Socket(); const errors = []
  new WebSocketRecoveryClient({ socket: first, networkId: 0, onTransaction: () => {}, onDisconnect: () => {}, onError: e => errors.push(e) })
  first.dispatchEvent(new MessageEvent('message', { data: 'null' }))
  assert.equal(first.closed, true); assert.equal(errors.length, 1)
  const second = new Socket()
  new WebSocketRecoveryClient({ socket: second, networkId: 0, onTransaction: () => { throw new Error('storage failed') }, onDisconnect: () => {}, onError: e => errors.push(e) })
  second.dispatchEvent(new MessageEvent('message', { data: '{"type":"transaction"}' }))
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(second.closed, true); assert.match(errors[1].message, /storage failed/)
})
