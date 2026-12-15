---
html: install-clio-on-ubuntu.html
parent: install-xrpld.html
seo:
    description: Install a precompiled Clio binary on Ubuntu Linux.
labels:
  - Clio Server
---
# Install Clio on Ubuntu Linux

This page describes the recommended instructions for installing the latest stable version of Clio on **Ubuntu Linux 22.04 or higher** using the [`apt`](https://ubuntu.com/server/docs) utility.

These instructions install a `deb` package that has been compiled and published by the XRP Ledger Foundation, from the same package repository as `xrpld`. You can also:

- Download binaries, including for nightly and preview builds, from the [Clio releases page on GitHub](https://github.com/XRPLF/clio/releases/). (Expand the **Assets** section and choose the appropriate version for your OS.)
- [Build Clio from source](https://github.com/XRPLF/clio/blob/develop/docs/build-clio.md).
- Use a [Clio Docker Image](https://hub.docker.com/r/rippleci/clio).


## Prerequisites

Before you install Clio, you must meet the following requirements.

- Ensure that your system meets the [system requirements](system-requirements.md).

    {% admonition type="info" name="Note" %}
    Clio has the same system requirements as the `xrpld` server, except Clio needs less disk space to store the same amount of ledger history. To check the current disk usage of a running cluster, use `nodetool tablestats` or `du` on the Cassandra data directory. Since full history continuously grows, don't rely on a fixed estimate.
    {% /admonition %}

- Access to a Cassandra cluster that is running locally or remote. You can choose to install and configure a Cassandra cluster manually by following the [Cassandra installation instructions](https://cassandra.apache.org/doc/latest/cassandra/getting_started/installing.html), or run Cassandra on a Docker container using one of the following commands.

    -  If you choose to persist Clio data, run Cassandra in a Docker container and specify an empty directory to store Clio data:

        ```
        docker run --rm -it --network=host --name cassandra  -v $PWD/cassandra_data:/var/lib/
        cassandra cassandra:4.0.4
        ```

    - If you do not wish to persist Clio data, run the following command:

        ```
        docker run --rm -it --network=host --name cassandra cassandra:4.0.4
        ```

- You need gRPC access to one or more `xrpld` servers in P2P mode. The `xrpld` servers can either be local or remote, but you must trust them. The most reliable way to do this is to [install `xrpld` yourself](index.md).


## Installation Steps

1. Update repositories:

    ```
    sudo apt -y update
    ```

    {% admonition type="success" name="Tip" %}
    If you have already installed `xrpld` on the same machine from the XRP Ledger Foundation's package repository, you can skip the following steps for adding the repository and signing key, which are the same as in the `xrpld` install process. Resume from step 6, "Fetch the XRP Ledger Foundation repository."

    If you installed an earlier version of Clio from Ripple's package repository, complete steps 3 to 5 to switch to the XRP Ledger Foundation's repository.
    {% /admonition %}

2. Install utilities:

    ```
    sudo apt -y install apt-transport-https ca-certificates wget gnupg
    ```

3. Add the XRP Ledger Foundation's package-signing GPG key to your list of trusted keys:

    ```
    sudo install -m 0755 -d /etc/apt/keyrings && \
        sudo wget -qO /etc/apt/keyrings/xrplf.asc https://packages.xrplf.org/xrplf.asc
    ```

4. Check the fingerprint of the newly-added key:

    ```
    gpg --show-keys /etc/apt/keyrings/xrplf.asc
    ```

    The output should be:

    ```
    pub   rsa4096 2026-08-18 [SC]
          B655416741221F780FBCFBC9AA84D41A11D29FA9
    uid                      XRPLF Packages <distribution@xrplf.org>
    ```

    In particular, make sure that the fingerprint matches. (In the above example, the fingerprint is on the second line, starting with `B655`.)

5. Add the XRP Ledger Foundation repository:

    ```
    echo "deb [signed-by=/etc/apt/keyrings/xrplf.asc] https://packages.xrplf.org/repository/deb-stable any main" | \
        sudo tee /etc/apt/sources.list.d/xrplf.list
    ```

    The same line applies to every supported Ubuntu version; the suite is `any`, not your release's codename.

    If you want access to pre-release versions of Clio, replace `deb-stable` with one of the following:

    - `deb-rc` - Release candidates
    - `deb-beta` - Beta builds

    {% admonition type="danger" name="Warning" %}Channels other than `deb-stable` may be broken at any time. Do not use these builds for production servers.{% /admonition %}

6. Fetch the XRP Ledger Foundation repository.

    ```
    sudo apt -y update
    ```

7. Install the Clio software package.

    ```
    sudo apt -y install clio
    ```

8. Optionally, if you switched from Ripple's package repository, remove the old repository and its signing key so `apt` stops checking it:

    ```
    sudo sed -i '/repos.ripple.com/d' /etc/apt/sources.list.d/ripple.list
    sudo rm /usr/local/share/keyrings/ripple-key.gpg
    ```

    If you also installed `xrpld` from the same Ripple repository, skip this step until you've switched `xrpld` too.

9. Modify your config files so that Clio can connect to your `xrpld` server(s).

    1. Edit the Clio server's config file to modify the connection information for the `xrpld` server. The package installs this file at `/opt/clio/etc/config.json`.

        ```
        "etl_sources":
        [
            {
                "ip":"127.0.0.1",
                "ws_port":"6005",
                "grpc_port":"50051"
            }
        ]
        ```

        Each entry in the `etl_sources` JSON array should contain the following fields:

        | Field       | Type   | Description |
        |-------------|--------|-------------|
        | `ip`        | String | The IP address of the `xrpld` server. |
        | `ws_port`   | String | The port where `xrpld` accepts unencrypted (non-admin) WebSocket connections. The Clio server forwards some types of API requests to this port. |
        | `grpc_port` | String | The port where `xrpld` accepts gRPC requests. |

        {% admonition type="info" name="Note" %}
        You can use multiple `xrpld` servers as a data source by adding more entries to the `etl_sources` section. If you do, Clio load balances requests across all the servers in the list, and can keep up with the network as long as at least one of the `xrpld` servers is synced.
        {% /admonition %}

        The [example config file](https://github.com/XRPLF/clio/blob/develop/docs/examples/config/example-config.json) accesses the `xrpld` server running on the local loopback network (127.0.0.1), with the WebSocket (WS) on port 6005 and gRPC on port 50051.

    2. Update the `xrpld` server's config file to allow the Clio server to connect to it. The package installs this file at `/etc/xrpld/xrpld.cfg`.

        * Open a port to accept unencrypted, non-admin WebSocket connections.

            ```
            [port_ws_public]
            port = 6005
            ip = 0.0.0.0
            protocol = ws
            ```

            {% admonition type="warning" name="Caution" %}
            Make sure your network firewall is configured not to forward outside requests on this port to your `xrpld` server unless you intend to serve API requests to the general public.
            {% /admonition %}

        * Open a port to handle gRPC requests and specify the IP(s) of Clio server(s) in the `secure_gateway` entry.

            ```
            [port_grpc]
            port = 50051
            ip = 0.0.0.0
            secure_gateway = 127.0.0.1
            ```

            {% admonition type="warning" name="Caution" %}
            If you are not running Clio on the same machine as `xrpld`, change the `secure_gateway` in the example stanza to use the IP address of the Clio server.
            {% /admonition %}

10. Enable and start the Clio systemd service.

    ```
    sudo systemctl enable clio
    ```

11. Start the `xrpld` and Clio servers.

    ```
    sudo systemctl start xrpld
    sudo systemctl start clio
    ```

    If you are starting with a fresh database, Clio needs to download the full ledger. This can take some time. If you are starting both servers for the first time, it can take even longer because Clio waits for `xrpld` to sync before extracting ledgers.





## See Also

- **Concepts:**
    - [The Clio Server](../../concepts/networks-and-servers/the-clio-server.md)
