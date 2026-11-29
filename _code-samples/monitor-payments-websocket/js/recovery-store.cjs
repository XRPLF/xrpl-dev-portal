'use strict'

// Demonstration store: one monitored account and network per database.
// Payment observations and hashes share one SQL row; no external credit is made.
const { DatabaseSync } = require('node:sqlite')

class RecoveryStore {
  constructor(filename, { account, network, initialCheckpoint }) {
    if (typeof account !== 'string' || !account || typeof network !== 'string' || !network ||
        !Number.isSafeInteger(initialCheckpoint) || initialCheckpoint < 0) {
      throw new Error('account, network and a trusted initial checkpoint are required')
    }
    this.db = new DatabaseSync(filename)
    try {
      this.db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL;')
      this.db.exec(`CREATE TABLE IF NOT EXISTS context (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        account TEXT NOT NULL, network TEXT NOT NULL,
        checkpoint INTEGER NOT NULL CHECK (checkpoint >= 0)
      ); CREATE TABLE IF NOT EXISTS payments (
        hash TEXT PRIMARY KEY, ledger_index INTEGER NOT NULL,
        amount TEXT NOT NULL, source TEXT, destination_tag INTEGER
      );`)
      this.db.prepare('INSERT OR IGNORE INTO context (id, account, network, checkpoint) VALUES (1, ?, ?, ?)')
        .run(account, network, initialCheckpoint)
      const saved = this.db.prepare('SELECT account, network FROM context WHERE id = 1').get()
      if (saved.account !== account || saved.network !== network) throw new Error('database belongs to a different account or network')
    } catch (error) {
      this.db.close()
      throw error
    }
  }

  async getCheckpoint() {
    return this.db.prepare('SELECT checkpoint FROM context WHERE id = 1').get().checkpoint
  }

  async commitCheckpoint(ledgerIndex) {
    if (!Number.isSafeInteger(ledgerIndex) || ledgerIndex < 0) throw new Error('invalid checkpoint')
    const result = this.db.prepare('UPDATE context SET checkpoint = ? WHERE id = 1 AND checkpoint <= ?').run(ledgerIndex, ledgerIndex)
    if (result.changes !== 1) throw new Error('checkpoint cannot move backwards')
  }

  async recordPayment({ hash, amount, ledgerIndex, source, destinationTag }) {
    const normalized = typeof amount === 'string' ? amount : Object.fromEntries(Object.entries(amount).sort(([a], [b]) => a.localeCompare(b)))
    const encoded = JSON.stringify(normalized)
    this.db.exec('BEGIN IMMEDIATE')
    try {
      this.db.prepare('INSERT OR IGNORE INTO payments (hash, ledger_index, amount, source, destination_tag) VALUES (?, ?, ?, ?, ?)')
        .run(hash, ledgerIndex, encoded, source, destinationTag)
      const stored = this.db.prepare('SELECT ledger_index, amount, source, destination_tag FROM payments WHERE hash = ?').get(hash)
      if (stored.ledger_index !== ledgerIndex || stored.amount !== encoded || stored.source !== source || stored.destination_tag !== destinationTag) {
        throw new Error('conflicting duplicate payment')
      }
      this.db.exec('COMMIT')
    } catch (error) {
      this.db.exec('ROLLBACK')
      throw error
    }
  }

  close() { this.db.close() }
}

module.exports = { RecoveryStore }
