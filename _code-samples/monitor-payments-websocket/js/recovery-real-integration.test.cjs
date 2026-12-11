'use strict'

// Opt-in only: creates disposable accounts and payments on a local standalone ledger.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { fork } = require('node:child_process')
const { RecoveryMonitor } = require('./recovery-core.cjs')
const { RecoveryStore } = require('./recovery-store.cjs')
const { WebSocketRecoveryClient } = require('./recovery-client.cjs')

test('standalone replay: same-ledger payments, pagination, crash and stream overlap', { timeout: 120000 }, async t => {
  if (process.env.XRPL_STANDALONE_MUTATING_TESTS !== '1') return t.skip('requires explicit standalone test opt-in')
  const endpoint = process.env.XRPL_STANDALONE_URL
  const url = new URL(endpoint)
  assert.equal(url.protocol, 'ws:')
  assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname), 'standalone server must be local')
  const xrpl = require(process.env.XRPL_TEST_XRPL_MODULE || 'xrpl')
  const setup = new xrpl.Client(endpoint)
  await setup.connect()
  const info = (await setup.request({ command: 'server_info' })).result.info
  assert.equal(info.peers, 0); assert.equal(info.validation_quorum, 0); assert.equal(info.network_id, 0)
  const root = xrpl.Wallet.fromSeed('snoPBrXtMeMyMHUVTgbuqAfg1SUTb') // public standalone genesis seed
  const target = xrpl.Wallet.generate()
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xrpl-recovery-real-'))
  let child
  const sockets = []
  const stores = []
  async function submit(amount, sequence) {
    const tx = await setup.autofill({ TransactionType: 'Payment', Account: root.address,
      Destination: target.address, Amount: String(amount), ...(sequence === undefined ? {} : { Sequence: sequence }) })
    const result = await setup.submit(tx, { wallet: root })
    assert.equal(result.result.engine_result, 'tesSUCCESS')
    return result.result.tx_json.hash
  }
  async function accept() { await setup.request({ command: 'ledger_accept' }) }
  async function makeMonitor(filename, checkpoint, onEvent = () => {}) {
    const store = new RecoveryStore(filename, { account: target.address, network: 'isolated-integration', initialCheckpoint: checkpoint })
    stores.push(store)
    const socket = new WebSocket(endpoint); sockets.push(socket)
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
    let monitor
    const client = new WebSocketRecoveryClient({ socket, networkId: 0,
      onTransaction: async event => { await monitor.receive(event); onEvent(event) },
      onDisconnect: () => monitor.disconnect() })
    monitor = new RecoveryMonitor({ account: target.address, store, client })
    return { monitor, client, store }
  }
  try {
    await submit(100000000); await accept()
    const checkpoint = (await setup.request({ command: 'server_info' })).result.info.validated_ledger.seq
    const seq = (await setup.request({ command: 'account_info', account: root.address, ledger_index: 'current' })).result.account_data.Sequence
    const expected = []
    for (let i = 0; i < 25; i++) expected.push(await submit(1000000 + i, seq + i))
    await accept()
    const paymentLedger = (await setup.request({ command: 'server_info' })).result.info.validated_ledger.seq
    assert.equal(paymentLedger, checkpoint + 1)
    const history = (await setup.request({ command: 'account_tx', account: target.address, ledger_index_min: paymentLedger, ledger_index_max: paymentLedger, forward: true, limit: 200 })).result
    assert.equal(history.transactions.length, 25)
    assert.deepEqual(history.transactions.map(x => x.hash).sort(), expected.slice().sort())

    // Kill a real child process after it has stored page one but before page two.
    const db = path.join(dir, 'crash.sqlite')
    child = fork(path.join(__dirname, 'recovery-crash-worker.cjs'), [endpoint, target.address, db, String(checkpoint)], { stdio: ['ignore', 'ignore', 'pipe', 'ipc'] })
    const firstPage = await Promise.race([
      new Promise((resolve, reject) => { child.on('message', msg => msg.event === 'error' ? reject(new Error(msg.message)) : resolve(msg)); child.on('exit', () => reject(new Error('worker exited before pagination'))) }),
      new Promise((_, reject) => { const timer = setTimeout(() => reject(new Error('pagination worker timeout')), 20000); timer.unref() }),
    ])
    assert.equal(firstPage.event, 'first-page-processed'); assert.equal(firstPage.checkpoint, checkpoint); assert.ok(firstPage.count > 0 && firstPage.count < 26)
    const exit = new Promise(resolve => child.once('exit', (_code, signal) => resolve(signal)))
    child.kill('SIGKILL'); assert.equal(await exit, 'SIGKILL'); child = undefined
    const replay = await makeMonitor(db, checkpoint)
    const actualCalls = []
    const accountTx = replay.client.accountTx.bind(replay.client)
    replay.client.accountTx = async opts => { const page = await accountTx({ ...opts, limit: 10 }); actualCalls.push({ from: opts.ledger_index_min, to: opts.ledger_index_max, marker: opts.marker }); return page }
    await replay.monitor.recover()
    assert.ok(actualCalls.length > 1); assert.ok(actualCalls.every(call => call.from === checkpoint && call.to === paymentLedger))
    assert.equal(replay.store.db.prepare('SELECT count(*) AS n FROM payments').get().n, 26) // funding + 25 same-ledger payments
    assert.equal(await replay.store.getCheckpoint(), paymentLedger)
    for (const hash of expected) assert.ok(replay.store.db.prepare('SELECT hash FROM payments WHERE hash = ?').get(hash))

    // Deliver a real subscription notification before replay captures its upper bound.
    let notify
    const notification = new Promise(resolve => { notify = resolve })
    const overlap = await makeMonitor(':memory:', paymentLedger, notify)
    const observed = []
    const record = overlap.store.recordPayment.bind(overlap.store)
    overlap.store.recordPayment = async p => { observed.push(p.hash); await record(p) }
    const subscribe = overlap.client.subscribe.bind(overlap.client)
    let overlapHash
    overlap.client.subscribe = async account => {
      await subscribe(account)
      overlapHash = await submit(3333333); await accept()
      const event = await Promise.race([notification, new Promise((_, reject) => { const timer = setTimeout(() => reject(new Error('notification timeout')), 10000); timer.unref() })])
      assert.equal(event.hash ?? event.tx_json?.hash, overlapHash)
    }
    await overlap.monitor.recover()
    assert.equal(observed.filter(hash => hash === overlapHash).length, 2)
    assert.equal(overlap.store.db.prepare('SELECT count(*) AS n FROM payments WHERE hash = ?').get(overlapHash).n, 1)
    t.diagnostic(`rippled ${info.build_version}: 25 payments in ledger ${paymentLedger}; ${actualCalls.length} real replay pages; SIGKILL after ${firstPage.count} records; real stream/history overlap deduplicated`)
  } finally {
    if (child) child.kill('SIGKILL')
    for (const socket of sockets) socket.close()
    for (const store of stores) store.close()
    await setup.disconnect()
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
