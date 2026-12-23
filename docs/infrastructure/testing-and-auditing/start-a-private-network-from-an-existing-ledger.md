---
seo:
    description: Start a private XRP Ledger network from a copy of a Mainnet or Testnet ledger.
labels:
  - Core Server
  - Blockchain
---
# Start a Private Network from an Existing Ledger

You can start a private network from a copy of an existing ledger instead of from a new [genesis ledger](start-a-new-genesis-ledger-in-stand-alone-mode.md), which is the starting point of a network. The new network begins with every account, balance, and ledger entry in the ledger you copied, and your validators close new ledgers independently of the original network. This is a good way to test against real data, such as the state of Mainnet or Testnet at a specific ledger index. If you only need one server, see [Load a Saved Ledger in Stand-Alone Mode](load-a-saved-ledger-in-stand-alone-mode.md).

{% admonition type="warning" name="Caution" %}Only use this for development and testing. The new network is a [parallel network](../../concepts/networks-and-servers/parallel-networks.md) without a connection to the network you copied, so its balances and transactions have no value on the original network.{% /admonition %}

## Prerequisites

To complete these steps, you need:

- A server that's synced to the network you want to copy and has the ledger you want.
- At least three validators, each running on its own machine or container.
- A version of `xrpld` on each validator that supports every [amendment](../../concepts/networks-and-servers/amendments.md) that's enabled in the ledger you copy.
- A validator token and public key for each validator.
- The keys for at least one funded account in the copied ledger (if you want to submit transactions).

## Steps

### 1. Test from genesis

Before you add any copied data, the validators should run on a new genesis ledger. This gives you a working baseline to compare against if the network fails after you load the copied ledger.

