import { NextResponse } from 'next/server';
import { Connection, PublicKey } from '@solana/web3.js';

// Placeholder for crawlBot - in production would import from backend
async function crawlBot(query: string, connection: Connection, programId: PublicKey) {
  // Placeholder implementation
  return JSON.stringify([{ uri: "https://example.com/avatar.vrm", owner: "11111111111111111111111111111111" }]);
}

export async function POST(request: Request) {
  const { query } = await request.json();
  if (!query) {
    return NextResponse.json({ error: 'Missing query' }, { status: 400 });
  }

  try {
    const connection = new Connection(process.env.SOLANA_RPC_URL!);
    const programId = new PublicKey('11111111111111111111111111111111');
    const results = await crawlBot(query, connection, programId);
    return NextResponse.json(JSON.parse(results));
  } catch (error: any) {
    return NextResponse.json({ error: `Search failed: ${error?.message || error}` }, { status: 500 });
  }
}
