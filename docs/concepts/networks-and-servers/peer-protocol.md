---
seo:
    description: The peer protocol specifies the language xrpld servers speak to each other.
labels:
    - Core Server
    - Blockchain
---
# Peer Protocol

Servers in the XRP Ledger communicate to each other using the XRP Ledger peer protocol.

The peer protocol is the main mode of communication between servers in the XRP Ledger. All information about the behavior, progress, and connectivity of the XRP Ledger passes through the peer protocol. Examples of peer-to-peer communications include all of the following:

- Requesting a connection to other servers in the peer-to-peer network, or advertising that connection slots are available.
- Sharing candidate transactions with the rest of the network.
- Requesting ledger data from historical ledgers, or providing that data.
- Proposing a set of transactions for consensus, or sharing the calculated outcome of applying a consensus transaction set.

To set up a peer-to-peer connection, one server connects to another using HTTPS and requests an [HTTP upgrade](https://tools.ietf.org/html/rfc7230#section-6.7) to switch to the peer protocol (formerly called `RTXP`). `xrpld` supports peer protocol versions `XRPL/2.2` and `XRPL/2.3`, and uses the newest version that both servers support. {% badge href="https://xrpl.org/blog/2026/xrpld-3.4.0" %}Updated in: xrpld 3.4.0{% /badge %} For more information, see the source code's {% source-link name="Overlay Network" path="src/xrpld/overlay/README.md#handshake" /%} article.

## Peer Discovery

The XRP Ledger uses a "gossip" protocol to help find servers find others to connect to in the XRP Ledger network. Whenever a server starts up, it reconnects to any other peers it previously connected to. As a fallback, it uses the [hardcoded public hubs](https://github.com/XRPLF/rippled/blob/a830ab10efed8d3e59ef2fc15d66efdf9c6bb0d8/src/xrpld/overlay/detail/OverlayImpl.cpp#L523-L536). After a server successfully connects to a peer, it asks that peer for the contact information (generally, IP address and port) of other XRP Ledger servers that may also be seeking peers. The server can then connect to those servers, and ask them for the contact information of yet more XRP Ledger servers to peer with. Through this process, the server makes enough peer connections that it can remain reliably connected to the rest of the network even if it loses a connection to any single peer.

Typically, a server needs to connect to a public hub only once, for a short amount of time, to find other peers. After doing so, the server may or may not remain connected to the hub, depending on how stable its network connection is, how busy the hub is, and how many other high-quality peers the server finds. The server saves the addresses of these other peers so it can try reconnecting directly to those peers later, after a network outage or a restart.

The [peers method][] shows a list of peers your server is currently connected to.

For certain high-value servers (such as important [validators](xrpld-server-modes.md#xrpld-server-modes)) you may prefer not to have your server connect to untrusted peers through the peer discovery process. In this case, you can configure your server to use [private peers](#private-peers) only.


## Peer Protocol Port

To participate in the XRP Ledger, `xrpld` servers connect to arbitrary peers using the peer protocol. (All peers are treated as untrusted, unless they are [clustered](clustering.md) with the current server.)

Ideally, the server should be able to send _and_ receive connections on the peer port. You should [forward the port used for the peer protocol through your firewall](../../infrastructure/configuration/peering/forward-ports-for-peering.md) to the `xrpld` server.

IANA [has assigned port **2459**](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml?search=2459) for the XRP Ledger peer protocol, and you can configure which port(s) your server uses in the `xrpld.cfg` file. The {% source-link name="example config file" path="cfg/xrpld-example.cfg" /%} now listens for incoming peer protocol connections on **port 2459** on all network interfaces. {% badge href="https://xrpl.org/blog/2026/xrpld-3.2.0" %}Updated in: xrpld 3.2.0{% /badge %}

Older servers may use the previous **port 51235**, so you might see peers on either port.

Example:

```
[port_peer]
port = 2459
ip = 0.0.0.0
protocol = peer
```

The peer protocol port also serves [special peer port methods](../../references/http-websocket-apis/peer-port-methods/index.md).

## Node Key Pair

When a server first starts up, it generates a _node key pair_ to use to identify itself in peer protocol communications. The server uses its key to sign all its peer protocol communications. This makes it possible to reliably identify and verify the integrity of messages from another server in the peer-to-peer network even if that server's messages are being relayed by untrusted peers.

The node key pair is saved in the database and reused when the server restarts. If you delete the server's databases, it creates a new node key pair, effectively coming online with a different identity. To reuse the same key pair even if the databases are deleted, you can configure the server with a `[node_seed]` stanza. To generate a value suitable for use in the `[node_seed]` stanza, use the [validation_create method][].

The node key pair also identifies other servers for purposes of [clustering](clustering.md) or [reserving peer slots](#fixed-peers-and-peer-reservations). If you have a cluster of servers, you should configure each server in the cluster with a unique `[node_seed]` setting. For more information on setting up a cluster, see [Cluster `xrpld` Servers](../../infrastructure/configuration/peering/cluster-xrpld-servers.md).


## Fixed Peers and Peer Reservations

Normally, an `xrpld` server attempts to maintain a healthy number of peers, and automatically connects to untrusted peers up to a maximum number. You can configure an `xrpld` server to remain connected to specific peer servers in several ways:

- Use **Fixed Peers** to remain always connected to specific other peers based on their IP addresses. This only works if the peers have fixed IP addresses. Use the `[ips_fixed]` config stanza to configure fixed peers. This is a necessary part of [clustering](clustering.md) or [private peers](#private-peers). Fixed peers are defined in the config file, so changes only apply after restarting the server. Fixed peers are most useful for keeping servers connected if those servers are run by the same person or organization.
- Use **Peer Reservations** to prioritize specific peers. If your server has a peer reservation for a specific peer, then your server always accepts connection requests from that peer even if your server is already at its maximum number of connected peers. (This can cause your server to go _over_ the maximum number of peers.) You identify a reserved peer by its [node key pair](#node-key-pair), so you can do this even for peers with variable IP addresses. Peer reservations are configured through admin commands and saved in the server databases, so they can be adjusted while the server is online and are saved across restarts. Peer reservations are most useful for connecting servers run by different people or organizations. <!-- STYLE_OVERRIDE: prioritize -->

In the following cases, an `xrpld` server does not connect to untrusted peers:

- If the server is configured as a [private peer](#private-peers), it connects _only_ to its fixed peers.
- If the server is running in [stand-alone mode][] it does not connect to _any_ peers.


## Private Peers

You can configure an `xrpld` server to act as a "private" server to keep its IP address hidden from the general public. This can be a useful precaution against denial of service attacks and intrusion attempts on important `xrpld` servers such as trusted validators. To participate in the peer-to-peer network, a private server must be configured to connect to at least one non-private server, which relays its messages to the rest of the network.

{% admonition type="warning" name="Caution" %}If you configure a private server without any [fixed peers](#fixed-peers-and-peer-reservations), the server cannot connect to the network, so it cannot know network state, broadcast transactions, or participate in the consensus process.{% /admonition %}

Configuring a server as a private server has several effects:

- The server does not make outgoing connections to other servers in the peer-to-peer network unless it has been explicitly configured to connect to those servers.
- The server does not accept incoming connections from other servers unless it has been explicitly configured to accept connections from those servers.
- The server asks its direct peers not to reveal its IP address in untrusted communications, including the [peer crawler API response](../../references/http-websocket-apis/peer-port-methods/peer-crawler.md). This does not affect trusted communications such as the [peers admin method][peers method].

    Validators always ask their peers to hide the validators' IP addresses, regardless of the private server settings. This helps protect validators from being overloaded by denial of service attacks.

    {% admonition type="warning" name="Caution" %}It is possible to modify a server's source code so that it ignores this request and shares its immediate peers' IP addresses anyway. You should configure your private server to connect only to servers that you know are not modified in this way.{% /admonition %}

### Pros and Cons of Peering Configurations

To be part of the XRP Ledger, an `xrpld` server must be connected to the rest of the open peer-to-peer network. Roughly speaking, there are three categories of configurations for how an `xrpld` server connects to the network:

- Using **discovered peers**. The server connects to any untrusted servers it finds and stays connected as long as those servers behave appropriately. (For example, they don't request too much data, their network connections are stable, and they appear to be following the same [network](parallel-networks.md).) This is the default.
- As a **private server using proxies** run by the same person or organization. The proxies are stock `xrpld` servers (also connected to discovered peers) that maintain a fixed peering connection with the private server.
- As a **private server using public hubs**. This is similar to using proxies, but it relies on specific third parties.

The pros and cons of each configuration are as follows:


<table>
<thead><tr>
<th>Configuration</th> <th>Pros</th> <th>Cons</th>
</tr></thead>
<tbody>
<tr><th>Discovered Peers</th>
  <td><ul>
    <li><p>Simplest configuration, with a low maintenance burden.</p></li>
    <li><p>Creates the opportunity for a lot of direct peer connections. Having more direct peers comes with several benefits. Your server can <a href="ledger-history#fetching-history">fetch history</a> from multiple peers in parallel, both when syncing and when backfilling history. Since not all peers maintain full history, having access to more peers can also provide access to a wider range of historical data.</p></li>
    <li><p>Lowers the possibility of disconnecting from the network because your server can replace disconnected peers with new ones.</p></li>
  </ul></td>
  <td><ul>
    <li><p>Doesn't allow you to select your server's peers, which means that you have no idea whether your peers may decide to act maliciously. Although `xrpld` servers are designed to protect against malicious peers, there is always a risk that malicious peers could exploit software flaws to affect your server.</p></li>
    <li><p>Your server's peers may disconnect or change often.</p></li>
  </ul></td>
</tr>
<tr><th>Private Server Using Proxies</th>
  <td><ul>
    <li><p>Most secure and reliable configuration when implemented effectively.</p></li>
    <li><p>As reliable and as redundant as you make it.</p></li>
    <li><p>Can optimize the private server's performance with <a href="clustering">clustering</a>.</p></li>
    <li><p>Enables you to create as many direct peer connections as you want. Your private server can <a href="ledger-history#fetching-history">fetch history</a> from multiple peers in parallel. Since you run the peers, you also control how much ledger history each peer keeps.</p></li>
  </ul></td>
  <td><ul>
    <li><p>Higher maintenance burden and cost from running multiple servers.</p></li>
    <li><p>Does not completely rule out the possibility of peer connection outages. No matter how many proxies you run, if they all exist on the same server rack, then one network or power outage can affect all of them.</p></li>
  </ul></td>
</tr>
<tr><th>Private Server Using Public Hubs</th>
  <td><ul>
    <li><p>Low maintenance burden with a small amount of configuration.</p></li>
    <li><p>Provides access to safe connections to the network.</p></li>
    <li><p>Compared to connecting using proxies, may be less likely to cause your private server to disconnect from the network due to a simultaneous peer outage.</p></li>
  </ul></td>
  <td><ul>
    <li><p>Depends on high-reputation third parties to remain reliable.</p></li>
    <li>
      <p>May cause your server to become disconnected from the network if the public hubs you rely on are too busy. Due to the nature of public hubs, they are the most popular and may not be able to keep a steady connection open to everyone.</p>
      <p>To help avoid this issue, use more public hubs; the more the better. It can also help to use non-default hubs, which are less likely to be busy.</p>
    </li>
  </ul></td>
</tr>
</tbody>
</table>

### Configuring a Private Server

To configure your server as a private server, set the `[peer_private]` setting to `1` in the config file. For detailed instructions, see [Configure a Private Server](../../infrastructure/configuration/peering/configure-a-private-server.md).


## See Also

- **Concepts:**
    - [Consensus](../consensus-protocol/index.md)
    - [Parallel Networks](parallel-networks.md)
- **Tutorials:**
    - [Cluster xrpld Servers](../../infrastructure/configuration/peering/cluster-xrpld-servers.md)
    - [Configure a Private Server](../../infrastructure/configuration/peering/configure-a-private-server.md)
    - [Configure the Peer Crawler](../../infrastructure/configuration/peering/configure-the-peer-crawler.md)
    - [Forward Ports for Peering](../../infrastructure/configuration/peering/forward-ports-for-peering.md)
    - [Manually Connect to a Specific Peer](../../infrastructure/configuration/peering/manually-connect-to-a-specific-peer.md)
    - [Set Maximum Number of Peers](../../infrastructure/configuration/peering/set-max-number-of-peers.md)
    - [Use a Peer Reservation](../../infrastructure/configuration/peering/use-a-peer-reservation.md)
- **References:**
    - [peers method][]
    - [peer_reservations_add method][]
    - [peer_reservations_del method][]
    - [peer_reservations_list method][]
    - [connect method][]
    - [fetch_info method][]
    - [Peer Crawler](../../references/http-websocket-apis/peer-port-methods/peer-crawler.md)

{% raw-partial file="/docs/_snippets/common-links.md" /%}
