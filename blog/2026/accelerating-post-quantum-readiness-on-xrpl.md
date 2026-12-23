---
category: 2026
date: "2026-12-23"
template: '../../@theme/templates/blogpost'
seo:
    title: Accelerating post-quantum readiness on the XRP Ledger
    description: Ripple and the XRPL Foundation are accelerating post-quantum readiness on the XRP Ledger, with PQ signatures expected to be ready for validator vote by Q1 2027.

labels:
    - General
markdown:
    editPage:
        hide: true
---
# Accelerating post-quantum readiness on the XRP Ledger

Ripple and the XRPL Foundation are accelerating post-quantum readiness on the XRP Ledger, with PQ signatures expected to be ready for validator vote by Q1 2027.

**TL;DR**

* Ripple and the XRPL Foundation (XRPLF) are accelerating post-quantum readiness work on the XRP Ledger, building on proof-of-concept work this year, testing hybrid and post-quantum signatures. 
* By the end of Q1 2027, we’ll jointly propose post-quantum signature code for validator review and vote. 
* In January 2027, we will publish more details as to XRPL’s full transition to post-quantum readiness.


In April, we [outlined a phased roadmap](https://ripple.com/insights/post-quantum-readiness-on-the-xrp-ledger/) to prepare the [XRP Ledger (XRPL)](https://xrpl.org) for a post-quantum (PQ) future, initially targeted for 2028. Cryptographic research has evolved since then. While the cryptography securing XRPL today remains sound, Ripple and the XRP Ledger Foundation are accelerating this work and setting a new target: post-quantum signatures ready for validator vote by the end of Q1 2027, with the full mainnet PQ transition to follow through 2027.

Moving the XRP Ledger to a PQ future entails:

* **New signatures.** We are building PQ signatures for accounts, which protect funds, and for validators, which protect consensus and the connection between servers.
* **Flexibility.** Research moves fast, so we are making sure the Ledger can change signature algorithms in the future as needed.
* **Scalability.** We’re updating the XRP Ledger infrastructure, so it maintains high performance with larger PQ signatures.

We will provide a migration toolkit for ecosystem stakeholders to derive their PQ keys, as well as guidance on dormant accounts and ones with lost keys. XRP holders do not need to take any action today. 

## Roadmap Status, December 2026

We’ve made meaningful progress already, and the phases we outlined in April still frame our work, even as the timeline has accelerated. [Project Eleven](https://www.projecteleven.com/), working with Ripple, built a hybrid signature proof of concept, pairing today’s elliptic curve signatures with post-quantum ones and measuring the effect on performance on DevNet.

In parallel, the XRPL Foundation has successfully tested four post-quantum signature algorithms on AlphaNet, an experimental XRPL network, including ML-DSA, a digital signature standard approved by the U.S. National Institute of Standards and Technology (NIST). Across [six important transitions](https://pages.xrpl.foundation/quantum-migration/#validator-drill), AlphaNet continued processing ledgers without a network reset, demonstrating how cryptographic protections could evolve while preserving network continuity.

Next (by end of Q1 2027), the goal is to propose PQ signatures ready for validator vote, with the full mainnet PQ transition to follow through 2027. Expect a more detailed, technical roadmap to be public in January. 

Ongoing post-quantum readiness updates will be shared with the community on [xrpl.org](https://xrpl.org/), and developers can follow and comment on the [post-quantum signatures discussion](https://github.com/XRPLF/XRPL-Standards/discussions/295) in XRPL Standards. 

## XRPL is Well-Positioned for the Post-Quantum Future

XRPL’s inherent architecture also gives it a head start in several ways:

* **Keys can be replaced without changing the address.** Accounts can already [assign a new signing key](https://xrpl.org/docs/concepts/accounts/cryptographic-keys), disable the original one, or require signatures from several keys (multi-signing), all without changing the address or moving funds. Ahead of post-quantum signatures, we will publish guidance for exchanges, custodians, and wallets on using this feature as an added precaution. It is optional, and not a substitute for post-quantum signatures. Once quantum-safe keys are available, moving to one is expected to be just as simple.

* **Built to add new signature algorithm types.** XRPL already supports two signature algorithms side by side (secp256k1 and Ed25519), and every public key identifies which algorithm it uses. Adding a quantum-safe algorithm extends a design that's already in place, and we preserve the ability to add or change algorithms in the future.

* **Upgrades without splitting the network.** XRPL has a [built-in process](https://xrpl.org/docs/concepts/networks-and-servers/amendments) for changing its rules: validators vote, and an approved change switches on for every server at the same moment. Servers that haven't upgraded stop rather than follow the old rules, so the network stays in sync and doesn't split.

## The Big Picture

The trust that institutions and individuals place in XRPL is earned over time, and that trust underpins this work. Our collective priorities remain unchanged: maintaining the security, reliability and performance of the XRP Ledger while building the flexibility to adapt to future advances in cryptography.

We will continue to reassess priorities and timelines as the landscape evolves, and we'll keep the XRPL community informed at every step. This work is a collaboration between Ripple, XRPLF, Project Eleven and the wider XRPL community. More to come.