1. Set up at least three validators, using [Run a Private Network with Docker](run-private-network-with-docker.md) if you want to run them in containers, or [Installation](../installation/index.md) and [Enable validation on your `xrpld` server](../configuration/server-modes/validator.md#3-enable-validation-on-your-xrpld-server) if you want to run them on your own hosts.

2. Add the following stanzas to each validator's `xrpld.cfg` file:

    - `[peer_private]` limits the validator to the peers in its `[ips_fixed]` stanza, so it doesn't connect to the network you plan to copy. See [Configure a Private Server](../configuration/peering/configure-a-private-server.md).
    - `[network_id]` identifies your network to other servers when they connect. Use the same value on every validator, and choose one that no other network uses. If the value is 1025 or higher, every transaction must include a matching [`NetworkID`](../../references/protocol/transactions/common-fields.md#networkid-field) field. See [Connect Your xrpld to a Parallel Network](../configuration/connect-your-xrpld-to-the-xrp-test-net.md).
    - `[node_seed]` gives each validator its own [node key pair](../../concepts/networks-and-servers/peer-protocol.md#node-key-pair), so the seed must be different on every validator. To generate one, run `xrpld validation_create` and copy the `validation_seed` field from the response.

    ```
    [peer_private]
    1

    [network_id]
    7777

    [node_seed]
    <unique seed for this validator>
    ```

3. Verify that each validator includes the other validators in its `[ips_fixed]` stanza. Also verify that every validator has the same `validators.txt` file, which lists every validator's public key.

4. Start the validators. Wait until each one reports the `proposing` state and a validated ledger index that keeps going up.

5. Shut down all the validators. Then delete the contents of each validator's database directory, which is the `[database_path]` in its `xrpld.cfg` file.

### 2. Archive the source data

The following steps run on the source server, which is the server that has the ledger you want to copy.

1. Call the [server_info method][] and check that the `complete_ledgers` field includes the ledger you want.

2. Shut down the source server:

    ```
    xrpld stop
    ```

3. Find the source server's database directory in the `[database_path]` stanza of its `xrpld.cfg` file. By default, this is `/var/lib/xrpld/db`, and the `nudb` ledger store is inside it.

4. Archive the database directory, excluding `peerfinder.sqlite` so the new validators don't inherit the peer addresses the source server found on the original network. With the default `/var/lib/xrpld/db` directory, run:

    ```
    tar --exclude=peerfinder.sqlite -czf ledger-data.tar.gz -C /var/lib/xrpld db
    ```

    If the `path` in the source server's `[node_db]` stanza points outside the database directory, create a second archive of that directory the same way, with `-C` set to its parent directory.

### 3. Extract the data

Copy the archive to each validator. Since the archive contains the `db` directory, extract it into the parent of the validator's database directory. With the default `/var/lib/xrpld/db` directory, run:

```
tar -xzf ledger-data.tar.gz -C /var/lib/xrpld
```

If you created a second archive, extract it on each validator into the parent of the `path` in that validator's `[node_db]` stanza, creating that directory first if it doesn't exist.

The archive includes `wallet.db`, which holds the source server's node key pair, so each validator needs its own `[node_seed]`.

If the extracted files don't belong to the user that runs `xrpld`, run `sudo chown -R xrpld:xrpld /var/lib/xrpld/db`, and run the same command on the `[node_db]` path if you extracted a second archive.

### 4. Choose a load method

There are two ways to make a validator start from the copied ledger. Choose one and use it on every validator.

- Add the `--ledger` option to the command that starts `xrpld`. Set its value to a ledger hash, a ledger index, or `latest` for the most recent ledger in the ledger store:

    ```
    xrpld --conf /etc/xrpld/xrpld.cfg --ledger 94521137
    ```

    If the validator can't load the ledger, it exits with an error, which makes mistakes easy to spot.

    You can't combine `--ledger` with the `--net` option. If you try, the validator exits with the message `Net and load/replay options are incompatible`.

    The `xrplf/xrpld` Docker image uses `--net` by default, so containers need either `fast_load` or a replacement command, such as the following one in a Docker Compose file:

    ```
    command: ["--silent", "--conf", "/etc/xrpld/xrpld.cfg", "--ledger", "latest"]
    ```

    If `xrpld` runs as a systemd service, which starts it with `--net`, use `fast_load` instead, or run `xrpld` directly with `--ledger`.

- Add `fast_load=1` to the `[node_db]` stanza of each validator's `xrpld.cfg` file. When the validator starts, it loads the most recent ledger in the ledger store:

    ```
    [node_db]
    type=NuDB
    path=/var/lib/xrpld/db/nudb
    fast_load=1
    ```

    The setting must go inside `[node_db]`. A separate `[fast_load]` stanza has no effect, and the validator quietly starts a new genesis ledger.

    If the load fails, the validator logs `The specified ledger could not be loaded.` and also starts a new genesis ledger. In both cases the validator keeps running, so confirm that it loaded the copied ledger. See [Start and verify](#5-start-and-verify).

See [Commandline Usage](../commandline-usage.md) for all startup options.

### 5. Start and verify

The checks in this step confirm that each validator loaded the copied ledger and connected only to the other validators.

1. Start `xrpld` on all the validators at the same time, using the method you chose in the previous step. The ledger only advances once enough trusted validators agree, so start every validator.

2. On each validator, call the [server_info method][] and check these fields:

    | Field | Expected value |
    |:------|:---------------|
    | `result.info.complete_ledgers` | A range that includes the ledger you loaded, such as `94521137-94521200` if you loaded ledger 94521137. If the field is empty or doesn't include that ledger, the copied data didn't load. |
    | `result.info.server_state` | `proposing`. The validator can take a few minutes to reach this state. |
    | `result.info.peers` | The number of other validators in your network, such as `2` for three validators. A higher number means the validator is connected to peers outside your network. |
    | `result.info.validated_ledger.seq` | A number that keeps going up. |

3. Look up an account that you know exists in the copied ledger by calling the [account_info method][] with `"ledger_index": "validated"`. If you get an `actNotFound` error, the validator started from a genesis ledger instead of the copied data.

## Troubleshooting

The following table lists common problems and how to fix them:

| Symptom | Cause | Solution |
|:--------|:------|:---------|
| The `complete_ledgers` field doesn't include the ledger you loaded, and accounts from the source network don't exist. | The validator didn't load the copied data and started a new genesis ledger. Common reasons are a `fast_load` setting outside the `[node_db]` stanza and an archive extracted to the wrong directory. | Check the config file and the database directory. Remove `fast_load` from the `[node_db]` stanza and start the validator with `--ledger`, so that a failed load stops it with an error. |
| The `peers` field is `0`, and the log shows `Self connection` at the `debug` log level. | The validators all use the node key pair from the copied `wallet.db` because none of them has its own `[node_seed]`. | Give each validator a different `[node_seed]`, then restart. |
| The `peers` field is higher than the number of other validators. | The validator is connected to peers outside your network. | Set `[peer_private]` to `1`, delete `peerfinder.sqlite`, and restart. |
| The `peers` field is `0`, and the log shows `No outbound peer connections will be made`. | `[peer_private]` is set to `1`, but the config file has no `[ips_fixed]` stanza. | Add the other validators to the `[ips_fixed]` stanza. |
| The log shows `Peer is on a different network` at the `debug` log level. | The validators have different `[network_id]` values. | Set `[network_id]` to the same value on every validator. |
| `xrpld` exits at startup with `Permission denied`. | The extracted files don't belong to the user that runs `xrpld`. | Run `sudo chown -R xrpld:xrpld /var/lib/xrpld/db`, then restart. |
| The `validated_ledger` field is missing, or its `seq` stops going up, even though `server_state` is `proposing`. | Too few validators are running to reach quorum, or the `validators.txt` files don't match. | Start all the validators, and give each one the same `validators.txt` file. |

## See Also

- **Concepts:**
    - [Parallel Networks](../../concepts/networks-and-servers/parallel-networks.md)
    - [Peer Protocol](../../concepts/networks-and-servers/peer-protocol.md)
- **Tutorials:**
    - [Run a Private Network with Docker](run-private-network-with-docker.md)
    - [Load a Saved Ledger in Stand-Alone Mode](load-a-saved-ledger-in-stand-alone-mode.md)
    - [Configure a Private Server](../configuration/peering/configure-a-private-server.md)
- **References:**
    - [Commandline Usage](../commandline-usage.md)
    - [server_info method][]
    - [account_info method][]

{% raw-partial file="/docs/_snippets/common-links.md" /%}
