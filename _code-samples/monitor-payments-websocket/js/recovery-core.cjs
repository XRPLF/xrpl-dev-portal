'use strict'

// Local prototype for issue #4076. The caller supplies a durable, atomic store
// and transport; this file does not connect to an XRPL server or credit accounts.

function validateDeliveredAmount(amount) {
  if (typeof amount === 'string' && /^(0|[1-9]\d*)$/.test(amount)) return
  if (amount && typeof amount === 'object' && !Array.isArray(amount)) {
    const value = amount.value
    if (typeof value !== 'string') throw new Error('invalid delivered amount')
    const issued = typeof amount.currency === 'string' && amount.currency.length > 0 &&
      typeof amount.issuer === 'string' && amount.issuer.length > 0 &&
      /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value)
    const mpt = typeof amount.mpt_issuance_id === 'string' &&
      /^[0-9A-Fa-f]{48}$/.test(amount.mpt_issuance_id) && /^(0|[1-9]\d*)$/.test(value)
    if (issued || mpt) return
  }
  throw new Error('delivered amount unavailable or invalid')
}

class RecoveryMonitor {
  constructor({ account, store, client, maxBuffered = 10000 }) {
    if (!Number.isSafeInteger(maxBuffered) || maxBuffered < 1) throw new Error('invalid buffer limit')
    this.account = account
    this.store = store
    this.client = client
    this.generation = 0
    this.buffer = []
    this.mode = 'stopped'
    this.liveQueue = Promise.resolve()
    this.maxBuffered = maxBuffered
  }

  disconnect() {
    this.generation += 1
    this.mode = 'stopped'
    this.buffer = []
  }

  receive(event) {
    if (this.mode === 'stopped') return Promise.reject(new Error('monitor is stopped'))
    if (this.mode === 'buffering') {
      if (this.buffer.length >= this.maxBuffered) {
        this.disconnect()
        return Promise.reject(new Error('live notification buffer is full'))
      }
      this.buffer.push(event)
      return Promise.resolve()
    }
    // Serialize live events so duplicate notifications cannot race each other.
    const work = this.liveQueue.then(() => this.process(event))
    this.liveQueue = work.catch((error) => {
      this.disconnect()
      throw error
    })
    return this.liveQueue
  }

  async process(event) {
    if (event?.validated !== true) return
    const tx = event.tx_json ?? event.transaction ?? event.tx
    const meta = event.meta
    const hash = event.hash ?? tx?.hash
    if (!tx || !meta || typeof hash !== 'string' || !hash) {
      throw new Error('validated transaction is missing metadata or hash')
    }
    if (tx.TransactionType !== 'Payment' || tx.Destination !== this.account) return
    if (typeof tx.Account !== 'string' || !tx.Account) throw new Error('payment source unavailable')
    if (typeof meta.TransactionResult !== 'string') throw new Error('transaction result unavailable')
    if (meta.TransactionResult !== 'tesSUCCESS') return
    const amount = meta.delivered_amount
    validateDeliveredAmount(amount)
    const ledgerIndex = event.ledger_index ?? tx.ledger_index
    if (!Number.isSafeInteger(ledgerIndex) || ledgerIndex < 0) throw new Error('ledger index unavailable')
    // recordPayment must atomically persist both the payment and its hash, and
    // must be idempotent by hash, including across restarts and concurrent calls.
    await this.store.recordPayment({ hash, amount, ledgerIndex, source: tx.Account, destinationTag: tx.DestinationTag ?? null })
  }

  async recover() {
    if (this.mode !== 'stopped') throw new Error('monitor already running')
    this.liveQueue = Promise.resolve()
    const generation = ++this.generation
    this.mode = 'buffering'
    const ensureConnected = () => {
      if (this.generation !== generation) throw new Error('connection lost during recovery')
    }
    try {
      const from = await this.store.getCheckpoint()
      if (!Number.isSafeInteger(from) || from < 0) throw new Error('a trusted initial ledger checkpoint is required')
      await this.client.subscribe(this.account)
      ensureConnected()
      const to = await this.client.getValidatedLedger()
      ensureConnected()
      if (!Number.isSafeInteger(to) || to < from) throw new Error('invalid validated ledger range')
      if (!(await this.client.hasLedgerRange(from, to))) throw new Error('validated ledger history is incomplete')
      ensureConnected()
      let marker
      const seenMarkers = new Set()
      do {
        const page = await this.client.accountTx({ account: this.account, ledger_index_min: from, ledger_index_max: to, forward: true, marker })
        ensureConnected()
        if (page.validated !== true || page.ledger_index_min !== from || page.ledger_index_max !== to || !Array.isArray(page.transactions)) {
          throw new Error('requested validated history range is unavailable')
        }
        for (const item of page.transactions) {
          ensureConnected()
          if (item.validated === false) throw new Error('unvalidated transaction in replay range')
          const index = item.ledger_index ?? item.tx_json?.ledger_index ?? item.tx?.ledger_index
          if (!Number.isSafeInteger(index) || index < from || index > to) throw new Error('transaction outside requested ledger range')
          await this.process({ ...item, validated: item.validated ?? page.validated })
        }
        marker = page.marker
        if (marker != null) {
          const markerKey = JSON.stringify(marker)
          if (seenMarkers.has(markerKey)) throw new Error('server repeated a pagination marker')
          seenMarkers.add(markerKey)
        }
      } while (marker != null)
      ensureConnected()
      if (!(await this.client.hasLedgerRange(from, to))) throw new Error('validated ledger history became incomplete')
      ensureConnected()
      // The checkpoint advances only after all pages are durably processed.
      await this.store.commitCheckpoint(to)
      ensureConnected()
      while (this.buffer.length > 0) {
        const event = this.buffer.shift()
        await this.process(event)
        ensureConnected()
      }
      this.mode = 'live'
    } catch (error) {
      this.disconnect()
      throw error
    }
  }
}

module.exports = { RecoveryMonitor }
