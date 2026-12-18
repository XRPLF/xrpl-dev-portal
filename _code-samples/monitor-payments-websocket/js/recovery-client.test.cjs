'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { WebSocketRecoveryClient, coversLedgerRange } = require('./recovery-client.cjs')

class FakeSocket extends EventTarget {
  constructor() { super(); this.readyState = 1; this.sent = [] }
  send(message) { this.sent.push(JSON.parse(message)) }
  close() { this.readyState = 3; this.dispatchEvent(new Event('close')) }
  receive(message) { this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(message) })) }
}

test('checks contiguous ranges and refuses gaps or malformed coverage', () => {
  assert.equal(coversLedgerRange('1-5,6-10,20-30', 3, 9), true)
  assert.equal(coversLedgerRange('1-5,7-10', 3, 9), false)
  assert.equal(coversLedgerRange('empty', 3, 9), false)
  assert.equal(coversLedgerRange('1-5,bad', 3, 4), false)
  assert.equal(coversLedgerRange('20-10', 10, 20), false)
})

test('routes responses by ID and forces API v2', async () => {
  const socket = new FakeSocket()
  const client = new WebSocketRecoveryClient({ socket, networkId: 1, onTransaction: () => {}, onDisconnect: () => {} })
  const one = client.request({ command: 'ping' })
  const two = client.request({ command: 'server_info', api_version: 1 })
  assert.equal(socket.sent[1].api_version, 2)
  socket.receive({ type: 'response', id: socket.sent[1].id, status: 'success', result: { n: 2 } })
  socket.receive({ type: 'response', id: socket.sent[0].id, status: 'success', result: { n: 1 } })
  assert.deepEqual(await one, { n: 1 })
  assert.deepEqual(await two, { n: 2 })
})

test('rejects pending requests and notifies once on disconnect', async () => {
  const socket = new FakeSocket(); let disconnects = 0
  const client = new WebSocketRecoveryClient({ socket, networkId: 1, onTransaction: () => {}, onDisconnect: () => { disconnects++ } })
  const pending = client.request({ command: 'ping' })
  socket.close(); socket.dispatchEvent(new Event('error'))
  await assert.rejects(pending, /connection closed/)
  assert.equal(disconnects, 1)
})

test('rejects a server from a different network', async () => {
  const socket = new FakeSocket()
  const client = new WebSocketRecoveryClient({ socket, networkId: 1, onTransaction: () => {}, onDisconnect: () => {} })
  const pending = client.serverInfo()
  socket.receive({ type: 'response', id: socket.sent[0].id, status: 'success', result: { info: { network_id: 0 } } })
  await assert.rejects(pending, /network ID/)
})
