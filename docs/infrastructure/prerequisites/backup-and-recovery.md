---
seo:
    description: Back up an xrpld server and recover it from a tested restore.
labels:
  - Core Server
---
# Backup and Recovery

Backing up an `xrpld` server is unusual. Almost everything on it is deliberately disposable, and the few things that aren't are tiny. Most operators get this backwards, imaging whole drives while the one irreplaceable file sits in a single copy on the server itself.

## What to back up

| Asset | Size | Why |
|:------|:-----|:----|
| **Validator master key**, `validator-keys.json` | Bytes | The only thing on a validator that can't be regenerated. Your network identity, UNL standing, and domain verification bind to it. Keep it **off the server**, offline, with a tested second copy, and refresh both copies after every `create_token` or `set_domain`, because the file holds the current `token_sequence`. The token in the config is derived from it and reissuable. |
| Configuration, `xrpld.cfg` and `validators.txt` | KB | Reconstructible by hand, but slowly. Version-control or copy before every change. On a validator `xrpld.cfg` holds `[validator_token]`, and `[node_seed]` if you set one, so keep those lines out of the repository and treat every copy of the file as a copy of the secret. See [If you suspect exposure](../configuration/security/validator.md#if-you-suspect-exposure). |
| `wallet.db` | KB to MB | Carries the node identity, peer reservations, amendment votes, and the manifests the server trusts. Without it the server mints a new node identity unless `[node_seed]` pins one. Reservations, cluster trust, and amendment votes must all be redone. Back it up together with `xrpld.cfg`, from a stopped server or with SQLite's online backup. |
| Anything of your own, such as scripts, monitoring, units, and drop-ins | Small | Version control. Infrastructure-as-code shops reconstruct entire hosts from it. |

Keep `wallet.db` and `xrpld.cfg` from the same point in time. At startup the server keeps whichever manifest has the higher sequence, so a current `wallet.db` with an older `xrpld.cfg` makes it treat the configured token as stale while still signing with that token's key, and the two disagree. To copy the file from a running server, use `sqlite3 wallet.db ".backup wallet-backup.db"`. A plain copy taken while the server is writing can be inconsistent.

## What not to back up

**The ledger store, on most servers.** For a validator, or any server that keeps a day or so of history, resyncing from the network is faster and more reliable than a restore, and the data is public: there is nothing to protect. Operators imaging terabytes of `nudb` are spending real money to make recovery slower. Retention changes the calculation. A server that keeps months of history is back on the current ledger within hours of a rebuild, while the history its API users need takes weeks to backfill, so decide by the history you must serve, the downtime you can accept, and a restore procedure you have tested. At [full history](../configuration/best-practices/full-history.md#redundancy-is-the-backup) scale the dataset can't be re-acquired casually, and the answer there is fleet redundancy, not backup media.


## The custody spectrum

Key custody ranges from a minimal practice that is enough for a home validator to the full discipline of a professional fleet. Both run in production, so choose the level that matches what you're protecting:

- **Floor** (home validator): The master key is generated offline and stored away from the validator on two separate devices. The config is copied before every change, and the copies are protected as carefully as the validator token they contain. The most common gap at this level is a master key whose only copy is on the validator itself.
- **Ceiling** (professional fleet): Keys are generated on an isolated machine straight into offline cold storage. The active token lives in a secrets manager and is fetched at runtime with audit logging. Configs are reconstructed from version-controlled infrastructure code, and restore procedures are rehearsed.

## Recovery

The following recommendations come from operators who have rebuilt servers in production:

- **Test the restore once.** An untested backup is not a backup. Rebuild a server from keys, config, and a resync, and time it.
- **Decide the rebuild-or-repair rule before the incident.** A fresh server takes about 30 minutes, while diagnosis under pressure is open-ended. One fleet operator starts provisioning a replacement the moment a root cause isn't obvious. Know your own rebuild time.
- **Don't delete in haste.** After a bad restart the server reports an empty ledger range until it syncs, so a healthy store looks lost, and operators have destroyed intact stores this way. Check file sizes, give it time, then decide. See [Understanding Log Messages](../troubleshooting/understanding-log-messages.md#need-consensus-ledger).
- **A restored validator must not overlap its predecessor.** Never run two servers with the same validator key, even briefly during recovery. See [No High Availability](../configuration/security/validator.md#no-high-availability). Bring the new host up and sync it as a plain server first, then move the identity last.
- **Check what a restored `wallet.db` carries.** On a hub, `peer_reservations_list` should show every reservation you expect. On a validator, the `feature` command should show your intended votes. Any amendment-voting commands under `[rpc_startup]` run at every start and override votes restored from the file, so keep them in step with your current choices.


## See Also

- [Validator Security](../configuration/security/validator.md) - key custody in full
- [Full History Best Practices](../configuration/best-practices/full-history.md) - redundancy as backup at scale
- [Minimal Configurations](../configuration/minimal-configurations.md) - small configs are easy configs to keep safe
