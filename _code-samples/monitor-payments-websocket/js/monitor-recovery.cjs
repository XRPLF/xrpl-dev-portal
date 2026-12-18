'use strict'

// Teaching example only. No seeds, signing, transactions, or credits.
const { WebSocketRecoveryClient } = require('./recovery-client.cjs')
const { RecoveryMonitor } = require('./recovery-core.cjs')
const { RecoveryStore } = require('./recovery-store.cjs')

function parseOptions(args) {
  const [endpoint, account, networkIdText, checkpointText, database] = args
  if (args.length !== 5 || !/^\d+$/.test(networkIdText) || !/^\d+$/.test(checkpointText)) {
    throw new Error('Usage: node monitor-recovery.cjs <ws-url> <account> <network-id> <initial-ledger> <sqlite-file>')
  }
  const url = new URL(endpoint)
  if (url.username || url.password || (url.protocol !== 'wss:' &&
      !(url.protocol === 'ws:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)))) {
    throw new Error('Use wss:// or a local ws:// endpoint without embedded credentials')
  }
  const networkId = Number(networkIdText); const initialCheckpoint = Number(checkpointText)
  if (!account || !database || !Number.isSafeInteger(networkId) || !Number.isSafeInteger(initialCheckpoint)) throw new Error('Invalid options')
  return { endpoint, account, networkId, initialCheckpoint, database }
}

// Resolves on a dropped connection and rejects on data or processing errors.
async function runSession({ endpoint, account, networkId, store, WebSocketClass = WebSocket, signal, connectTimeoutMs = 10000 }) {
  if (signal?.aborted) return
  const socket = new WebSocketClass(endpoint)
  let monitor
  let terminalError
  let settle
  const ended = new Promise(resolve => { settle = resolve })
  const closeSocket = () => { try { socket.close() } catch { /* socket may already be closed */ } }
  const connectTimer = setTimeout(() => { closeSocket(); settle() }, connectTimeoutMs)
  const onAbort = () => { closeSocket(); settle() }
  signal?.addEventListener('abort', onAbort, { once: true })
  socket.addEventListener('close', () => settle(), { once: true })
  socket.addEventListener('error', () => settle(), { once: true })
  try {
    const opened = await Promise.race([
      new Promise(resolve => socket.addEventListener('open', () => resolve(true), { once: true })),
      ended.then(() => false),
    ])
    clearTimeout(connectTimer)
    if (!opened || signal?.aborted) return
    const client = new WebSocketRecoveryClient({ socket, networkId,
      onTransaction: event => monitor.receive(event),
      onDisconnect: () => { monitor.disconnect(); settle() },
      onError: error => { terminalError = error; settle() },
    })
    monitor = new RecoveryMonitor({ account, store, client })
    try {
      await monitor.recover()
      if (!signal?.aborted) console.log('Caught up through ledger', await store.getCheckpoint())
      await ended
    } catch (error) {
      if (!client.closed && !signal?.aborted) throw error
    }
    if (terminalError) throw terminalError
  } finally {
    clearTimeout(connectTimer)
    signal?.removeEventListener('abort', onAbort)
    closeSocket()
  }
}

async function run(options, signal) {
  const store = new RecoveryStore(options.database, { account: options.account,
    network: `${options.endpoint}|${options.networkId}`, initialCheckpoint: options.initialCheckpoint })
  try {
    while (!signal.aborted) {
      await runSession({ ...options, store, signal })
      if (signal.aborted) break
      console.error('Connection closed. Retrying in 5 seconds; recovery starts from the saved checkpoint.')
      await new Promise(resolve => {
        const timer = setTimeout(done, 5000)
        function done() { clearTimeout(timer); signal.removeEventListener('abort', done); resolve() }
        signal.addEventListener('abort', done, { once: true })
        if (signal.aborted) done()
      })
    }
  } finally { store.close() }
}

if (require.main === module) {
  const controller = new AbortController()
  process.once('SIGINT', () => controller.abort())
  Promise.resolve().then(() => run(parseOptions(process.argv.slice(2)), controller.signal))
    .catch(error => { console.error('Recovery stopped:', error.message); process.exitCode = 1 })
}

module.exports = { parseOptions, runSession }
