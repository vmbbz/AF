import * as dotenv from 'dotenv';
import { Connection, Keypair, PublicKey } from '@solana/web3.js';
import { crawlBot } from './agents/crawlBot';
import { paymentAgent } from './agents/paymentAgent';
import * as bundlr from '@bundlr-network/client';
import express from 'express';

dotenv.config();

const connection = new Connection(process.env.SOLANA_RPC_URL!, 'confirmed');
const secretKey = new Uint8Array(JSON.parse(process.env.PRIVATE_KEY || "[]"));
const bundlrClient = new bundlr.default(
  process.env.BUNDLR_NODE!,
  'solana',
  secretKey, // Pass secretKey directly to Bundlr
  { providerUrl: process.env.SOLANA_RPC_URL }
);

// Server setup (e.g., Express for API)
const app = express();
app.use(express.json());

app.post('/upload-vrm', async (req, res) => {
  try {
    const { vrmData } = req.body;  // Base64 or buffer
    const tx = await bundlrClient.upload(vrmData);
    res.json({ uri: `https://arweave.net/${tx.id}` });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || error });
  }
});

// Integrate agents
app.post('/agent-action', async (req, res) => {
  const { action, query, fromWallet, toWallet, amount } = req.body;
  try {
    if (action === 'crawl') {
      const programId = new PublicKey(process.env.PROGRAM_ID || "11111111111111111111111111111111");
      const results = await crawlBot(query, connection, programId);
      res.json(results);
    } else if (action === 'pay') {
      const txId = await paymentAgent(connection, new PublicKey(fromWallet), new PublicKey(toWallet), amount);
      res.json({ txId });
    }
  } catch (error: any) {
    res.status(500).json({ error: 'Agent failed: ' + (error?.message || error) });
  }
});

app.listen(3001, () => console.log('Backend running on port 3001'));
