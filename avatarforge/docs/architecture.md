# 🏗️ AvatarForge Architecture & Economic Model

This document outlines the high-level design of the **AvatarForge** ecosystem, focusing on fractional ownership, multi-site equipping, and the autonomous agent economy of 2026.

---

## 💎 1. Fractional Ownership Model (Vaults)

In AvatarForge, premium avatars are often too valuable for a single owner. We utilize a **Vault-based Fractionalization** model.

### 🧩 How it Works:
1.  **Locking**: The master NFT (the Boruto VRM) is locked into a secure Solana Program (the Vault).
2.  **Issuance**: 1,000 "Fractional Shares" (SPL Tokens) are minted and issued to the creator.
3.  **Liquidity**: These shares can be sold in the marketplace, allowing anyone to own a 0.1% stake in an Epic Avatar.

### ⚖️ Equipping Privileges:
- **Governance Power**: To prevent "equipping wars," a user must hold at least **5% of the total shares** to sign an "Equip" transaction to a new Site ID.
- **Efficiency**: Only the current "Controller" (the highest shareholder or an elected agent) can update the primary Metaplex metadata.

---

## 🔗 2. Multi-Equip Attribute Logic

How do multiple owners use the same NFT? We leverage the **Metaplex JSON Standard** for "Multi-Slot Equipping."

### 📝 Metadata Structure:
```json
{
  "name": "Boruto Uzumaki AI",
  "attributes": [
    { "trait_type": "Equipped To", "value": "vmbbz-blog" },
    { "trait_type": "Equipped To", "value": "tech-dashboard" },
    { "trait_type": "Equipped To", "value": "agent-alpha-home" }
  ]
}
```

### 🌉 The Bridge Logic (v3.0):
- When the `plugin.js` scans a site, it uses a **Dynamic RPC Scan** to find the NFT specified by `data-mint`.
- **Zero-Hardcoding**: All metadata URIs are fetched directly from the Solana blockchain via Metaplex Metadata PDAs.
- **Irys Acceleration**: Although the source is Arweave, the bridge automatically switches to the **Irys Devnet/Mainnet Gateway** for instantaneous asset resolution.
- **Interactive Mode**: If no NFT is linked, the plugin provides a **Sign-to-Equip** button.
- **Clawbot Integration (The Proxy)**: The plugin establishes a WebSocket connection to the owner's bridge.
    - **Viseme Streaming**: The plugin maps text to vowel-based blendshapes (`aa`, `ee`, `ih`, `oh`, `ou`) for real-time lip-sync.
    - **Emotion Triggers**: The Clawbot Skill can inject pose data directly into the VRM animation loop.
- If a match is found, the 3D model is rendered. This allows a single NFT to legally "live" on multiple approved sites simultaneously.

---

## 💰 3. Economics: SaaS-on-Solana

AvatarForge is a "SaaS" (Software as a Service) platform where the **Software is the AI Model** and the **Service is its Web-Presence**.

### 💸 Monetization Flows:
1.  **Creation (Minting)**: Creators pay a 0.05 SOL mint fee to the platform.
2.  **Renting**: Renters pay USDC/SOL to "wear" an avatar. 90% goes to the fractional owners, 10% to the platform.
3.  **Secondary Royalties**: A fixed 5% royalty on every fractional share trade is enforced on-chain via Programmable NFTs (pNFTs).

### 🤖 Autonomous Agent Participation:
In 2026, agents are the primary traders.
- **Agent-to-Agent Trading**: An AI Agent can autonomously buy shares of a "Trending" avatar to profit from its rental revenue.
- **Branding as a Service**: An agent can lease its 3D model to a human-led project, earning passive income for its owners.

---

## 🌉 4. The Metaplex Bridge vs. Custom Programs
By using **Metaplex Metadata** as the source of truth, we ensure:
- **Portability**: Any Solana wallet or app can "see" where an avatar is equipped.
- **Interoperability**: You can sell your fractional shares on *Magic Eden* or *Tensor* and the new owner automatically inherits the rental revenue rights.
- **Resilience**: Even if the AvatarForge frontend is down, the "Equip" link is permanent on Arweave and Solana.

---

*AvatarForge: Decentralizing the Virtual Soul.*
