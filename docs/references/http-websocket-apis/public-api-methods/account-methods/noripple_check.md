---
seo:
    description: Get recommended changes to an account's Default Ripple and No Ripple settings.
labels:
    - Tokens
---
# noripple_check
{% source-link path="src/xrpld/rpc/handlers/account/NoRippleCheck.cpp" /%}

The `noripple_check` command provides a quick way to check the status of [the Default Ripple field for an account and the No Ripple flag of its trust lines](../../../../concepts/tokens/fungible-tokens/rippling.md), compared with the recommended settings.


## Request Format
An example of the request format:

{% raw-partial file="/docs/_snippets/no-cli-syntax.md" /%}

{% tabs %}

{% tab label="WebSocket" %}
```json
{
    "id": 0,
    "command": "noripple_check",
    "account": "r9cZA1mLK5R5Am25ArfXFmqgNwjZgnfk59",
    "role": "gateway",
    "ledger_index": "current",
    "limit": 2,
    "transactions": true
}
```
{% /tab %}

{% tab label="JSON-RPC" %}
```json
{
    "method": "noripple_check",
    "params": [
        {
            "account": "r9cZA1mLK5R5Am25ArfXFmqgNwjZgnfk59",
            "ledger_index": "current",
            "limit": 2,
            "role": "gateway",
            "transactions": true
        }
    ]
}
```
{% /tab %}

{% /tabs %}

{% try-it method="noripple_check" /%}


The request includes the following parameters:

| `Field`        | Type                       | Description                    |
|:---------------|:---------------------------|:-------------------------------|
| `account`      | String                     | A unique identifier for the account, most commonly the account's address. |
| `role`         | String                     | Whether the address refers to a `gateway` or `user`. Recommendations depend on the role of the account. Issuers must have Default Ripple enabled and must disable No Ripple on all trust lines. Users should have Default Ripple disabled, and should enable No Ripple on all trust lines. |
| `transactions` | Boolean                    | _(Optional)_ If `true`, include an array of suggested [transactions](../../../protocol/transactions/index.md), as JSON objects, that you can sign and submit to fix the problems. The default is `false`. |
| `limit`        | Unsigned Integer           | _(Optional)_ The maximum number of trust line problems to include in one response. Defaults to 300. If the response doesn't include all of the problems, it includes a `marker` so you can paginate through the rest. {% badge href="https://xrpl.org/blog/2026/xrpld-3.5.0" %}Updated in: xrpld 3.5.0{% /badge %} |
| `marker`       | [Marker][]                 | _(Optional)_ Value from a previous paginated response, used to resume retrieving data where that response left off. {% badge href="https://xrpl.org/blog/2026/xrpld-3.5.0" %}New in: xrpld 3.5.0{% /badge %} |
| `ledger_hash`  | String                     | _(Optional)_ The unique hash of the ledger version to use. (See [Specifying Ledgers][]) |
| `ledger_index` | String or Unsigned Integer | _(Optional)_ The [ledger index][] of the ledger to use, or a shortcut string to choose a ledger automatically. (See [Specifying Ledgers][]) |

## Response Format

An example of a successful response:

{% tabs %}

{% tab label="WebSocket" %}
```json
{
  "id": 0,
  "status": "success",
  "type": "response",
  "result": {
    "ledger_current_index": 14342939,
    "problems": [
      "You should immediately set your default ripple flag",
      "You should clear the no ripple flag on your XAU line to r3vi7mWxru9rJCxETCyA1CHvzL96eZWx5z",
      "You should clear the no ripple flag on your USD line to rMwjYedjc7qqtKYVLiAccJSmCwih4LnE2q"
    ],
    "transactions": [
      {
        "Account": "r9cZA1mLK5R5Am25ArfXFmqgNwjZgnfk59",
        "Fee": 10000,
        "Sequence": 1406,
        "SetFlag": 8,
        "TransactionType": "AccountSet"
      },
      {
        "Account": "r9cZA1mLK5R5Am25ArfXFmqgNwjZgnfk59",
        "Fee": 10000,
        "Flags": 262144,
        "LimitAmount": {
          "currency": "XAU",
          "issuer": "r3vi7mWxru9rJCxETCyA1CHvzL96eZWx5z",
          "value": "0"
        },
        "Sequence": 1407,
        "TransactionType": "TrustSet"
      },
      {
        "Account": "r9cZA1mLK5R5Am25ArfXFmqgNwjZgnfk59",
        "Fee": 10000,
        "Flags": 262144,
        "LimitAmount": {
          "currency": "USD",
          "issuer": "rMwjYedjc7qqtKYVLiAccJSmCwih4LnE2q",
          "value": "5"
        },
        "Sequence": 1408,
        "TransactionType": "TrustSet"
      }
    ],
    "validated": false
  }
}
```
{% /tab %}

