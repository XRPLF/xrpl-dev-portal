---
html: transaction-cost.html
parent: transactions.html
seo:
    description: The transaction cost is a small amount of XRP destroyed to send a transaction, which protects the ledger from spam. Learn how the transaction cost applies.
labels:
  - Fees
  - Transaction Sending
---
# Transaction Cost

To protect the XRP Ledger from being disrupted by spam and denial-of-service attacks, each transaction must destroy a small amount of [XRP](../../introduction/what-is-xrp.md). This _transaction cost_ is designed to increase along with the load on the network, making it very expensive to deliberately or inadvertently overload the network.

Every transaction must [specify how much XRP to destroy](#specifying-the-transaction-cost) to pay the transaction cost.

## Current Transaction Cost

The current minimum transaction cost required by the network for a standard transaction is {% $env.PUBLIC_BASE_FEE %}. It sometimes increases due to higher than usual load.

You can also [query `xrpld` for the current transaction cost](#querying-the-transaction-cost).

### Special Transaction Costs

Some transactions have different transaction costs:

| Transaction           | Cost Before Load Scaling |
|-----------------------|--------------------------|
| [Reference Transaction](#reference-transaction-cost) (Most transactions) | {% $env.PUBLIC_BASE_FEE %} |
| [Key Reset Transaction](#key-reset-transaction) | 0 |
| [Multi-signed Transaction](../accounts/multi-signing.md) | {% $env.PUBLIC_BASE_FEE %} × (1 + Number of Signatures Provided) |
| [EscrowFinish Transaction with Fulfillment](../../references/protocol/transactions/types/escrowfinish.md) | {% $env.PUBLIC_BASE_FEE %} × (33 + (Fulfillment size in bytes ÷ 16)) |
| [AccountDelete Transaction](../accounts/deleting-accounts.md) | 200,000 drops |
| [AMMCreate Transaction](../tokens/decentralized-exchange/automated-market-makers.md) | 200,000 drops |
| [Batch Transaction](../transactions/batch-transactions.md) | {% $env.PUBLIC_BASE_FEE %} x (2 + Number of Signatures Provided) + (Sum of Inner Transactions Fees) |
| [LoanSet Transaction](../../references/protocol/transactions/types/loanset.md) {% amendment-disclaimer name="LendingProtocol" /%} | {% $env.PUBLIC_BASE_FEE %} × (1 + Number of Counterparty Signatures) |
| [LoanPay Transaction](../../references/protocol/transactions/types/loanpay.md) {% amendment-disclaimer name="LendingProtocol" /%} | {% $env.PUBLIC_BASE_FEE %} × (Number of Regular Payments Covered by `Amount` ÷ 5, rounded up; minimum 1, maximum 20) |
| [Confidential MPT Transaction](../tokens/fungible-tokens/confidential-transfers.md) (single-signed) {% amendment-disclaimer name="ConfidentialTransfer" /%} | 100 drops |
| [Confidential MPT Transaction](../tokens/fungible-tokens/confidential-transfers.md) (multi-signed) {% amendment-disclaimer name="ConfidentialTransfer" /%} | 10 drops × (10 + Number of Signatures Provided) |

<!-- RESERVES_REMINDER: update cost in drops if reserves change -->

## Beneficiaries of the Transaction Cost

The transaction cost is not paid to any party: the XRP is irrevocably destroyed.

## Load Cost and Open Ledger Cost

There are two thresholds for the transaction cost:

* If the transaction cost does not meet an `xrpld` server's [load-based transaction cost threshold](#local-load-cost), the server ignores the transaction completely.
* If the transaction cost does not meet an `xrpld` server's [open ledger cost threshold](#open-ledger-cost), the server queues the transaction for a later ledger.

This divides transactions into roughly three categories:

* Transactions that specify a transaction cost so low that they get rejected by the load-based transaction cost.
* Transactions that specify a transaction cost high enough to be included in the current open ledger.
* Transactions in between, which get [queued for a later ledger version](#queued-transactions).

## Local Load Cost

Each `xrpld` server maintains a cost threshold based on its current load. If you submit a transaction with a `Fee` value that is lower than current load-based transaction cost of the `xrpld` server, that server neither applies nor relays the transaction. (**Note:** If you submit a transaction through an [admin connection](../../tutorials/get-started/get-started-http-websocket-apis.md), the server applies and relays the transaction as long as the transaction meets the un-scaled minimum transaction cost.) A transaction is very unlikely to survive [the consensus process](../consensus-protocol/index.md) unless its `Fee` value meets the requirements of a majority of servers.

By default, a server raises its local load cost when its job queue is overloaded. Server operators can turn this off with the `[local_load_fee_updates]` setting to keep the local load cost at the minimum. {% badge href="https://xrpl.org/blog/2026/xrpld-3.5.0" %}New in: xrpld 3.5.0{% /badge %}

## Open Ledger Cost

The `xrpld` server has a second mechanism for enforcing the transaction cost, called the _open ledger cost_. A transaction can only be included in the open ledger if it meets the open ledger cost requirement in XRP. Transactions that do not meet the open ledger cost may be [queued for a following ledger](#queued-transactions) instead.

For each new ledger version, the server picks a soft limit on the number of transactions to be included in the open ledger, based on the number of transactions in the previous ledger. The open ledger cost is equal to the minimum un-scaled transaction cost until the number of transactions in the open ledger is equal to the soft limit. After that, the open ledger cost increases exponentially for each transaction included in the open ledger. For the next ledger, the server increases the soft limit if the current ledger contained more transactions than the soft limit, and decreases the soft limit if the consensus process takes more than 5 seconds.

The open ledger cost requirement is [proportional to the normal cost of the transaction](#fee-levels), not the absolute transaction cost. Transaction types that have a higher-than-normal requirement, such as [multi-signed transactions](../accounts/multi-signing.md) must pay more to meet the open ledger cost than transactions which have minimum transaction cost requirements.

See also: {% source-link name="Fee Escalation explanation in xrpld repository" path="src/xrpld/app/misc/FeeEscalation.md" /%}.

### Queued Transactions

When `xrpld` receives a transaction that meets the server's local load cost but not the [open ledger cost](#open-ledger-cost), the server estimates whether the transaction is "likely to be included" in a later ledger. If so, the server adds the transaction to the transaction queue and relays the transaction to other members of the network. Otherwise, the server discards the transaction. The server tries to minimize the amount of network load caused by transactions that would not pay a transaction cost, since [the transaction cost only applies when a transaction is included in a validated ledger](#transaction-costs-and-failed-transactions).

For more information on queued transactions, see [Transaction Queue](transaction-queue.md).

## Reference Transaction Cost

The "Reference Transaction" is the cheapest (non-free) transaction, in terms of the necessary [transaction cost](transaction-cost.md) before load scaling. Most transactions have the same cost as the reference transaction. Some transactions, such as [multi-signed transactions](../accounts/multi-signing.md), require a multiple of this cost instead. When the open ledger cost escalates, the requirement is proportional to the basic cost of the transaction. 

### Fee Levels

_Fee levels_ represent the proportional difference between the minimum cost and the actual cost of a transaction. The [Open Ledger Cost](#open-ledger-cost) is measured in fee levels instead of absolute cost. See the following table for a comparison:

| Transaction | Minimum cost in drops | Minimum cost in Fee levels | Double cost in drops | Double cost in fee levels |
|-------------|-----------------------|----------------------------|----------------------|---------------------------|
| Reference transaction (most transactions) | 10 | 256 | 20 | 512 |
| [Multi-signed transaction](../accounts/multi-signing.md) with 4 signatures | 50 | 256 | 100 | 512 |
| [Key reset transaction](transaction-cost.md#key-reset-transaction) | 0 | (Effectively infinite) | N/A | (Effectively infinite) |
| [EscrowFinish transaction](../../references/protocol/transactions/types/escrowfinish.md) with 32-byte preimage. | 350 | 256 | 700 | 512 |

{% admonition type="info" name="Note" %}The standard ledger base fee is typically {% $env.PUBLIC_BASE_FEE %}, occasionally increased due to high volume. Should the validators vote to increase or lower the base fee, costs based on the standard fee (for example, the EscrowFinish transaction with Fulfillment) are adjusted accordingly.{% /admonition %}

## Querying the Transaction Cost

The `xrpld` APIs have two ways to query the local load-based transaction cost: the `server_info` command (intended for humans) and the `server_state` command (intended for machines).

You can use the [fee method][] to check the open ledger cost.

### server_info

The [server_info method][] reports the unscaled minimum XRP cost, as of the previous ledger, as `validated_ledger.base_fee_xrp`, in the form of decimal XRP. The actual cost necessary to relay a transaction is scaled by multiplying that `base_fee_xrp` value by the `load_factor` parameter in the same response, which represents the server's current load level. In other words:

**Current Transaction Cost in XRP = `base_fee_xrp` × `load_factor`**

### server_state

The [server_state method][] returns a direct representation of `xrpld`'s internal load calculations. In this case, the effective load rate is the ratio of the current `load_factor` to the `load_base`. The `validated_ledger.base_fee` parameter reports the minimum transaction cost in [drops of XRP](../../references/protocol/data-types/basic-data-types.md#specifying-currency-amounts). This design enables `xrpld` to calculate the transaction cost using only integer math, while still allowing a reasonable amount of fine-tuning for server load. The actual calculation of the transaction cost is as follows:

**Current Transaction Cost in Drops = (`base_fee` × `load_factor`) ÷ `load_base`**

## Specifying the Transaction Cost

Every signed transaction must include the transaction cost in the [`Fee` field](../../references/protocol/transactions/common-fields.md). Like all fields of a signed transaction, this field cannot be changed without invalidating the signature.

As a rule, the XRP Ledger executes transactions _exactly_ as they are signed. (To do anything else would be difficult to coordinate across a decentralized consensus network, at the least.) As a consequence of this, every transaction destroys the exact amount of XRP specified by the `Fee` field, even if the specified amount is much more than the current minimum transaction cost for any part of the network. The transaction cost can even destroy XRP that would otherwise be set aside for an account's [reserve requirement](../accounts/reserves.md).

Before signing a transaction, we recommend [looking up the current load-based transaction cost](#querying-the-transaction-cost). If the transaction cost is high due to load scaling, you may want to wait for it to decrease. If you do not plan on submitting the transaction immediately, we recommend specifying a slightly higher transaction cost to account for future load-based fluctuations in the transaction cost.

### Automatically Specifying the Transaction Cost

The `Fee` field is one of the things that can be [auto-filled](../../references/protocol/transactions/common-fields.md#auto-fillable-fields) when creating a transaction. In this case, the auto-filling software provides a suitable `Fee` value based on the current load in the peer-to-peer network. However, there are several drawbacks and limitations to automatically filling in the transaction cost in this manner:

- If the network's transaction cost goes up between auto-filling and submitting the transaction, the transaction may not be confirmed.
    - To prevent a transaction from getting stuck in a state of being neither definitively confirmed or rejected, be sure to provide a `LastLedgerSequence` parameter so it eventually expires. Alternatively, you can try to [cancel a stuck transaction](finality-of-results/canceling-a-transaction.md) by reusing the same `Sequence` number. See [reliable transaction submission](reliable-transaction-submission.md) for best practices.
- You have to be careful that the automatically provided value isn't too high. You don't want to burn a large fee to send a small transaction.
    - If you are using `xrpld`, you can also use the `fee_mult_max` and `fee_div_max` parameters of the [sign method][] to set a limit to the load scaling you are willing to sign.
    - Some client libraries (like [xrpl.js](https://js.xrpl.org/) and [xrpl-py](https://xrpl-py.readthedocs.io/)) have configurable maximum `Fee` values, and raise an error instead of signing a transaction whose `Fee` value is higher than the maximum.
- You cannot auto-fill from an offline machine nor when [multi-signing](../accounts/multi-signing.md).

## Transaction Costs and Failed Transactions

Since the purpose of the transaction cost is to protect the XRP Ledger peer-to-peer network from excessive load, it should apply to any transaction that gets distributed to the network, regardless of whether or not that transaction succeeds. However, to affect the shared global ledger, a transaction must be included in a validated ledger. Thus, `xrpld` servers try to include failed transactions in ledgers, with [`tec` status codes](../../references/protocol/transactions/transaction-results/index.md) ("tec" stands for "Transaction Engine - Claimed fee only").

The transaction cost is only debited from the sender's XRP balance when the transaction actually becomes included in a validated ledger. This is true whether the transaction is considered successful or fails with a `tec` code.

If a transaction's failure is [final](finality-of-results/index.md), the `xrpld` server does not relay it to the network. The transaction does not get included in a validated ledger, so it cannot have any effect on anyone's XRP balance.

### Insufficient XRP

When an `xrpld` server initially evaluates a transaction, it rejects the transaction with the error code `terINSUF_FEE_B` if the sending account does not have a high enough XRP balance to pay the XRP transaction cost. Since this is a `ter` (Retry) code, the `xrpld` server retries the transaction without relaying it to the network, until the transaction's outcome is [final](finality-of-results/index.md).

When a transaction has already been distributed to the network, but the account does not have enough XRP to pay the transaction cost, the result code `tecINSUFF_FEE` occurs instead. In this case, the account pays all the XRP it can, ending with 0 XRP. This can occur because `xrpld` decides whether to relay the transaction to the network based on its in-progress ledger, but transactions may be dropped or reordered when building the consensus ledger.

## Key Reset Transaction

As a special case, an account can send a [SetRegularKey](../../references/protocol/transactions/types/setregularkey.md) transaction with a transaction cost of `0`, as long as the account's [`lsfPasswordSpent` flag](../../references/protocol/ledger-data/ledger-entry-types/accountroot.md) is disabled. This transaction must be signed by the account's _master key pair_. Sending this transaction enables the `lsfPasswordSpent` flag.

This feature is designed to allow you to recover an account if the regular key is compromised, without worrying about whether the compromised account has any XRP available. This way, you can regain control of the account before you send more XRP to it.

The [`lsfPasswordSpent` flag](../../references/protocol/ledger-data/ledger-entry-types/accountroot.md) starts out disabled. It gets enabled when you send a SetRegularKey transaction signed by the master key pair. It gets disabled again when the account receives a [Payment](../../references/protocol/transactions/types/payment.md) of XRP.

`xrpld` prioritizes key reset transactions above other transactions even though the nominal transaction cost of a key reset transaction is zero.

## Changing the Transaction Cost

The XRP Ledger has a mechanism for changing the minimum transaction cost to account for long-term changes in the value of XRP. Any changes have to be approved by the consensus process. See [Fee Voting](../consensus-protocol/fee-voting.md) for more information.

## Disable Fee Escalation on a Test Network

The transaction cost starts to escalate once the open ledger holds more transactions than the server's soft limit. The soft limit is at least 32 transactions for a server in a network and at least 1,000 for a server in [stand-alone mode](../networks-and-servers/xrpld-server-modes.md#stand-alone-mode). It rises as ledgers get larger. On a test network, you can turn escalation off by raising that minimum high enough that the open ledger never reaches the soft limit.

To turn off escalation, add a `[transaction_queue]` stanza to the config file of **every** server in your test network, set `minimum_txn_in_ledger` to its maximum value, and restart each server.

{% admonition type="warning" name="Caution" %}Only add this setting on a test network that you control, not on a server connected to the production XRP Ledger.{% /admonition %}

```
[transaction_queue]
minimum_txn_in_ledger = 4294967295
```

In stand-alone mode, use `minimum_txn_in_ledger_standalone` instead:

```
[transaction_queue]
minimum_txn_in_ledger_standalone = 4294967295
```

To verify that the change took effect, call the [fee method][]. The `expected_ledger_size` is `4294967295`, and the `open_ledger_fee` stays at the minimum transaction cost no matter how many transactions are in the open ledger.

Every server in your test network needs this stanza because each one applies its own escalation settings to every transaction it receives, including transactions that its peers relay. If you submit a burst to a server with escalation turned off, but one of your validators still has it turned on, that validator holds back the transactions beyond its soft limit for later ledgers. The burst then takes several ledgers to confirm, even though the server you submitted to accepted all of it.

No other `[transaction_queue]` setting turns escalation off. Setting `minimum_queue_size` and `ledgers_in_queue` to zero stops the server from queueing transactions, but fees still escalate, and the server rejects the transactions over the soft limit instead of queueing them.

## See Also

- **Concepts:**
    - [Reserves](../accounts/reserves.md)
    - [Fee Voting](../consensus-protocol/fee-voting.md)
    - [Transaction Queue](transaction-queue.md)
- **Tutorials:**
    - [Reliable Transaction Submission](reliable-transaction-submission.md)
- **References:**
    - [fee method][]
    - [server_info method][]
    - [FeeSettings object](../../references/protocol/ledger-data/ledger-entry-types/feesettings.md)
    - [SetFee pseudo-transaction][]

{% raw-partial file="/docs/_snippets/common-links.md" /%}
