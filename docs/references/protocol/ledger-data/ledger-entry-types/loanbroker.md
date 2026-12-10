---
seo:
    description: A LoanBroker ledger entry represents the configuration and state of a lending protocol instance.
labels:
  - Decentralized Finance
  - Lending Protocol
status: not_enabled
---
# LoanBroker
[[Source]](https://github.com/XRPLF/rippled/blob/a5d238e7d4fa6ef2b539b759d58744d0a1c33c0c/include/xrpl/protocol/detail/ledger_entries.macro#L504-L522 "Source")

A `LoanBroker` ledger entry defines the configuration and state of a lending protocol instance. It tracks details such as fees and first-loss capital cover. You can create a `LoanBroker` object with the [LoanBrokerSet transaction][].

The `LoanBroker` entry is tracked in an [Owner Directory](./directorynode.md) owned by the account that submitted the `LoanBrokerSet` transaction. To facilitate lookup, it is also tracked in the `OwnerDirectory` of the associated vault's _pseudo-account_.

{% admonition type="info" name="Note" %}
The lending protocol uses the pseudo-account of the associated `Vault` entry to hold the first-loss capital.
{% /admonition %}

{% amendment-disclaimer name="LendingProtocol" /%}
{% amendment-disclaimer name="LendingProtocolV1_1" mode="updated" /%}

## Example {% $frontmatter.seo.title %} JSON

```json
{
  "LedgerEntryType": "LoanBroker",
  "LedgerIndex": "E123F4567890ABCDE123F4567890ABCDEF1234567890ABCDEF1234567890ABCD",
  "Flags": "0",
  "PreviousTxnID": "9A8765B4321CDE987654321CDE987654321CDE987654321CDE987654321CDE98",
  "PreviousTxnLgrSeq": 12345678,
  "Sequence": 1,
  "LoanSequence": 2,
  "OwnerNode": 2,
  "VaultNode": 1,
  "VaultID": "ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890",
  "Account": "rBROKER9AbCdEfGhIjKlMnOpQrStUvWxYz",
  "Owner": "rEXAMPLE9AbCdEfGhIjKlMnOpQrStUvWxYz",
  "Data": "5468697320697320617262697472617279206D657461646174612061626F757420746865206C6F616E62726F6B65722E",
  "ManagementFeeRate": 100,
  "OwnerCount": 3,
  "DebtTotal": 50000,
  "DebtMaximum": 100000,
  "CoverAvailable": 10000,
  "CoverRateMinimum": 10000,
  "CoverRateLiquidation": 5000
}
```


## {% $frontmatter.seo.title %} Fields

In addition to the [common ledger entry fields][], {% code-page-name /%} entries have the following fields:

| Name                  | JSON Type | Internal Type | Required? | Description |
| :-------------------- | :-------- | :------------ | :-------- | :-----------|
| `Account`             | String    | AccountID     | Yes       | The address of the `LoanBroker` pseudo-account. |
| `CoverAvailable`      | String    | Number        | Yes       | The total amount of first-loss capital deposited into the lending protocol. |
| `CoverRateMinimum`    | Number    | UInt32        | Yes       | The 1/10th basis point of the `DebtTotal` that the first-loss capital must cover. Valid values are 0 to 100000 (inclusive), representing 0% to 100%. |
| `CoverRateLiquidation`| Number    | UInt32        | Yes       | The 1/10th basis point of minimum required first-loss capital that is moved to an asset vault to cover a loan default. Valid values are 0 to 100000 (inclusive), representing 0% to 100%. |
| `Data`                | String    | Blob          | No        | Arbitrary metadata about the vault. Limited to 256 bytes. |
| `DebtMaximum`         | String    | Number        | No        | The maximum amount the protocol can owe the vault. The default value of `0` means there is no limit to the debt. |
| `DebtTotal`           | String    | Number        | Yes       | The principal asset amount the protocol owes the vault. {% amendment-disclaimer name="LendingProtocolV1_1" mode="updated" /%} |
| `LoanSequence`        | Number    | UInt32        | Yes       | A sequential identifier for `Loan` ledger entries, incremented each time a new loan is created by this `LoanBroker`. |
| `ManagementFeeRate`   | Number    | UInt16        | No        | The fee charged by the lending protocol on any loan interest, in units of 1/10th basis points. Valid values are 0 to 10000 (inclusive), representing 0% to 10%. |
| `Owner`               | String    | AccountID     | Yes       | The account address of the vault owner. |
| `OwnerCount`          | Number    | UInt32        | Yes       | The number of active loans issued by the `LoanBroker`. |
| `OwnerNode`           | Number    | UInt64        | Yes       | Identifies the page where this item is referenced in the owner's directory. |
| `PreviousTxnID`       | String    | Hash256       | Yes       | Identifies the transaction ID that most recently modified this object. |
| `PreviousTxnLgrSeq`   | Number    | UInt32        | Yes       | The sequence of the ledger that contains the transaction that most recently modified this object. |
| `Sequence`            | Number    | UInt32        | Yes       | The transaction sequence number that created the LoanBroker. |
| `VaultNode`           | Number    | UInt64        | Yes       | Identifies the page where this item is referenced in the `Vault` pseudo-account owner's directory. |
| `VaultID`             | String    | Hash256       | Yes       | The ID of the vault that provides the loaned assets. |


## {% $frontmatter.seo.title %} Flags

There are no flags defined for {% code-page-name /%} ledger entries.


## {% $frontmatter.seo.title %} Reserve

A {% code-page-name /%} entry counts as two items towards the [owner reserve](../../../../concepts/accounts/reserves.md#base-reserve-and-owner-reserve) of the account that created it: one for the {% code-page-name /%} entry itself and one for its associated pseudo-account. Deleting the {% code-page-name /%} entry using a [LoanBrokerDelete transaction][] frees up the reserve for both items.


## {% $frontmatter.seo.title %} ID Format

The ID of a `LoanBroker` entry is the [SHA-512Half][] of the following values, concatenated in order:

- The `LoanBroker` space key `0x006C`.
- The [AccountID][] of the account submitting the `LoanBrokerSet` transaction.
- The transaction `Sequence` number. If the transaction used a [ticket](/docs/concepts/accounts/tickets.md), the `TicketSequence` value is used instead.

{% raw-partial file="/docs/_snippets/common-links.md" /%}