{% tab label="JSON-RPC" %}
```json
200 OK

{
    "result": {
        "ledger_current_index": 14380381,
        "problems": [
            "You should immediately set your default ripple flag",
            "You should clear the no ripple flag on your XAU line to r3vi7mWxru9rJCxETCyA1CHvzL96eZWx5z",
            "You should clear the no ripple flag on your USD line to rMwjYedjc7qqtKYVLiAccJSmCwih4LnE2q"
        ],
        "status": "success",
        "transactions": [
            {
                "Account": "r9cZA1mLK5R5Am25ArfXFmqgNwjZgnfk59",
                "Fee": 10000,
                "Sequence": 1406,
                "SetFlag": 8,
                "TransactionType": "AccountSet"
            },
            {
                "Account": "r9cZA1mLK5R5Am25ArfXFmqgNwjZgnfk59",
                "Fee": 10000,
                "Flags": 262144,
                "LimitAmount": {
                    "currency": "XAU",
                    "issuer": "r3vi7mWxru9rJCxETCyA1CHvzL96eZWx5z",
                    "value": "0"
                },
                "Sequence": 1407,
                "TransactionType": "TrustSet"
            },
            {
                "Account": "r9cZA1mLK5R5Am25ArfXFmqgNwjZgnfk59",
                "Fee": 10000,
                "Flags": 262144,
                "LimitAmount": {
                    "currency": "USD",
                    "issuer": "rMwjYedjc7qqtKYVLiAccJSmCwih4LnE2q",
                    "value": "5"
                },
                "Sequence": 1408,
                "TransactionType": "TrustSet"
            }
        ],
        "validated": false
    }
}
```
{% /tab %}

{% /tabs %}

The response follows the [standard format][], with a successful result containing the following fields:

| `Field`                | Type       | Description                                |
|:-----------------------|:-----------|:-------------------------------------------|
| `ledger_current_index` | Number     | The [ledger index][] of the ledger used to calculate these results. |
| `limit`                | Number     | (May be omitted) The `limit` that was applied to this response. Included only if the response also has a `marker`. {% badge href="https://xrpl.org/blog/2026/xrpld-3.5.0" %}New in: xrpld 3.5.0{% /badge %} |
| `marker`               | [Marker][] | (May be omitted) A server-defined value that marks where the next page of results starts. Pass it as the `marker` in your next request to retrieve that page. Omitted when there are no more pages. {% badge href="https://xrpl.org/blog/2026/xrpld-3.5.0" %}New in: xrpld 3.5.0{% /badge %} |
| `problems`             | Array      | Array of strings with human-readable descriptions of the problems. This includes up to one entry if the account's Default Ripple setting is not as recommended, plus up to `limit` entries for trust lines whose No Ripple setting is not as recommended. On later pages, this includes only the trust line entries. |
| `transactions`         | Array      | (May be omitted) If the request specified `transactions` as `true`, this is an array of JSON objects, each of which is the JSON form of a [transaction](../../../protocol/transactions/index.md) that should fix one of the described problems. Transactions are in the same order as the problems they fix. This array can be shorter than `problems`, because the server doesn't suggest a transaction when a `user` account has Default Ripple enabled. |

### Paginating Results

A single request can examine up to 10,000 entries in the account's owner directory. This counts every entry the account owns, not just trust lines that appear in `problems`. If the response stops early because it found `limit` problems or examined 10,000 entries, it includes a `marker`. To get the next page, pass the `marker` back unchanged in your next request and repeat until a response has no `marker`. A response without a `marker` means no problems remain. {% badge href="https://xrpl.org/blog/2026/xrpld-3.5.0" %}New in: xrpld 3.5.0{% /badge %}

To keep the pages consistent, specify the same validated ledger in every request using its `ledger_index` or `ledger_hash`. If you don't specify a ledger, or you use a shortcut such as `validated` or `current` (see [Specifying Ledgers][]), each request can use a newer ledger. A page might then skip entries that were added since the previous one. A `marker` whose entry has since been deleted returns an `invalidParams` error.

Only the first page includes a `problems` entry about the account's Default Ripple setting. Later pages list only trust lines whose No Ripple setting isn't as recommended.

If you set `transactions` to `true`, each page numbers its suggested transactions starting from the account's current `Sequence`. That means transactions suggested on different pages can have the same `Sequence`, so set the `Sequence` values yourself before you sign them.

## Possible Errors

* Any of the [universal error types][].
* `invalidParams` - One or more fields are specified incorrectly, or one or more required fields are missing. A `marker` that isn't a valid string, or whose entry has been deleted from the ledger, also returns this error. {% badge href="https://xrpl.org/blog/2026/xrpld-3.5.0" %}Updated in: xrpld 3.5.0{% /badge %} In [API v1][], you won't receive this error if you specify a non-boolean value for the `transactions` field.
* `actNotFound` - The [Address][] specified in the `account` field of the request does not correspond to an account in the ledger.
* `lgrNotFound` - The ledger specified by the `ledger_hash` or `ledger_index` does not exist, or it does exist but the server does not have it.

{% raw-partial file="/docs/_snippets/common-links.md" /%}
