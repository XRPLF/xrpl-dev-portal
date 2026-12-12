---
html: public-servers.html
parent: tutorials.html
seo:
    description: Use these public servers to access the XRP Ledger without needing your own infrastructure.
labels:
  - Core Server
---
# Public Servers
If you don't [run your own `xrpld` server](../infrastructure/installation/index.md), you can use the following public servers to submit transactions or read data from the ledger.

{% admonition type="danger" name="Warning" %}You must trust the operator of any server you connect to. The server sees every request you send and controls every response you get back. A compromised or dishonest server can report false balances and transaction results, or hold back the transactions you submit. For production or business use, such as running an exchange or a wallet, [run your own `xrpld` server](../infrastructure/installation/index.md) or have a contractual agreement with the operator of the server you use.{% /admonition %}

## Non-Commercial
| Operator  | [Network][] | JSON-RPC URL | WebSocket URL | Notes                |
|:----------|:------------|:-------------|:--------------|:---------------------|
| Honeycluster | **Mainnet** | `https://honeycluster.io/`  | `wss://honeycluster.io/` | Full history server cluster with Clio |
| InFTF | **Mainnet** | `https://xrplcluster.com/` <br> `https://xrpl.ws/` [²][] | `wss://xrplcluster.com/` <br>  `wss://xrpl.ws/` [²][] | Full history server cluster with CORS support. |
| Ripple[¹][]   | **Mainnet** | `https://s1.ripple.com:51234/` | `wss://s1.ripple.com/` | General purpose server cluster |
| Ripple[¹][]   | **Mainnet** | `https://s2.ripple.com:51234/` | `wss://s2.ripple.com/` | [Full-history server](../concepts/networks-and-servers/ledger-history.md#full-history) cluster |

## Commercial
| Operator  | [Network][] | JSON-RPC     | Notes                |
|:----------|:------------|:-------------|:---------------------|
| InFTF full history paid API via [Dhali](https://dhali.io/) | **Mainnet** | `https://xrplcluster.dhali.io/` | You must [create a paid API key](https://pay.dhali.io/?uuids=199fd80b-1776-4708-b1a1-4b2bb386435d) and embed it in the request's `Payment-Claim` header. |
| [QuickNode](https://www.quicknode.com/chains/xrpl) | Testnet/Mainnet | N/A | QuickNode provides hosted XRPL RPC mainnet and testnet under their free and paid plans, granting flexible and reliable access to the network.
| [Chainstack](https://chainstack.com/build-better-with-xrp-ledger/) | Testnet/Mainnet | N/A | Chainstack provides hosted XRPL Mainnet and Testnet nodes with JSON-RPC and WebSocket access under its free and paid plans. The nodes keep recent ledger history, not full history. |
| [Tatum](https://tatum.io/chain/ripple) | **Mainnet** | `https://ripple-mainnet.gateway.tatum.io` | JSON-RPC over HTTPS only. 5 requests per minute without an API key, all free networks at [freerpc.com/ripple](https://freerpc.com/ripple). Paid plans raise the limit. |


## Test Networks

| Operator  | [Network][] | JSON-RPC URL | WebSocket URL | Notes                |
|:----------|:------------|:-------------|:--------------|:---------------------|
| Ripple[¹][]   | Testnet     | `https://s.altnet.rippletest.net:51234/` | `wss://s.altnet.rippletest.net:51233/` | Testnet public server |
| Honeycluster  | Testnet     | `https://testnet.honeycluster.io/` | `wss://testnet.honeycluster.io/` | Testnet public server |
| XRPL Labs     | Testnet     | `https://testnet.xrpl-labs.com/` | `wss://testnet.xrpl-labs.com/` | Testnet public server with CORS support |
| Ripple[¹][]   | Testnet (Clio) | `https://clio.altnet.rippletest.net:51234/`	| `wss://clio.altnet.rippletest.net:51233/` | Testnet public server with Clio |
| Tatum         | Testnet     | `https://ripple-testnet.gateway.tatum.io` | N/A | Testnet public server, JSON-RPC only |
| Ripple[¹][]   | Devnet      | `https://s.devnet.rippletest.net:51234/` | `wss://s.devnet.rippletest.net:51233/` | Devnet public server |
| Ripple[¹][]   | Devnet (Clio)  | `https://clio.devnet.rippletest.net:51234/`	| `wss://clio.devnet.rippletest.net:51233/` | Devnet public server with Clio |
| Honeycluster  | Devnet      | `https://devnet.honeycluster.io/` | `wss://devnet.honeycluster.io/` | Devnet public server |
| XRPL Labs     | Xahau Testnet | `https://xahau-test.net/` | `wss://xahau-test.net/` | [Hooks-enabled](https://hooks.xrpl.org/) Xahau Testnet |




[Network]: ../concepts/networks-and-servers/parallel-networks.md
[¹]: #footnote-1
[²]: #footnote-2

<a id="footnote-1"></a>¹ Ripple's public servers are not for sustained or business use, and they may become unavailable at any time. For regular use, you should [run your own `xrpld` server](../concepts/networks-and-servers/index.md) or contract someone you trust to do so. Ripple includes [Clio servers](../concepts/networks-and-servers/the-clio-server.md) in its public clusters.

<a id="footnote-2"></a>² `xrpl.ws` is an alias for `xrplcluster.com`. However, the `.ws` top-level domain's reliability may be unsuitable for production uses.

{% raw-partial file="/docs/_snippets/common-links.md" /%}
