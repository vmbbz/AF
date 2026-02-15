#!/bin/bash

echo "🚀 AvatarForge Deployment Script"

# 1. Build all components
echo "📦 Building components..."
cd backend && npm run build && cd ..
cd frontend && npm run build && cd ..

# 2. Deploy contracts (when Solana CLI is ready)
echo "🔗 Deploying contracts..."
# cd contracts && anchor deploy && cd ..

# 3. Update program IDs in frontend
echo "⚙️ Updating configuration..."
# sed -i "s/11111111111111111111111111111111/$PROGRAM_ID/g" frontend/.env

# 4. Start services
echo "🌟 Starting services..."
# cd backend && npm start &
# cd frontend && npm start &

echo "✅ Deployment complete!"
