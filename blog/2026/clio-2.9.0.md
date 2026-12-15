---
category: 2026
date: "2026-12-15"
template: '../../@theme/templates/blogpost'
seo:
    title: Introducing Clio version 2.9.0
    description: Clio version 2.9.0 is now available. This version adds the mptoken_issuance_history method, new filters for MPT and delegated transactions, support for the amendments in libxrpl 3.5.0, and moves the Debian package to packages.xrplf.org.
labels:
    - Clio Release Notes
markdown:
    editPage:
        hide: true
---
# Introducing Clio version 2.9.0

Version 2.9.0 of Clio, an XRP Ledger API server optimized for HTTP and WebSocket API calls, is now available.

This release is built with `libxrpl` 3.5.0, which adds support for the following amendments:

- **LendingProtocolV1_1**: Extends Single Asset Vaults and the Lending Protocol with closed-ended vaults and cash-basis accounting.
- **fixBatchV1_2**: Requires each inner transaction of a `Batch` to be wrapped in a `RawTransaction` field.
- **fixCleanup3_4_0**: Bundles amendment-gated fixes.
- **fixCleanup3_5_0**: Bundles amendment-gated fixes.

The release also adds the `mptoken_issuance_history` method, an `accounts` filter to `mpt_holders`, a `delegate` filter to `account_tx`, MPT order books in `book_offers`, MPT issuance subscriptions in `subscribe`, and a Prometheus metric that reports the running version. The Debian package is now published at `packages.xrplf.org`.

## Action Required

**LendingProtocolV1_1** changes the ledger data model. If it is enabled and you have not upgraded Clio to 2.9.0 or newer, the ETL will be amendment blocked and new ledgers will not be processed. The other three amendments change transaction rules only and don't block older versions of Clio. To check the current voting status of these amendments on Mainnet, see the [XRPL Amendments Dashboard](https://livenet.xrpl.org/amendments).

If you want to serve `mptoken_issuance_history`, run the backfill migration once after upgrading. The method returns `notReady` until the migration completes. The migration doesn't stop Clio from starting or serving other requests.

```sh
./clio_server --migrate MPTTransactionHistoryMigrator /path/to/config.json
```

If you install Clio from a package repository, switch to the XRP Ledger Foundation's repository at `packages.xrplf.org`. Clio publishes to the same repositories and channels as `xrpld`: stable releases to `stable`, release candidates to `rc`, and betas to `beta`. Ripple's package repository doesn't carry this release.

## Install / Upgrade

On supported platforms, see the [instructions on installing or updating Clio](../../docs/infrastructure/installation/install-clio-on-ubuntu.md).

