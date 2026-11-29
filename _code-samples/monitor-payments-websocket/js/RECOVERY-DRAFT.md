# Payment recovery prototype (draft)

This is a draft tutorial example for issue #4076, shared for feedback on the recovery approach. It is not a production payment processor.

`recovery-core.cjs` coordinates subscription buffering, a fixed validated ledger range, paginated `account_tx` replay, hash-based deduplication, and checkpointing. `recovery-store.cjs` provides an example SQLite observation store. `recovery-client.cjs` provides a small WebSocket adapter. The store records observations; it does not credit an account or perform payments.

`monitor-recovery.cjs` connects the pieces and retries after a dropped connection. It requires an explicit endpoint, monitored address, network ID, trusted initial ledger and database file. See the tutorial section for usage and limitations.

To inspect observations while the example is running, use a SQLite reader, for example:

```sh
sqlite3 /path/to/recovery.sqlite 'SELECT hash, ledger_index, amount FROM payments ORDER BY ledger_index;'
```

Run the unit tests with Node.js 22.13 or later (which provides `node:sqlite` and `node:test`):

```sh
node --test monitor-recovery.test.cjs recovery-core.test.cjs recovery-client.test.cjs recovery-store.test.cjs
```

The tests use simulated server responses; the store tests use a real temporary SQLite database. A separate read-only standalone-server check is opt-in:

```sh
XRPL_STANDALONE_URL=ws://127.0.0.1:16007 node --test recovery-standalone.test.cjs
```

The endpoint must be a locally operated standalone `rippled` server with no peers. Do not use a public endpoint for this check.

An additional local test against standalone `rippled` 3.4.1 used disposable test accounts and recovered a payment validated while the monitor was disconnected.
An opt-in integration test exercises pagination, multiple same-ledger payments, a process killed during replay, and an actual stream/history overlap against a locally operated standalone `rippled` server. The test creates disposable accounts and payments on that server's isolated ledger. It requires the repository's `xrpl` dependency and an explicitly started standalone server; never use a public network or a real wallet. From a fresh checkout, first run `npm ci` at the repository root, then return to this sample directory:

```sh
XRPL_STANDALONE_MUTATING_TESTS=1 XRPL_STANDALONE_URL=ws://127.0.0.1:6006 node --test recovery-real-integration.test.cjs
```

With standalone `rippled` 3.4.1, the test verified 25 payments in one ledger across three replay pages, recovery after the replay process was forcibly stopped following its first page, and deduplication of a real subscription notification also returned in history. It verifies the test scenario, not all deployments, network failure modes, or payment types.

## Open work and review questions

- Review whether the reconnecting client and tutorial text are clear and appropriately scoped.
- Extend integration coverage beyond the tested standalone server version and test-ledger scenarios.
- Review server trust, network identity, asset handling, storage failures, and operational limits before considering production use. A network ID alone does not uniquely identify every private network.
- The SQLite store atomically records an observation and its transaction hash; it does not make an external credit atomic or guarantee exactly-once processing by a separate system. Applications must define their own accounting and durable delivery boundaries.
- A self-payment can have the monitored account as both source and destination; it must not automatically be treated as an external deposit.

Feedback is welcome on whether this scope and approach fit the tutorial, and on how to simplify the example without losing the recovery guarantees described in the issue.
