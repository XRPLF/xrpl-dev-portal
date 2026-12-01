---
seo:
  description: Reset your side of a trust line to its default state so that it no longer costs a reserve and, if possible, is deleted.
labels:
  - Tokens
---
# Delete a Trust Line

This tutorial shows you how to get rid of a [trust line](../../../concepts/tokens/fungible-tokens/trust-line-tokens.md) that you no longer want. There is no single "delete trust line" transaction. Instead, you return your side of the trust line to its default state, and the XRP Ledger deletes the trust line automatically when both sides are in the default state and the balance is zero. For background, see [Reserves and Deletion](../../../concepts/tokens/fungible-tokens/trust-line-tokens.md#reserves-and-deletion).

## Goals

By the end of this tutorial, you will be able to:

- Check whether your side of a trust line is in its default state.
- Reset your side of a trust line to the default state.
- Get rid of the remaining balance so that the trust line can be deleted.
- Tell whether the trust line was deleted or only stopped counting toward your reserve.

## Prerequisites

To complete this tutorial, you should:

- Have a basic understanding of the XRP Ledger.
- Have an XRP Ledger client library set up in your development environment. This page provides examples for the following:
  - **JavaScript** with the [xrpl.js library][]. See [Get Started Using JavaScript][] for setup steps.

## Source Code

You can find the complete source code for this tutorial's examples in the {% repo-link path="_code-samples/delete-trust-line/" %}code samples section of this website's repository{% /repo-link %}.

## Steps

### 1. Install dependencies

{% tabs %}
{% tab label="JavaScript" %}
From the code sample folder, use `npm` to install dependencies:

```sh
npm i
```
{% /tab %}
{% /tabs %}

### 2. Set up client and accounts

To get started, import the client library and instantiate a client to connect to the XRP Ledger. The sample code runs on Testnet. It also loads a holder account that has a trust line to delete, an issuer, and a currency code. If you don't have setup data, the sample code creates these accounts and a trust line with a balance of 10 tokens on Testnet.

{% tabs %}
{% tab label="JavaScript" %}
{% code-snippet file="/_code-samples/delete-trust-line/js/deleteTrustLine.js" language="js" before="// Submit a transaction and stop if it fails" /%}
{% /tab %}
{% /tabs %}

### 3. Check the Default Ripple setting

The default state of the trust line's **No Ripple** flag depends on your account's **Default Ripple** setting. If Default Ripple is enabled, the default is for No Ripple to be _disabled_. Otherwise, the default is for No Ripple to be _enabled_. Look up your account with the [account_info method][] and check `account_flags.defaultRipple`. The sample code also reports your `OwnerCount`, which goes down by one when your side of the trust line returns to the default state.

{% tabs %}
{% tab label="JavaScript" %}
{% code-snippet file="/_code-samples/delete-trust-line/js/deleteTrustLine.js" language="js" from="// Submit a transaction and stop if it fails" before="// Look up the trust line" /%}
{% /tab %}
{% /tabs %}

### 4. Look up the trust line

Use the [account_lines method][] to look up the trust line. Use the `peer` field to look up only the lines to a specific counterparty, and check the `currency` of each result, because you can have several trust lines to the same account. If you have many objects, the response is paginated, so the line you want may not be on the first page. The sample code uses the `requestAll` method of xrpl.js, which follows the `marker` for you.

{% tabs %}
{% tab label="JavaScript" %}
{% code-snippet file="/_code-samples/delete-trust-line/js/deleteTrustLine.js" language="js" from="// Look up the trust line" before="// Cancel Offers to buy the token" /%}
{% /tab %}
{% /tabs %}

Your side of the trust line is in the default state if all of the following are true:

| Field in the `account_lines` response | Default state |
|:--------------------------------------|:--------------|
| `balance`                             | `"0"` or negative. A positive balance counts toward your reserve. A negative balance means you are the issuer, and you cannot reset it unless you have [clawback](../../../concepts/tokens/fungible-tokens/clawing-back-tokens.md) enabled and use it. |
| `limit`                               | `"0"` |
| `quality_in` and `quality_out`        | `0` |
| `freeze` and `deep_freeze`            | Omitted, which means not enabled. |
| `no_ripple`                           | Enabled if Default Ripple is disabled on your account. Omitted if Default Ripple is enabled. |

The response only includes `authorized`, `freeze`, and `deep_freeze` when they are enabled. The `authorized` flag cannot be disabled, so it doesn't count toward the default state. The same fields with a `_peer` suffix show the counterparty's settings. If any of the counterparty's settings are not the default, the trust line is not deleted, but you can still stop it from counting toward your reserve.

### 5. Cancel Offers to buy the token

If you have [Offers](../../../concepts/tokens/decentralized-exchange/offers.md) in the decentralized exchange to buy the token, cancel them first. Otherwise, someone could take an Offer and give you a positive balance again.

{% tabs %}
{% tab label="JavaScript" %}
{% code-snippet file="/_code-samples/delete-trust-line/js/deleteTrustLine.js" language="js" from="// Cancel Offers to buy the token" before="// Reset the trust line settings" /%}
{% /tab %}
{% /tabs %}

### 6. Reset your settings to the default

Send a [TrustSet transaction][] that sets your `limit` to `"0"` and sets the quality values to `0`. Use the [TrustSet flags](../../../references/protocol/transactions/types/trustset.md#trustset-flags) to put the other settings in the default state:

- If Default Ripple is disabled on your account, enable No Ripple with `tfSetNoRipple`. If Default Ripple is enabled, disable No Ripple with `tfClearNoRipple`. Without this, the trust line keeps counting toward your reserve even when the limit and balance are zero.
- Clear any freeze you set with `tfClearFreeze` and `tfClearDeepFreeze`. Clearing a freeze you never set has no effect. You cannot clear a freeze that the other side set.

Setting the limit to `0` before you get rid of the balance prevents new payments from raising your balance again.

{% tabs %}
{% tab label="JavaScript" %}
{% code-snippet file="/_code-samples/delete-trust-line/js/deleteTrustLine.js" language="js" from="// Reset the trust line settings" before="// Send the remaining balance to the issuer" /%}
{% /tab %}
{% /tabs %}

### 7. Get rid of the remaining balance

If the balance is already `"0"`, skip this step. Otherwise, you need to reduce your balance to zero. You can do this in either of the following ways:

- **Sell the token** in the decentralized exchange, for example with an [OfferCreate transaction][] that has the `tfSell` and `tfFillOrKill` flags. This may get a poor exchange rate if there isn't much liquidity, and rounding can leave a small balance behind.
- **Burn the token** by sending it back to the issuer with a [Payment transaction][]. Use the issuer's address as the `Destination` and the exact remaining balance as the `Amount`, and omit `SendMax` and `Paths`. If the issuer requires destination tags, include a `DestinationTag`. The payment fails if the issuer has enabled Deposit Authorization and has not preauthorized you.

The sample code burns the balance. The payment still works if the issuer has frozen your trust line, because you can always send a token directly to its issuer.

{% admonition type="warning" name="Warning" %}Burning tokens destroys them. If the token has any value, sell it instead, or ask the issuer how to redeem it.{% /admonition %}

{% tabs %}
{% tab label="JavaScript" %}
{% code-snippet file="/_code-samples/delete-trust-line/js/deleteTrustLine.js" language="js" from="// Send the remaining balance to the issuer" before="// Confirm the result" /%}
{% /tab %}
{% /tabs %}

### 8. Confirm the result

Look up the trust line and your account again. If the trust line is gone from the `account_lines` response, it was deleted. If it is still there but your `OwnerCount` went down, your side is in the default state but the counterparty's side is not, so the trust line remains without costing you a reserve. You can also check the metadata of the transaction that reduced your balance or reset your settings, to see if a `RippleState` entry was deleted and if your `AccountRoot` entry's `OwnerCount` decreased.

{% tabs %}
{% tab label="JavaScript" %}
{% code-snippet file="/_code-samples/delete-trust-line/js/deleteTrustLine.js" language="js" from="// Confirm the result" /%}
{% /tab %}
{% /tabs %}

## Trust lines that can't be deleted

You cannot delete a trust line whose other side is not in the default state, for example because the counterparty has a nonzero limit or a nonzero balance owed to them. You can still reset your own side as described above so that it doesn't count toward your reserve and can't be used to send you more tokens. A trust line that remains in the ledger still counts as an object that blocks [deleting your account](../../best-practices/key-management/delete-an-account.md).

## See Also

- **Concepts:**
  - [Trust Line Tokens](../../../concepts/tokens/fungible-tokens/trust-line-tokens.md)
  - [Rippling](../../../concepts/tokens/fungible-tokens/rippling.md)
  - [Freezing Trust Lines](../../../concepts/tokens/fungible-tokens/freezes.md)
- **Tutorials:**
  - [Delete an Account](../../best-practices/key-management/delete-an-account.md)
- **References:**
  - [account_lines method][]
  - [account_info method][]
  - [TrustSet transaction][]
  - [Payment transaction][]
  - [OfferCreate transaction][]
  - [RippleState entry][]

{% raw-partial file="/docs/_snippets/common-links.md" /%}
