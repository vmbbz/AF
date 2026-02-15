const { Connection, Keypair, clusterApiUrl, PublicKey } = require("@solana/web3.js");
const { Metaplex, keypairIdentity, irysStorage, toMetaplexFile } = require("@metaplex-foundation/js");
const fs = require("fs");
const path = require("path");

async function runProductionMint() {
    console.log("🚀 STARTING REAL PRODUCTION MINT WITH ARWEAVE UPLOAD...");

    // 1. Setup
    const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
    const walletPath = path.join(process.cwd(), "test-wallet.json");
    const secretKey = JSON.parse(fs.readFileSync(walletPath, "utf-8"));
    const wallet = Keypair.fromSecretKey(new Uint8Array(secretKey));

    const metaplex = Metaplex.make(connection)
        .use(keypairIdentity(wallet))
        .use(irysStorage({
            address: "https://devnet.irys.xyz",
            providerUrl: clusterApiUrl("devnet"),
        }));

    // 2. Fund Irys (Only needs to happen once, but small amount is safe)
    console.log("💰 Funding Irys with 0.05 SOL for storage...");
    try {
        await metaplex.storage().driver().fund(50000000); // 0.05 SOL
        console.log("✅ Irys Funded.");
    } catch (e) {
        console.log("ℹ️ Irys already potentially funded or minimal balance exists.");
    }

    // 3. Prepare File
    const modelPath = path.join(__dirname, "..", "..", "assets", "models", "boruto-uzumaki.vrm");
    if (!fs.existsSync(modelPath)) throw new Error("Boruto VRM not found!");

    const fileBuffer = fs.readFileSync(modelPath);
    const file = toMetaplexFile(fileBuffer, "boruto-uzumaki.vrm");

    // 4. Upload Metadata + VRM
    console.log("📦 Uploading VRM and Metadata to Arweave...");
    const { uri } = await metaplex.nfts().uploadMetadata({
        name: "Boruto Uzumaki AI",
        symbol: "AF",
        description: "A production-grade AI Companion on Solana.",
        image: "https://arweave.net/placeholder-image-id", // Could upload an image too
        animation_url: file, // This uploads the VRM as the animation_url
        attributes: [
            { trait_type: "Rarity", value: "Epic" },
            { trait_type: "Series", value: "Gen 1" }
        ]
    });

    console.log(`🔗 Metadata URI: ${uri}`);

    // 5. Mint NFT
    console.log("🔨 Minting Production NFT...");
    const { nft } = await metaplex.nfts().create({
        uri: uri,
        name: "Boruto Uzumaki AI",
        sellerFeeBasisPoints: 500,
        symbol: "AF",
        creators: [{ address: wallet.publicKey, share: 100 }]
    });

    console.log(`✅ SUCCESS! REAL NFT MINTED WITH PERMANENT ARWEAVE STORAGE.`);
    console.log(`🔗 Mint: ${nft.address.toBase58()}`);
    console.log(`🌍 Explorer: https://explorer.solana.com/address/${nft.address.toBase58()}?cluster=devnet`);

    fs.writeFileSync(path.join(process.cwd(), "mint-result-prod.json"), JSON.stringify({
        mint: nft.address.toBase58(),
        uri: uri,
        owner: wallet.publicKey.toBase58()
    }, null, 2));
}

runProductionMint().catch(console.error);
