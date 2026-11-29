# Payment recovery prototype (draft)

This is an early prototype for issue #4076, shared for feedback on the recovery approach. It is not a finished tutorial or a production payment processor.

`recovery-core.cjs` coordinates subscription buffering, a fixed validated ledger range, paginated `account_tx` replay, hash-based deduplication, and checkpointing. `recovery-store.cjs` provides an example SQLite observation store. `recovery-client.cjs` provides a small WebSocket adapter. The store records observations; it does not credit an account or perform payments.

Run the unit tests with Node.js 22.13 or later (which provides `node:sqlite` and `node:test`):

```sh
node --test recovery-core.test.cjs recovery-client.test.cjs recovery-store.test.cjs
```

The tests use simulated server responses; the store tests use a real temporary SQLite database. A separate read-only standalone-server check is opt-in:

```sh
XRPL_STANDALONE_URL=ws://127.0.0.1:16007 node --test recovery-standalone.test.cjs
```

The endpoint must be a locally operated standalone `rippled` server with no peers. Do not use a public endpoint for this check.

An additional local test against standalone `rippled` 3.4.1 used disposable test accounts and recovered a payment validated while the monitor was disconnected. Pagination, live-buffer overlap and interruption during pagination have not yet been tested end to end against a real server.

## Open work and review questions

- Add a runnable reconnecting client and integrate the explanation into the existing tutorial.
- Exercise pagination, same-ledger payments, live-buffer overlap, and restart recovery against standalone `rippled`.
- Review server trust, network identity, asset handling, storage failures, and operational limits before considering production use. A network ID alone does not uniquely identify every private network.
- The SQLite store atomically records an observation and its transaction hash; it does not make an external credit atomic or guarantee exactly-once processing by a separate system. Applications must define their own accounting and durable delivery boundaries.
- A self-payment can have the monitored account as both source and destination; it must not automatically be treated as an external deposit.

Feedback is welcome on whether this scope and approach fit the tutorial, and on how to simplify the example without losing the recovery guarantees described in the issue.
