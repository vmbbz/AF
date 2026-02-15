# 🚀 AvatarForge Setup Guide

## ✅ Already Completed (Automated)
- [x] Environment files created
- [x] Solana keypair generated: `APmrc61KmEtuFMvanXjq7pv11QYT1S9zJhW6PEJVPhwi`
- [x] All components build successfully
- [x] Deployment scripts ready

## 👤 Manual Steps Required

### 1. 🔐 Fund Your Wallet (Required for Testing)
Go to [Solana Devnet Faucet](https://faucet.solana.com/) and request SOL for:
```
Wallet Address: APmrc61KmEtuFMvanXjq7pv11QYT1S9zJhW6PEJVPhwi
```

### 2. ⚙️ Install Solana CLI (Required for Contracts)
```bash
# Option A: Windows Package Manager
winget install --id=SolanaLabs.SolanaCLI -e

# Option B: Download directly
# https://github.com/solana-labs/solana/releases

# Configure for devnet
solana config set --url devnet

# Test installation
solana --version
```

### 3. 🔑 API Keys (Optional but Recommended)
```bash
# Claude API (for AI agents)
# Get from: https://console.anthropic.com/
# Add to backend/.env: CLAUDE_API_KEY=your_key_here

# Turnkey (for production wallet management)
# Get from: https://turnkey.com/
# Add to backend/.env: TURNKEY_API_KEY=your_key_here
```

## 🚀 Quick Start Commands

### Start Development Servers
```bash
# Terminal 1: Backend
cd backend && npm start

# Terminal 2: Frontend  
cd frontend && npm start
```

### Deploy Contracts (After Solana CLI setup)
```bash
cd contracts
anchor deploy
```

## 📁 Project Structure
```
avatarforge/
├── backend/          # Node.js API server
├── frontend/         # Next.js web app
├── contracts/        # Solana smart contracts
├── .env files        # Environment configuration
└── deploy.sh         # Deployment script
```

## 🎯 Next Steps
1. Fund your wallet with devnet SOL
2. Install Solana CLI
3. Deploy contracts
4. Start development servers
5. Test the application

## 🐛 Troubleshooting
- **Backend fails to start**: Check .env file format
- **Contract deployment fails**: Ensure Solana CLI is installed
- **Frontend build errors**: Run `npm install` in frontend directory

## 🔗 Useful Links
- [Solana Documentation](https://docs.solana.com/)
- [Anchor Framework](https://anchor-lang.com/)
- [Next.js Documentation](https://nextjs.org/docs)
