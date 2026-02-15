const { Keypair, Connection, LAMPORTS_PER_SOL, clusterApiUrl } = require("@solana/web3.js");
const fs = require("fs");
const path = require("path");

async function createWallet() {
    console.log("🛠️ Generating new Solana keypair...");
    const keypair = Keypair.generate();
    const secretKey = Array.from(keypair.secretKey);
    const publicKey = keypair.publicKey.toBase58();

    console.log(`✅ Public Key: ${publicKey}`);

    const walletPath = path.join(process.cwd(), "test-wallet.json");
    fs.writeFileSync(walletPath, JSON.stringify(secretKey));
    console.log(`💾 Keypair saved to: ${walletPath}`);

    const connection = new Connection(clusterApiUrl("devnet"), "confirmed");

    console.log("🪂 Requesting airdrop (2 SOL)...");
    try {
        const signature = await connection.requestAirdrop(keypair.publicKey, 2 * LAMPORTS_PER_SOL);
        const latestBlockhash = await connection.getLatestBlockhash();
        await connection.confirmTransaction({
            blockhash: latestBlockhash.blockhash,
            lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
            signature: signature,
        });
        console.log("✅ Airdrop successful!");

        const balance = await connection.getBalance(keypair.publicKey);
        console.log(`💰 Current Balance: ${balance / LAMPORTS_PER_SOL} SOL`);
    } catch (err) {
        console.error("❌ Airdrop failed. Devnet might be unstable or rate-limited.");
        console.error(err);
    }

    // Create a markdown summary for the user
    const infoPath = path.join(process.cwd(), "wallet-info.md");
    const infoContent = `# 🔑 Testing Wallet Info\n\n- **Public Key**: \`${publicKey}\`\n- **Network**: Devnet\n- **Keypair File**: \`test-wallet.json\`\n\n> [!IMPORTANT]\n> Use this wallet for your 25-model batch drops and testing. The keypair file is located in the same directory as this file.\n`;
    fs.writeFileSync(infoPath, infoContent);
    console.log(`📝 Wallet info saved to: ${infoPath}`);
}

createWallet();
