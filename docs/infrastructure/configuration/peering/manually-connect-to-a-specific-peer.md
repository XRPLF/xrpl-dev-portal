---
html: manually-connect-to-a-specific-peer.html
parent: configure-peering.html
seo:
    description: Connect your xrpld server to a specific peer.
labels:
  - Core Server
---
# Manually Connect to a Specific Peer

Use these steps to manually connect your server to a specific [peer](../../../concepts/networks-and-servers/peer-protocol.md) in the XRP Ledger network.

{% admonition type="success" name="Tip" %}The `connect` method makes one attempt, and the server doesn't remember it after a restart. If you want your server to connect to this server on startup and keep trying later, add it to your `[ips_fixed]`. If that server is often full, also ask its operator for a [peer reservation](use-a-peer-reservation.md), which gives your server a slot there.{% /admonition %}


## Prerequisites

- You must know the IP address of the peer you want to connect to.
- You must know what port the peer you want to connect to uses for the XRP Ledger [peer protocol](../../../concepts/networks-and-servers/peer-protocol.md). The default config file uses port 2459, but many existing servers still use 51235, so ask the operator.
- You must have a network connection from your server to the peer. For example, the peer server must [forward the appropriate port through its firewall](forward-ports-for-peering.md).
- The peer server must have available peer slots. If the peer is already at its maximum number of peers, you can ask the peer server's operator to add a [peer reservation](use-a-peer-reservation.md) for your server.
- Your own server must have a free outbound slot, unless the peer is in your `[ips_fixed]` or `[cluster_nodes]`. Otherwise the connection is dropped at the handshake. Nothing appears at the default log level, and at `debug` level the log shows `Outbound slots full`.

## Steps

To connect, use the [connect method][]. For example:

{% tabs %}

{% tab label="WebSocket" %}
```
{
    "command": "connect",
    "ip": "169.54.2.151",
    "port": 2459
}
```
{% /tab %}

{% tab label="JSON-RPC" %}
```
{
    "method": "connect",
    "params": [
        {
            "ip": "169.54.2.151",
            "port": 2459
        }
    ]
}
```
{% /tab %}

{% tab label="Commandline" %}
```
xrpld connect 169.54.2.151 2459
```
{% /tab %}

{% /tabs %}


## See Also

- **Concepts:**
    - [Peer Protocol](../../../concepts/networks-and-servers/peer-protocol.md)
    - [The `xrpld` Server](../../../concepts/networks-and-servers/index.md)
- **Tutorials:**
    - [Capacity Planning](../../prerequisites/capacity-planning.md)
    - [Troubleshoot the `xrpld` Server](../../troubleshooting/index.md)
- **References:**
    - [connect method][]
    - [peers method][]
    - [print method][]
    - [server_info method][]

{% raw-partial file="/docs/_snippets/common-links.md" /%}
