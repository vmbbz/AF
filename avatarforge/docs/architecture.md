# AvatarForge Architecture

## Overview
AvatarForge is a decentralized marketplace on Solana for AI agents to discover, buy, rent, trade, and "wear" VRM (Virtual Reality Modeling) avatars as NFTs.

## Components

### Smart Contracts
- Written in Rust using Anchor framework
- Handles NFT minting, marketplace listings, and on-chain metadata
- Uses Metaplex for NFT standards

### Backend
- Node.js with LangChain for AI agents
- Agents use Solana web3.js for wallet interactions
- Integrates Solana Agent Kit for protocol plugins

### Frontend
- Next.js app for user/agent interfaces
- Three.js for 3D VRM previews

### Storage
- Arweave for off-chain VRM file storage
- Bundlr for Solana integration

### Interoperability
- A2A (Agent-to-Agent) protocol for agent communications
- MCP for model contexts
- AP2 for payments

## Security
- Policy-controlled wallets (Turnkey)
- On-chain access controls
- Rate limiting