| Package |
|:--------|
| [DEB for Ubuntu / Debian (x86-64)](https://packages.xrplf.org/repository/deb-stable/pool/c/clio/clio_2.9.0_amd64.deb) | 
| [Clio Server Linux Release (GCC)](https://github.com/XRPLF/clio/releases/download/2.9.0/clio_server_Linux_Release_gcc.zip) | 
| [Clio Server macOS Release (Apple Clang)](https://github.com/XRPLF/clio/releases/download/2.9.0/clio_server_macOS_Release_apple-clang.zip) |

For other platforms, please [build from source](https://github.com/XRPLF/clio/blob/2.9.0/docs/build-clio.md). The most recent commit in the git log should be:

```text
Author: Ayaz Salikhov <mathbunnyru@users.noreply.github.com>
Date:   Tue Dec 15 13:19:27 2026 +0000

    chore: Update infrastructure files (#3337)
```


## Full Changelog

See the [full list of commits on GitHub](https://github.com/XRPLF/clio/compare/2.8.0...2.9.0).


### Amendments

- Updated `libxrpl` to 3.4.0 and then 3.5.0, which adds support for the **LendingProtocolV1_1**, **fixBatchV1_2**, **fixCleanup3_4_0**, and **fixCleanup3_5_0** amendments, retires **fixAMMv1_1** and **fixAMMOverflowOffer**, and marks **XChainBridge** and **fixXChainRewardRounding** obsolete. ([#3203](https://github.com/XRPLF/clio/pull/3203), [#3217](https://github.com/XRPLF/clio/pull/3217), [#3316](https://github.com/XRPLF/clio/pull/3316), [#3324](https://github.com/XRPLF/clio/pull/3324))


### Features

- Added the [`mptoken_issuance_history`](../../docs/references/http-websocket-apis/public-api-methods/clio-methods/mptoken_issuance_history.md) method, which returns the transactions that affected an MPT issuance, optionally filtered by account and transaction type. The method was added and then reverted in 2.8.0. It requires the `MPTTransactionHistoryMigrator` backfill before it serves requests. ([#3188](https://github.com/XRPLF/clio/pull/3188), [#3211](https://github.com/XRPLF/clio/pull/3211), [#3330](https://github.com/XRPLF/clio/pull/3330))
- Added an `accounts` filter to [`mpt_holders`](../../docs/references/http-websocket-apis/public-api-methods/clio-methods/mpt_holders.md), which looks up the `MPToken` entries of up to 100 specific accounts instead of paging through all holders. It can't be combined with `limit` or `marker`. ([#3180](https://github.com/XRPLF/clio/pull/3180))
- Added a `delegate` filter to [`account_tx`](../../docs/references/http-websocket-apis/public-api-methods/account-methods/account_tx.md) to return transactions signed on behalf of the account, or signed by the account on behalf of others. ([#2827](https://github.com/XRPLF/clio/pull/2827))
- Added support for `mpt_issuance_id` in the `taker_gets` and `taker_pays` fields of `book_offers`, for order books that trade MPTs. MPTs can trade on the decentralized exchange only after the **MPTokensV2** amendment is enabled. ([#3190](https://github.com/XRPLF/clio/pull/3190))
- Added the `mpt_issuances` field to [`subscribe`](../../docs/references/http-websocket-apis/public-api-methods/subscription-methods/subscribe.md) and `unsubscribe`, to receive transactions that affect specific MPT issuances. ([#3253](https://github.com/XRPLF/clio/pull/3253))
- Added a `clio_build_info` Prometheus metric that reports the running Clio version, so operators can verify each instance during rolling upgrades. ([#3306](https://github.com/XRPLF/clio/pull/3306))


### Breaking Changes

These changes can affect existing clients.

- `account_mptoken_issuances` now returns the 192-bit `MPTokenIssuanceID` in the `mpt_issuance_id` field. Before, it returned the 256-bit ledger entry ID of the `MPTokenIssuance` entry. ([#3178](https://github.com/XRPLF/clio/pull/3178))
- `account_info` now builds the `urlgravatar` field with `https://` instead of `http://`, matching `xrpld`. ([#3297](https://github.com/XRPLF/clio/pull/3297))
- Transaction responses and subscription messages now omit the `ctid` field when the network ID is above 16 bits, instead of emitting a truncated CTID. ([#3232](https://github.com/XRPLF/clio/pull/3232))
- Error messages for malformed requests are now aligned with `xrpld` through the shared `xrpl-rpc-spec`. This restores fixes from the unreleased 2.8.1 and corrects a case that reported `.currency` for an unrelated error. ([#3223](https://github.com/XRPLF/clio/pull/3223))


### Bug Fixes

- Fixed an issue where an unauthenticated client could crash the `ng` web server by sending malformed `params` to the DOS guard. ([#3301](https://github.com/XRPLF/clio/pull/3301))
- Fixed an issue where subscriptions could silently stop delivering messages because of a deadlock in the legacy web server. ([#3176](https://github.com/XRPLF/clio/pull/3176))
- Fixed an issue where a timeout could be lost between the sub-operations of a WebSocket read or write, leaving the operation waiting on the peer. ([#3252](https://github.com/XRPLF/clio/pull/3252))
- Fixed an issue where `ws_max_sending_queue_size` was not applied correctly on the `ng` web server. ([#3181](https://github.com/XRPLF/clio/pull/3181))
- Fixed a segfault in the retry logic during cache load. ([#3187](https://github.com/XRPLF/clio/pull/3187))
- Fixed an issue where the ETL publisher was not stopped on shutdown and where the writer role was given up before ongoing operations finished. Clio now also exits with an assertion failure after waiting five minutes for the database to advance. ([#3295](https://github.com/XRPLF/clio/pull/3295))
- Raised the ETL database stall timeout from 10 to 30 seconds, so a slow ledger no longer puts a cluster into fallback mode while the writer is healthy. ([#3319](https://github.com/XRPLF/clio/pull/3319))
- Fixed an issue where `gateway_balances` returned an `internal` error if the account had an escrow holding an MPT. MPT escrows are now excluded from the `locked` totals, matching `xrpld`. ([#3296](https://github.com/XRPLF/clio/pull/3296))
- Fixed an issue where `account_info` returned an `internal` error for a pseudo-account. ([#3196](https://github.com/XRPLF/clio/pull/3196))
- Fixed an issue where `get_aggregate_price` returned `oracleMalformed` instead of `invalidParams` for an invalid `oracle_document_id`. ([#3242](https://github.com/XRPLF/clio/pull/3242))
- Fixed an issue where `mpt_holders` included `limit` in the response when filtering by account. ([#3222](https://github.com/XRPLF/clio/pull/3222))
- Fixed an issue where `account_objects` traversed `NFTokenPage` entries even when the `type` filter excluded them. ([#3231](https://github.com/XRPLF/clio/pull/3231))
- Fixed an issue where `server_info` used more than one timestamp. ([#3234](https://github.com/XRPLF/clio/pull/3234))
- Fixed an issue where a plain-text error was returned as an `internal` error when it coincided with the DOS guard limit. ([#3177](https://github.com/XRPLF/clio/pull/3177))
- Fixed an issue where `deposit_authorized` failed an internal assertion if the `credentials` array contained entries that were duplicates apart from the case of the credential type. It now returns a `badCredentials` error. ([#3336](https://github.com/XRPLF/clio/pull/3336))
- Fixed an issue where the snapshot command could still run when a valid mode was followed by an unknown flag. It now returns an error for the unknown flag. ([#3334](https://github.com/XRPLF/clio/pull/3334))


### Refactors

- Migrated all RPC handlers to the shared `xrpl-rpc-spec` request specifications. ([#3198](https://github.com/XRPLF/clio/pull/3198), [#3199](https://github.com/XRPLF/clio/pull/3199), [#3206](https://github.com/XRPLF/clio/pull/3206), [#3207](https://github.com/XRPLF/clio/pull/3207), [#3208](https://github.com/XRPLF/clio/pull/3208), [#3209](https://github.com/XRPLF/clio/pull/3209), [#3210](https://github.com/XRPLF/clio/pull/3210), [#3212](https://github.com/XRPLF/clio/pull/3212), [#3213](https://github.com/XRPLF/clio/pull/3213), [#3214](https://github.com/XRPLF/clio/pull/3214))
- Introduced the `xrpl-rpc-spec` dependency. The release ships version 0.1.29. ([#3171](https://github.com/XRPLF/clio/pull/3171), [#3233](https://github.com/XRPLF/clio/pull/3233), [#3238](https://github.com/XRPLF/clio/pull/3238), [#3267](https://github.com/XRPLF/clio/pull/3267), [#3270](https://github.com/XRPLF/clio/pull/3270), [#3274](https://github.com/XRPLF/clio/pull/3274))
- Used the error types from `rpc-spec`. The warning attached to every response now says "talk to xrpld" instead of "talk to rippled". ([#3173](https://github.com/XRPLF/clio/pull/3173))
- Used the shared ledger entry and transaction type tables from `rpc-spec`. ([#3174](https://github.com/XRPLF/clio/pull/3174))
- Simplified the `account` and `ident` checks via `rpc-spec`. ([#3278](https://github.com/XRPLF/clio/pull/3278))
- Separated the handler registry. ([#3169](https://github.com/XRPLF/clio/pull/3169))
- Removed the `clio_etl` dependency from `clio_migration`. ([#3325](https://github.com/XRPLF/clio/pull/3325))
- Renamed `rippled` to `xrpld` in the product name, documentation, log and help text, and config descriptions. No config key, metric name, database name, or response field changes. ([#3331](https://github.com/XRPLF/clio/pull/3331))


### Testing

- Added the new parameters to the integration tests. ([#3329](https://github.com/XRPLF/clio/pull/3329))
- Fixed flaky `SubscriptionSourceTests` and `GrpcSourceTests` on macOS CI. ([#3279](https://github.com/XRPLF/clio/pull/3279), [#3280](https://github.com/XRPLF/clio/pull/3280))
- Added `ledger_entry` tests for an empty or non-hex credential type. ([#3195](https://github.com/XRPLF/clio/pull/3195))
- Fixed a rare race in the cluster tests. ([#3194](https://github.com/XRPLF/clio/pull/3194))


### Documentation

- Added `SECURITY.md`. ([#3300](https://github.com/XRPLF/clio/pull/3300))
- Added an install guide for the `packages.xrplf.org` package. ([#3192](https://github.com/XRPLF/clio/pull/3192))
- Added missing doc comments. ([#3313](https://github.com/XRPLF/clio/pull/3313))
- Fixed Doxygen issues. ([#3312](https://github.com/XRPLF/clio/pull/3312))


### CI/Build

- Published Clio to `packages.xrplf.org`. ([#3192](https://github.com/XRPLF/clio/pull/3192))
- Stopped linking `libgcc` statically, so the unwinder is not loaded twice. ([#3304](https://github.com/XRPLF/clio/pull/3304))
- Added sanitizers to C libraries too. ([#3310](https://github.com/XRPLF/clio/pull/3310))
- Reused the `xrpld` Nix setup and added a Nix dev shell. ([#3247](https://github.com/XRPLF/clio/pull/3247), [#3287](https://github.com/XRPLF/clio/pull/3287))
- Stopped trusting eMudhra certificates in the build images, and made the Debian package and Docker image install `ca-certificates`. ([#3285](https://github.com/XRPLF/clio/pull/3285))
- Unified more CMake, Nix, and Conan files with `xrpld`. ([#3246](https://github.com/XRPLF/clio/pull/3246), [#3273](https://github.com/XRPLF/clio/pull/3273), [#3277](https://github.com/XRPLF/clio/pull/3277))
- Updated `XRPLF/actions`, Docker images, pre-commit, and LLVM 23. ([#3191](https://github.com/XRPLF/clio/pull/3191), [#3204](https://github.com/XRPLF/clio/pull/3204), [#3248](https://github.com/XRPLF/clio/pull/3248), [#3259](https://github.com/XRPLF/clio/pull/3259), [#3317](https://github.com/XRPLF/clio/pull/3317), [#3318](https://github.com/XRPLF/clio/pull/3318), [#3337](https://github.com/XRPLF/clio/pull/3337))
- Ported the `clang-tidy` typedef style from `xrpld`, removed its exclude list, and fixed most `clang-tidy` checks enabled in `xrpld`. ([#3237](https://github.com/XRPLF/clio/pull/3237), [#3239](https://github.com/XRPLF/clio/pull/3239), [#3271](https://github.com/XRPLF/clio/pull/3271), [#3272](https://github.com/XRPLF/clio/pull/3272))
- Fixed `readability-trailing-comma`, `misc-const-correctness`, and `readability-redundant-lambda-parameter-list`. ([#3265](https://github.com/XRPLF/clio/pull/3265), [#3266](https://github.com/XRPLF/clio/pull/3266), [#3269](https://github.com/XRPLF/clio/pull/3269))
- Fixed running pre-commit after `clang-tidy`. ([#3275](https://github.com/XRPLF/clio/pull/3275))
- Used `node: lts` in pre-commit and updated hooks. ([#3197](https://github.com/XRPLF/clio/pull/3197), [#3236](https://github.com/XRPLF/clio/pull/3236), [#3294](https://github.com/XRPLF/clio/pull/3294), [#3315](https://github.com/XRPLF/clio/pull/3315))
- Bumped the packaging Docker image SHA. ([#3227](https://github.com/XRPLF/clio/pull/3227), [#3229](https://github.com/XRPLF/clio/pull/3229))
- Fixed when the dry-run flag is applied. ([#3193](https://github.com/XRPLF/clio/pull/3193))
- Grouped the GitHub Actions Dependabot updates. ([#3263](https://github.com/XRPLF/clio/pull/3263))
- Removed @kuznetsss from the automatic PR assignees. ([#3268](https://github.com/XRPLF/clio/pull/3268))
- Bumped actions/deploy-pages from 5.0.0 to 5.0.1. ([#3200](https://github.com/XRPLF/clio/pull/3200))
- Bumped codecov/codecov-action from 7.0.0 to 7.1.1. ([#3218](https://github.com/XRPLF/clio/pull/3218))
- Bumped docker/setup-qemu-action from 4.2.0 to 4.4.0 in /.github/actions/build-docker-image. ([#3201](https://github.com/XRPLF/clio/pull/3201), [#3219](https://github.com/XRPLF/clio/pull/3219))
- Bumped docker/setup-buildx-action from 4.2.0 to 4.4.1 in /.github/actions/build-docker-image. ([#3189](https://github.com/XRPLF/clio/pull/3189), [#3220](https://github.com/XRPLF/clio/pull/3220))
- Bumped docker/build-push-action from 7.3.0 to 7.4.0 in /.github/actions/build-docker-image. ([#3221](https://github.com/XRPLF/clio/pull/3221))
- Bumped docker/login-action from 4.6.0 to 4.8.0 in /.github/actions/build-docker-image. ([#3284](https://github.com/XRPLF/clio/pull/3284), [#3299](https://github.com/XRPLF/clio/pull/3299))
- Bumped peter-evans/create-pull-request from 8.1.1 to 8.1.3. ([#3307](https://github.com/XRPLF/clio/pull/3307))
- Bumped crazy-max/ghaction-import-gpg from 7.0.0 to 7.1.0. ([#3335](https://github.com/XRPLF/clio/pull/3335))
- Bumped the github-actions group across 2 directories with 2 updates. ([#3264](https://github.com/XRPLF/clio/pull/3264))


## Credits

The following RippleX teams and GitHub users contributed to this release:

- RippleX Engineering
- RippleX Docs
- [@0xUnd3adBeef](https://github.com/0xUnd3adBeef)
- [@GautamBytes](https://github.com/GautamBytes)
- [@hehuanlu](https://github.com/hehuanlu)
- [@hmalinski](https://github.com/hmalinski)
- [@hongtaizhuang](https://github.com/hongtaizhuang)

## Feedback

To report an issue or propose a new idea, please [open an issue](https://github.com/XRPLF/clio/issues).
