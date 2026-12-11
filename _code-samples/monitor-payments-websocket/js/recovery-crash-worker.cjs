'use strict'
// Child used only by the opt-in isolated-server integration test.
const { RecoveryMonitor } = require('./recovery-core.cjs')
const { RecoveryStore } = require('./recovery-store.cjs')
const { WebSocketRecoveryClient } = require('./recovery-client.cjs')

async function main() {
  const [endpoint, account, database, checkpoint] = process.argv.slice(2)
  const store = new RecoveryStore(database, { account, network: 'isolated-integration', initialCheckpoint: Number(checkpoint) })
  const socket = new WebSocket(endpoint)
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
  let monitor
  const client = new WebSocketRecoveryClient({ socket, networkId: 0, onTransaction: e => monitor.receive(e), onDisconnect: () => monitor.disconnect() })
  monitor = new RecoveryMonitor({ account, store, client })
  const original = client.accountTx.bind(client)
  client.accountTx = async request => {
    if (request.marker != null) {
      process.send({ event: 'first-page-processed', checkpoint: await store.getCheckpoint(), count: store.db.prepare('SELECT count(*) AS n FROM payments').get().n })
      await new Promise(() => {}) // parent forcibly stops this process here
    }
    return original({ ...request, limit: 10 })
  }
  await monitor.recover()
  throw new Error('server did not provide a pagination marker')
}
main().catch(error => { if (process.send) process.send({ event: 'error', message: error.message }); process.exitCode = 1 })
