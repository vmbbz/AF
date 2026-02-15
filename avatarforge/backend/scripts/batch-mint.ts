import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import fs from "fs";
import path from "path";
import Irys from "@irys/sdk"; // Ensure this is installed: npm install @irys/sdk

// Helper to upload to Arweave via Irys
async function uploadToArweave(filePath: string, wallet: any) {
    const irys = new Irys({
        url: "https://node1.irys.xyz",
        token: "solana",
        key: wallet,
    });

    const file = fs.readFileSync(filePath);
    const receipt = await irys.upload(file, {
        tags: [{ name: "Content-Type", value: "model/vrm" }],
    });

    return `https://arweave.net/${receipt.id}`;
}

// Simplified Batch Minting Script
async function batchMint(directory: string, count: number = 25) {
    console.log(`🚀 Starting batch drop of ${count} models from ${directory}...`);

    // 1. Setup Connection
    const provider = anchor.AnchorProvider.env();
    anchor.setProvider(provider);
    const program = anchor.workspace.Avatarforge as Program<any>;

    const files = fs.readdirSync(directory).filter(f => f.endsWith('.vrm'));
    const batch = files.slice(0, count);

    for (const file of batch) {
        console.log(`📦 Processing ${file}...`);

        // A. Upload to Bundlr/Arweave (Placeholder logic)
        // const uri = await uploadToArweave(path.join(directory, file));
        const uri = `https://arweave.net/mock-${file}`;
        const name = file.split('.')[0];

        try {
            // B. Trigger Mint Transaction
            const tx = await program.methods
                .mintAvatar(uri, name)
                .accounts({
                    // Account map from lib.rs
                })
                .rpc();

            console.log(`✅ Minted ${name}: ${tx}`);
            // Wait a bit to avoid RPC rate limits
            await new Promise(r => setTimeout(r, 1000));
        } catch (err) {
            console.error(`❌ Failed to mint ${name}:`, err);
        }
    }

    console.log("🏁 Batch drop complete!");
}

// Usage: ts-node batch-mint.ts <dir> <count>
batchMint(process.argv[2], parseInt(process.argv[3]));
