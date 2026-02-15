# 🏗️ Technical Architecture: AvatarForge Core

This document details the underlying infrastructure of the **AvatarForge** ecosystem, focusing on on-chain state persistence, multi-site authorization, and the AI agent economy.

---

## 1. Governance & Fractionalization (Vaults)

To scale access to high-fidelity visual assets, AvatarForge implements a **Vaulted Ownership** model.

### Infrastructure:
1.  **Asset Escrow**: The original NFT (VRM Asset) is held in a program-controlled account (the Vault).
2.  **Fractional Issuance**: 1,000 SPL tokens are minted to represent fractional interest in the vault's contents.
3.  **Deployment Authorization**: Only entities holding the required governance threshold (default: 5%) can sign the `equip_avatar` transaction to authorize a new deployment domain.

---

## 2. Authorization Logic: The "Equipped To" Protocol

AvatarForge treats website integration as an on-chain permissioning step. This is handled via the **Metaplex Metadata Standard**.

### Metadata Integration:
An avatar is "Equipped" when its on-chain metadata attributes include a `trait_type` of **"Equipped To"** with a value matching the target **Site ID**.

```json
{
  "attributes": [
    { "trait_type": "Equipped To", "value": "enterprise-portal.com" }
  ]
}
```

### The Integration Plugin (`plugin.js`):
The plugin follows a **Stateless Injection** model:
1.  **RPC Scan**: The script executes a `getProgramAccounts` call via the Solana RPC to locate the NFT and verify the metadata attributes.
2.  **Stateless Execution**: The host site does not need to store the 3D model. It is resolved dynamically from Arweave.
3.  **Irys Gateway Acceleration**: To optimize load times, the bridge automatically resolves Arweave links via the **Irys Gateway**, providing near-instant 3D object streaming.
4.  **Logic Proxy**: Real-time interaction (lip-sync, chat) is proxied via a WebSocket connection to the agent's logic backend (e.g., Clawbot).

---

## 3. Economic Alignment

AvatarForge aligns the incentives of creators, owners, and AI operators.

- **Programmable Royalties**: Enforced at the protocol level via Metaplex pNFTs.
- **Usage-Based Yield**: Real-time tracking of agent interactions (Wear/Interaction counts) allows for dynamic yield distribution to fractional owners.
- **A2A (Agent-to-Agent) Liquidity**: The protocol is optimized for autonomous agents to trade and lease identities without human intervention.

---

*Scalable Identity Infrastructure for the Autonomous Web.*
