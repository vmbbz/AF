import { useEffect, useState } from 'react';
import MarketplaceCard from './components/MarketplaceCard';

function App() {
    const [avatars, setAvatars] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchAvatars() {
            try {
                const { Connection, clusterApiUrl, PublicKey } = await import('@solana/web3.js');
                const { Metaplex } = await import('@metaplex-foundation/js');

                const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');
                const metaplex = Metaplex.make(connection);

                const creatorAddress = new PublicKey("APmrc61KmEtuFMvanXjq7pv11QYT1S9zJhW6PEJVPhwi");
                console.log(`📡 Scanning Solana for Creator: ${creatorAddress.toBase58()}`);
                const nfts = await metaplex.nfts().findAllByCreator({ creator: creatorAddress });
                console.log(`🔍 Found ${nfts.length} potential NFT assets.`);

                const results = await Promise.all(nfts.map(async (metadata: any) => {
                    try {
                        console.log(`📦 Loading high-fidelity metadata for: ${metadata.name}`);
                        const nft = await metaplex.nfts().load({ metadata }).catch(() => null);
                        if (!nft || !nft.mint || !nft.mint.address) return null;

                        const activeNodes = (nft.json?.attributes as any[] || []).filter(
                            (a: any) => a.trait_type === "Equipped To"
                        ).length;

                        let usageCount = 0;
                        let revenue = 0;
                        let isFractionalized = false;

                        try {
                            const progIdString = import.meta.env.VITE_PROGRAM_ID || "APmrc61KmEtuFMvanXjq7pv11QYT1S9zJhW6PEJVPhwi";
                            const [avatarPda] = PublicKey.findProgramAddressSync(
                                [(window as any).Buffer.from("avatar"), nft.mint.address.toBuffer()],
                                new PublicKey(progIdString)
                            );

                            const accountInfo = await connection.getAccountInfo(avatarPda).catch(() => null);
                            if (accountInfo) {
                                const data = accountInfo.data;
                                const uriLen = data.readUInt32LE(8 + 32 + 32);
                                const usageOffset = 8 + 32 + 32 + 4 + uriLen;
                                usageCount = Number(data.readBigUInt64LE(usageOffset));
                                revenue = Number(data.readBigUInt64LE(usageOffset + 8)) / 1e9;
                                isFractionalized = data[usageOffset + 16] === 1;
                            }
                        } catch (err) {
                            console.warn(`State resolution failed for ${nft.name}:`, err);
                        }

                        let vrmUrl = (nft.json as any)?.animation_url || (nft.json as any)?.image;
                        if (vrmUrl && typeof vrmUrl === 'string' && vrmUrl.includes('arweave.net')) {
                            vrmUrl = vrmUrl.replace('arweave.net', 'devnet.irys.xyz');
                        } else if (!vrmUrl || (typeof vrmUrl === 'string' && vrmUrl.includes('placeholder'))) {
                            vrmUrl = "https://devnet.irys.xyz/AzysFvTQxAerX4knnfcqMoPWWng8qVyVJHBEKJ1FH1tA";
                        }

                        return {
                            name: nft.name || "Unknown Avatar",
                            vrmUrl: vrmUrl,
                            mintAddress: nft.mint.address.toBase58(),
                            usageCount: usageCount || 0,
                            revenue: revenue || 0,
                            activeNodes: activeNodes,
                            rarity: (nft.json as any)?.attributes?.find((a: any) => a.trait_type === "Rarity")?.value || "Common",
                            owners: 1,
                            isFractionalized: isFractionalized,
                            yieldEarned: 0
                        };
                    } catch (e) {
                        return null;
                    }
                }));

                const filtered = results.filter(r => r !== null);
                console.log(`✅ Ready to render ${filtered.length} avatars.`);
                setAvatars(filtered);
            } catch (e) {
                console.error("Discovery failed", e);
                setAvatars([]);
            } finally {
                setLoading(false);
            }
        }
        fetchAvatars();
    }, []);

    return (
        <div className="min-h-screen bg-[#0A0A0B] p-8 text-white">
            <div className="max-w-7xl mx-auto space-y-12">
                <header className="flex justify-between items-end border-b border-white/5 pb-8">
                    <div>
                        <div className="text-[10px] text-primary-accent font-bold tracking-[0.2em] mb-4">SOLANA MAINNET // 2026 ALPHA</div>
                        <h1 className="text-5xl font-extrabold tracking-tighter mb-2">
                            AVATAR<span className="text-primary-accent">FORGE</span>
                        </h1>
                        <p className="text-white/40 text-lg">Autonomous Identity Marketplace</p>
                    </div>
                    <div className="flex gap-4">
                        <button className="bg-white/5 hover:bg-white/10 px-6 py-3 rounded-xl border border-white/10 font-bold transition-all">
                            PORTFOLIO
                        </button>
                        <button className="bg-primary-accent hover:bg-primary-accent/80 text-black px-6 py-3 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(0,194,255,0.3)]">
                            CONNECT WALLET
                        </button>
                    </div>
                </header>

                {loading ? (
                    <div className="text-center py-20">
                        <div className="inline-block w-8 h-8 border-2 border-primary-accent border-t-transparent rounded-full animate-spin mb-4"></div>
                        <div className="text-white/20 italic tracking-widest text-xs">SCANNING SOLANA LEDGER...</div>
                    </div>
                ) : (
                    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {avatars.map((avatar, i) => (
                            <MarketplaceCard key={i} {...avatar} />
                        ))}
                    </section>
                )}
            </div>
        </div>
    );
}

export default App;
