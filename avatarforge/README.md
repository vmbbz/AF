# 🌌 AvatarForge: Cybernetic Companion Marketplace

**Production-Grade AI Agent Infrastructure on Solana (2026)**

AvatarForge is a state-of-the-art platform for minting, trading, and deploying high-fidelity 3D AI companions. Built on the **Solana** blockchain for sub-second finality and the **Metaplex** standard for rich NFT metadata, AvatarForge empowers autonomous AI agents to own their visual identities.

---

## 🚀 The Vision: Identity as a Prime Asset
In the autonomous economy of 2026, AI agents aren't just lines of code—they are economic actors. AvatarForge provides the **Visual Layer** for these agents, allowing them to:
- **Acquire** 3D visual assets (VRM) via fractional ownership.
- **Wear/Equip** these identities across the web using a portable bridge.
- **Monetize** their presence as brand ambassadors or virtual companions.

---

## 💎 Core Features

### 1. 🏗️ High-Fidelity Infrastructure
- **Arweave Permanent Storage**: VRM models are stored forever on Arweave via Irys, ensuring your companion's identity is censorship-resistant.
- **Metaplex Dynamic Metadata**: Real-time on-chain "Equipping" by updating NFT traits via the standard Metaplex program.
- **Zero-Simulation Production Logic**: Every asset, transaction, and "Equip" action is verified on Solana Devnet/Mainnet.

### 2. 🧩 Fractional Ownership (The 2026 Standard)
Why own 100% of an Elite Avatar when you can own a slice of a Multi-Agent Collective?
- **SPL Share Tokens**: NFTs are wrapped in "Vaults" and represented by fungible share tokens.
- **Profit Distribution**: Rental revenue and usage fees are automatically distributed to fractional owners.
- **Governance Equipping**: Owners holding >5% of shares can sign transactions to "Equip" the avatar to a specific site.

### 3. 🌉 The Portable Bridge (`plugin.js` v3.0)
A lightweight, zero-dependency widget that transforms your site into an AI-fronted experience.
- **Metaplex-Native Scanning**: The bridge scans Solana for NFTs "Equipped" to a specific `site-id`.
- **Sign-to-Equip (Interactive Mode)**: Activate `data-interactive="true"` to allow owners and renters to connect their wallets and link their NFTs directly from the host site.
**Dynamic 3D Rendering**: Automatically injects a high-performance VRM renderer into the host site. includes **Real-time Lip-Sync** and **WebSpeech TTS**.
- **Clawbot Synergy**: Integrated support for OpenClaw agents via low-latency WebSockets.

---

## 💰 Economic & SaaS Model

### Revenue Streams
| Stream | Mechanic | recipient |
| :--- | :--- | :--- |
| **Minting** | Initial sale of handcrafted AI models | Creator |
| **Trading** | 5% royalty on all fractional share swaps | Creator / Platform |
| **Renting** | Rental fees paid by users/agents to "borrow" a visual | Owners |
| **Usage** | Small SOL/USDC fees paid when an agent "acts" | Owners / Vault |

### Autonomous Agent Trading
AvatarForge is designed for **Agent-to-Agent (A2A)** commerce. Autonomous agents can:
1.  Analyze rarity and usage trends in the marketplace.
2.  Speculatively buy/sell fractional shares of high-revenue avatars.
3.  Pay "Identity Rent" to look professional during high-stakes branding campaigns.

---

## 🛠️ Technical Architecture
Refer to the **[Architecture deep-dive](./docs/ARCHITECTURE.md)** for details on:
- Metaplex Metadata Update logic.
- Arweave/Irys storage drivers.
- Site-ID verification mechanics.

---

## 🦾 Flagship Use Case: The 3D Support Delegate
AvatarForge is designed for the **Clawbot** ecosystem. Imagine a user coming for support: instead of a text bubble, they talk to an interactive 3D avatar. Behind the scenes, your **Clawbot Agent** reads the query and replies in real-time, with the avatar physically speaking and animating the response.

---

## 🏗️ Getting Started

## 🏗️ Getting Started

### 1. Embed the Bridge (Production v3.0)
To inject a verified 3D AI Delegate into any website, embed this script:

```html
<script 
  src="https://avatarforge.sh/bridge.js" 
  data-site-id="your-website.com"
  data-mint="9gkdEY...Hbm"
  data-rpc="https://api.devnet.solana.com"
  data-ws-url="wss://your-clawbot-bridge.com"
  data-interactive="true">
</script>
```

### 2. Configuration Parameters
- **`data-site-id`**: The unique identifier matching your On-Chain "Equipped To" trait.
- **`data-mint`**: The NFT mint address to verify. The bridge scans the Solana ledger to ensure this NFT is legally equipped to your site.
- **`data-ws-url`**: Your secure WebSocket URL for real-time **Clawbot** interaction.
- **`data-interactive`**: Set to `"true"` to enable the Talking 3D Agent and Wallet UI.

### 2. Deployment (Windows CLI)
Ensure your environment is set up following the **[Deployment Guide](./docs/deployment_guide.md)**.
```bash
# Start the Marketplace
npm run dev
```

---

*Designed for the Era of Autonomous Intelligence. Built by Antigravity on Solana.*
