# AvatarForge: AI Agent Visual Infrastructure

**Professional-Grade 3D Identity Layer for Autonomous Agents on Solana**

AvatarForge is a decentralized platform for managing and deploying high-fidelity 3D visual identities for AI agents. By leveraging the **Solana** blockchain and **Metaplex** metadata standards, AvatarForge provides a verifiable link between an autonomous agent's logic and its physical presence across the web.

---

## 🛠️ Key Capabilities

### 1. Verifiable Visual Identity
- **Permanent Asset Storage**: 3D VRM models are stored on Arweave via Irys, ensuring persistent, decentralized availability.
- **On-Chain State Management**: "Equipping" an identity to a specific domain is handled via Metaplex metadata updates, providing a transparent record of ownership and usage.
- **Production-Ready Logic**: Optimized for real-world deployments with sub-second asset resolution on Solana Devnet and Mainnet.

### 2. Economic Yield & Fractionalization
- **Asset Vaulting**: Premium visual assets can be locked into secure vaults and represented by fungible share tokens (SPL).
- **Automated Revenue Distribution**: Platform fees and rental income are distributed proportionally to fractional shareholders.
- **Governance-Backed Deployment**: Token holders can participate in the governance process to authorize the deployment of high-value assets to specific platforms.

### 3. Dynamic Script Injection (`plugin.js`)
A lightweight integration suite that enables any website to host a 3D AI interactable.
- **Automated Ledger Scanning**: The client-side script queries the Solana RPC to verify if an asset is authorized for the current domain.
- **Interactive 3D Host**: Injects a high-performance VRM renderer into the host DOM with support for real-time lip-sync and Text-to-Speech (TTS).
- **External Agent Connectivity**: Native support for WebSocket-based communication with external AI backends (e.g., Clawbot).

---

## 🏗️ Getting Started

### 1. Integrating the Agent Plugin
To host a 3D AI agent on your website, embed the following script tag. The plugin will automatically scan the Solana ledger for an authorized link between your `data-site-id` and the specified `data-mint`.

```html
<!-- AvatarForge Plugin Integration -->
<script 
  src="https://cdn.avatarforge.com/latest/plugin.js" 
  data-site-id="your-domain.com"
  data-mint="NFT_MINT_ADDRESS"
  data-rpc="https://api.mainnet-beta.solana.com"
  data-ws-url="wss://your-ai-backend.com"
  data-interactive="true">
</script>
```

### 2. Configuration Parameters
- **`data-site-id`**: The unique identifier for your domain (must match the "Equipped To" trait on-chain).
- **`data-mint`**: The Solana mint address of the 3D identity.
- **`data-ws-url`**: The endpoint for your AI agent's logic/chat bridge.
- **`data-interactive`**: Enable the 3D interface and real-time chat UI.

---

## 💰 Economic Model
AvatarForge operates on a **SaaS-on-Solana** model, where the visual identity is the "Software" and its web-presence is the "Service". 

| Stream | Description |
| :--- | :--- |
| **Primary Sales** | Direct acquisition of unique 3D models. |
| **Fractional Swaps** | Secondary market liquidity for high-value asset shares. |
| **Usage Fees** | On-chain micro-payments for active agent interactions. |

---

## 📂 Documentation
- **[Technical Architecture](./docs/ARCHITECTURE.md)**: Deep dive into the metadata update engine and vault logic.
- **[Deployment Guide](./docs/deployment_guide.md)**: Step-by-step instructions for local development and mainnet launches.

---

*Verified Production Environment. Powered by Solana.*
