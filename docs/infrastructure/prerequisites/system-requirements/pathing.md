---
seo:
    description: Hardware, isolation, and headroom guidance for a dedicated XRP Ledger pathfinding server.
labels:
  - Core Server
---
# Pathfinding System Requirements

A pathfinding server is a stock `xrpld` server that exists to answer [path_find method][] and [ripple_path_find method][] requests and to do nothing else. Its requirements differ from a stock node's because it needs headroom for a small number of very expensive requests, and it must not share that headroom with anything.

Very few operators need this role. One production pathfinding operation took part in the 2026 operator survey, and the professional operators who serve the public turn pathfinding off. See [Pathfinding](../../configuration/server-modes/pathing.md) first to understand why.

## How pathfinding loads a server

- **Cost is per request and exponential in depth.** A path search is a graph search across trust lines, order books, and AMM pools whose work grows exponentially with the configured depth. Storage doesn't enter into it; a pathfinding server keeps the same history as any stock node, and a short window is enough.
- **The breaking point is concurrency in the single digits.** On a stock server with elevated search settings, eleven concurrent `path_find` subscriptions pushed responses past six seconds and a hundred produced update gaps of a minute or more, while the server reported itself healthy.
- **The box fails before the node does.** Operators describe the failure mode as the pathfinding machine saturating or dying while the ledger node behind it is unaffected. That is the argument for a separate server: the blast radius is the pathfinding service alone.

## Recommended specifications

| Component | Guidance |
|:----------|:---------|
| Baseline | Everything on [Stock Node System Requirements](stock-node.md), meaning local NVMe, 32 GB or more, and dedicated CPU. Pathfinding adds to that; it doesn't replace it. |
| CPU | More cores help only as far as concurrent requests go, because each request is a single expensive search. Dedicated, fast cores matter more than many cores. |
| Memory | The stock node baseline is enough. Memory doesn't buy pathfinding capacity, because a host with 256 GB still fails under about five concurrent users. Limit concurrency and isolate the server instead. |
| Disk and history | As a stock node. Keep history short, because search runs against current state. |
| Network | Client-facing, so it scales with your request volume. The peering side is a stock node's. |

## Sizing by concurrency

The proxy in front. A pathfinding server's useful capacity is the number of concurrent path requests it can answer within the time your product tolerates, and that number is small on any hardware. Decide it by measurement, enforce it at the proxy, and add a second server when you exceed it. Raising search depth or buying a larger machine moves the number a little; the shape stays the same.

## Hosting

The one production pathfinding operation ran on dedicated bare metal, older-generation machines rented for price, and describes shared cloud instances as starved of CPU and disk at this workload unless paid for at a premium. The role is CPU-bound and latency-sensitive, so a dedicated host, or a cloud instance with dedicated cores and local NVMe, is the safe choice; the general hosting trade-offs are on [Validator System Requirements](validator.md#hosting).

## See also

- [Pathfinding](../../configuration/server-modes/pathing.md)
- [Pathfinding Best Practices](../../configuration/best-practices/pathing.md)
- [Pathfinding Security](../../configuration/security/pathing.md)
- [Stock Node System Requirements](stock-node.md)

{% raw-partial file="/docs/_snippets/common-links.md" /%}
