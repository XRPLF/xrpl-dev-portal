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

## Non-Commercial
| Operator  | [Network][] | JSON-RPC URL | WebSocket URL | Notes                |
|:----------|:------------|:-------------|:--------------|:---------------------|
| Ankr | **Mainnet** | `https://mainnet.xrpl-rpc.com/` | `wss://mainnet.xrpl-rpc.com/` | Free public endpoint with CORS support. Keeps recent ledger history, not full history. Rate-limited per IP. |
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
| [Ankr](https://www.ankr.com/rpc/xrp/) | Testnet/Mainnet | N/A | Ankr provides XRPL Mainnet and Testnet JSON-RPC and WebSocket access with a dedicated API key under its paid Premium and Enterprise plans, with higher rate limits and archive methods. |


## Test Networks

| Operator  | [Network][] | JSON-RPC URL | WebSocket URL | Notes                |
|:----------|:------------|:-------------|:--------------|:---------------------|
| Ripple[¹][]   | Testnet     | `https://s.altnet.rippletest.net:51234/` | `wss://s.altnet.rippletest.net:51233/` | Testnet public server |
| Honeycluster  | Testnet     | `https://testnet.honeycluster.io/` | `wss://testnet.honeycluster.io/` | Testnet public server |
| XRPL Labs     | Testnet     | `https://testnet.xrpl-labs.com/` | `wss://testnet.xrpl-labs.com/` | Testnet public server with CORS support |
| Ankr          | Testnet     | `https://testnet.xrpl-rpc.com/` | `wss://testnet.xrpl-rpc.com/` | Testnet public server with CORS support |
| Ripple[¹][]   | Testnet (Clio) | `https://clio.altnet.rippletest.net:51234/`	| `wss://clio.altnet.rippletest.net:51233/` | Testnet public server with Clio |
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
