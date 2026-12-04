'use strict'

// An XRPL server may have disjoint history, e.g. "10-20,23-40".
function coversLedgerRange(completeLedgers, from, to) {
  if (typeof completeLedgers !== 'string' || completeLedgers === 'empty') return false
  const ranges = []
  for (const part of completeLedgers.split(',')) {
    const match = /^(\d+)(?:-(\d+))?$/.exec(part.trim())
    if (!match) return false
    const start = Number(match[1]); const end = Number(match[2] ?? match[1])
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) return false
    ranges.push([start, end])
  }
  ranges.sort((a, b) => a[0] - b[0])
  let next = from
  for (const [start, end] of ranges) {
    if (end < next) continue
    if (start > next) return false
    next = end + 1
    if (next > to) return true
  }
  return false
}

class WebSocketRecoveryClient {
  constructor({ socket, networkId, onTransaction, onDisconnect, onError = () => {}, timeoutMs = 10000 }) {
    if (!Number.isSafeInteger(networkId) || networkId < 0) throw new Error('expected network ID is required')
    this.socket = socket
    this.networkId = networkId
    this.onTransaction = onTransaction
    this.onDisconnect = onDisconnect
    this.onError = onError
    this.timeoutMs = timeoutMs
    this.pending = new Map()
    this.nextId = 1
    this.closed = false
    socket.addEventListener('message', (event) => this.handleMessage(event))
    socket.addEventListener('close', () => this.handleClose())
    socket.addEventListener('error', () => this.handleClose())
  }

  handleClose() {
    if (this.closed) return
    this.closed = true
    for (const request of this.pending.values()) {
      clearTimeout(request.timer)
      request.reject(new Error('XRPL connection closed'))
    }
    this.pending.clear()
    this.onDisconnect()
  }

  handleMessage(event) {
    let message
    try {
      message = JSON.parse(event.data)
      if (!message || typeof message !== 'object' || Array.isArray(message)) throw new Error('invalid XRPL message')
    } catch (error) { this.onError(error); this.socket.close(); return }
    if (message.type === 'transaction') {
      Promise.resolve().then(() => this.onTransaction(message)).catch((error) => { this.onError(error); this.socket.close() })
      return
    }
    const request = this.pending.get(message.id)
    if (!request) return
    this.pending.delete(message.id)
    clearTimeout(request.timer)
    if (message.status !== 'success' || message.result?.error) {
      request.reject(new Error(message.error_message ?? message.result?.error_message ?? 'XRPL request failed'))
    } else request.resolve(message.result)
  }

  request(command) {
    if (this.closed || this.socket.readyState !== 1) return Promise.reject(new Error('XRPL connection is not open'))
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        this.socket.close()
        reject(new Error('XRPL request timed out'))
      }, this.timeoutMs)
      this.pending.set(id, { resolve, reject, timer })
      try { this.socket.send(JSON.stringify({ ...command, api_version: 2, id })) }
      catch (error) { clearTimeout(timer); this.pending.delete(id); reject(error) }
    })
  }

  async serverInfo() {
    const result = await this.request({ command: 'server_info' })
    const info = result.info
    if (info?.network_id !== this.networkId) throw new Error('unexpected or unavailable network ID')
    return info
  }

  async subscribe(account) { await this.request({ command: 'subscribe', accounts: [account] }) }

  async getValidatedLedger() {
    const info = await this.serverInfo()
    const index = info.validated_ledger?.seq
    if (!Number.isSafeInteger(index)) throw new Error('validated ledger unavailable')
    return index
  }

  async hasLedgerRange(from, to) {
    const info = await this.serverInfo()
    return coversLedgerRange(info.complete_ledgers, from, to)
  }

  async accountTx(options) { return this.request({ command: 'account_tx', ...options }) }
}

module.exports = { WebSocketRecoveryClient, coversLedgerRange }
