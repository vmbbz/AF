# AvatarForge Deployment & Operational Guide

This guide provides step-by-step instructions for deploying the AvatarForge (AF) marketplace, smart contracts, and executing batch model drops (25 at a time).

## 🛠️ Prerequisites
- **Solana CLI**: installed and configured to Devnet/Mainnet.
- **Anchor Framework**: v0.29.0+.
- **Node.js**: v18+.
- **API Keys**: ElevenLabs (for voice), Alchemy/Quicknode (for RPC).

---

## 🌍 The Infrastructure Layer (Arweave + Irys)

To make your NFTs "permanent," we use **Arweave**. However, paying in AR tokens is complex. We use **Irys (formerly Bundlr)** to pay for Arweave storage using **SOL**.

### 1. Why skip "Candy Machine"?
**Candy Machine** is for public "drops" where strangers pay to mint. Since **you** (the creator) are minting all 25 models yourself to control the collection, Candy Machine adds unnecessary complexity. Our custom [Anchor Contract](file:///c:/Users/cosyc/AF/avatarforge/contracts/programs/avatarforge/src/lib.rs) allows you to:
- Mint items directly to your inventory.
- Track usage (`wear` count) and revenue on-chain immediately.
- Maintain 100% control over interaction fees.

### 2. Setting up Irys (Bundlr)
You must **fund** your Irys node to pay for the storage of `.vrm` files.

```bash
# Install the Irys CLI
npm install -g @irys/sdk

# Check your balance (using your Solana keypair)
irys balance APmrc61KmEtuFMvanXjq7pv11QYT1S9zJhW6PEJVPhwi -h https://node1.irys.xyz -c solana

# Fund the node (e.g., 0.1 SOL) - this is your PRE-PAID storage fuel
irys fund 100000000 -h https://node1.irys.xyz -w ../backend/test-wallet.json -c solana
# (Note: 100,000,000 lamports = 0.1 SOL)
```

### 3. Finding your Wallet Address & Keypair
To use the commands above, you need your Public Address. Your generated testing wallet is:
- **Address**: `APmrc61KmEtuFMvanXjq7pv11QYT1S9zJhW6PEJVPhwi`
- **Keypair File**: `../backend/test-wallet.json`

```bash
# Get the address from your local keypair file
solana-keygen pubkey ./my-solana-key.json

# If you want to check your current CLI configuration
solana config get
```

---

## 1. Smart Contract Deployment

```bash
cd avatarforge/contracts
# 1. Update Program ID in Anchor.toml and lib.rs
anchor keys list
# Replace 'YourProgramIdHere' with the public key

# 2. Build and Deploy
anchor build
anchor deploy --provider.cluster devnet
```

---

## 2. Infrastructure Setup (Admin Only)

Ensure your `.env` in `backend/` and `frontend/` contains:
- `IS_CREATOR_WALLET`: The public key of the account allowed to mint.
- `PLATFORM_TREASURY`: Wallet to receive the 10% platform fee.
- `BUNDLR_KEY`: File path to your Solana keypair for Arweave storage.

---

## 3. Batch Minting (The "25-Model Drop")

To drop a set of 25 models, follow these steps:

### A. Prepare Assets
Place your 25 `.vrm` files and 25 corresponding `.vrma` animation files in `backend/assets/drops/v1/`.

### B. Run Batch Script
We have provided a automated script to handle the sequential transactions (to avoid TX size limits).

```bash
cd avatarforge/backend
# This will upload to Arweave, mint NFT, and register in AF Inventory
npm run drop -- --count 25 --dir ./assets/drops/v1/
```

---

## 4. Frontend Deployment

```bash
cd avatarforge/frontend
npm install
npm run build
# Deploy 'out' folder to Vercel/Netlify
```

---

## 📊 Monitoring & Revenue
- Use the **Admin Dashboard** (`/admin`) to track the `usage_count` and `lifetime_revenue` for each model.
- Revenue is automatically split 90/10 as defined in the `ProcessInteraction` instruction.

---

## ⚠️ Important Notes
- **Fractionalization**: After minting, you can visit each model's detail page on the dashboard to trigger the "Fractionalize" vault if you wish to sell shares.
- **Usage Tracking**: The `WearEvent` is emitted by the frontend widget whenever an AI agent "dons" the avatar.
