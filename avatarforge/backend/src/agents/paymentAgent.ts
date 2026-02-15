import { Connection, PublicKey, SystemProgram, Transaction, Keypair } from '@solana/web3.js';
import { logError } from '../utils';

export async function paymentAgent(connection: Connection, fromWallet: PublicKey, to: PublicKey, amount: number) {
  // For now, use a simple keypair - in production this would use Turnkey
  const keypair = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(process.env.PRIVATE_KEY || "[]")));

  const tx = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: fromWallet,
      toPubkey: to,
      lamports: amount * 1e9,  // Convert SOL to lamports
    })
  );

  try {
    const recentBlockhash = await connection.getLatestBlockhash();
    tx.recentBlockhash = recentBlockhash.blockhash;
    tx.sign(keypair);
    const txId = await connection.sendRawTransaction(tx.serialize());
    await connection.confirmTransaction(txId);
    return txId;
  } catch (error: any) {
    logError(error);
    throw new Error(`Payment failed: ${error?.message || error}`);
  }
}
