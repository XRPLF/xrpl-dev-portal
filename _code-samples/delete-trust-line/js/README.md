# Delete a Trust Line Examples (JavaScript)

Example code for resetting your side of a trust line to its default state and sending any remaining balance to the issuer, so that the trust line no longer costs an owner reserve and is deleted if possible. It uses Testnet accounts and tokens.

## Setup

```sh
npm i
```

## Delete a Trust Line

```sh
node deleteTrustLine.js
```

Loads a token holder, checks the Default Ripple setting, looks up the trust line, cancels Offers to buy the token, resets the holder's settings to the default, sends the remaining balance to the issuer, and reports whether the trust line was deleted. If no setup data exists, the setup script runs first and creates a holder with a trust line, a balance, and an Offer.

You should see output like the following:

```sh
=== Tutorial data is missing. Running setup script... ===

Setting up tutorial: Complete!

Holder address: rf26jLhdMQwGmxnEqbUiRAFpKwBa72BwK1
Token: FOO issued by rKPaq5u5U4pWSWEWpGQtE3iP4WWh9rVbUB

=== Checking the Default Ripple setting ===

Default Ripple enabled: false
Owner count: 2

=== Looking up the trust line ===

{
  "account": "rKPaq5u5U4pWSWEWpGQtE3iP4WWh9rVbUB",
  "balance": "10",
  "currency": "FOO",
  "limit": "1000",
  "limit_peer": "0",
  "quality_in": 0,
  "quality_out": 0
}

=== Canceling Offers to buy the token ===

Offers to cancel: 1
{
  "TransactionType": "OfferCancel",
  "Account": "rf26jLhdMQwGmxnEqbUiRAFpKwBa72BwK1",
  "OfferSequence": 130402
}
Result: tesSUCCESS

=== Resetting trust line settings ===

{
  "TransactionType": "TrustSet",
  "Account": "rf26jLhdMQwGmxnEqbUiRAFpKwBa72BwK1",
  "LimitAmount": {
    "currency": "FOO",
    "issuer": "rKPaq5u5U4pWSWEWpGQtE3iP4WWh9rVbUB",
    "value": "0"
  },
  "QualityIn": 0,
  "QualityOut": 0,
  "Flags": 10616832
}
Result: tesSUCCESS

=== Sending the remaining balance to the issuer ===

{
  "TransactionType": "Payment",
  "Account": "rf26jLhdMQwGmxnEqbUiRAFpKwBa72BwK1",
  "Destination": "rKPaq5u5U4pWSWEWpGQtE3iP4WWh9rVbUB",
  "Amount": {
    "currency": "FOO",
    "issuer": "rKPaq5u5U4pWSWEWpGQtE3iP4WWh9rVbUB",
    "value": "10"
  }
}
Result: tesSUCCESS

=== Confirming the result ===

Owner count: 0
The trust line has been deleted.
```
