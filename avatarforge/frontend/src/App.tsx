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
                console.log(`🔍 [DISCOVERY] Found ${nfts.length} NFTs for Creator ${creatorAddress.toBase58()}:`,
                    nfts.map(n => ({ name: n.name, mint: (n as any).mintAddress?.toBase58() })));

                const results = await Promise.all(nfts.map(async (metadata: any) => {
                    try {
                        const mintAddr = (metadata as any).mintAddress?.toBase58() || "Unknown Mint";
                        console.log(`📦 [PIPELINE] Processing NFT: ${metadata.name} (${mintAddr}) from URI: ${metadata.uri}`);

                        const nft = await metaplex.nfts().load({ metadata }).catch(() => null);
                        if (!nft || !nft.mint || !nft.mint.address) return null;

                        let nftJson = nft.json;

                        // Metadata Recovery Logic (Metaplex sometimes fails to fetch JSON automatically)
                        if (!nftJson && metadata.uri) {
                            console.log(`📡 [DIAGNOSTIC] ${nft.name} has no local JSON. Attempting fetch from: ${metadata.uri}`);
                            try {
                                const fetchUri = metadata.uri.replace('arweave.net', 'devnet.irys.xyz');
                                const resp = await fetch(fetchUri);
                                if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
                                nftJson = await resp.json();
                                console.log(`✅ [RECOVERY] Success for ${nft.name}:`, nftJson);
                            } catch (e: any) {
                                console.error(`💀 [FAILURE] Recovery failed for ${nft.name}. Error: ${e.message}`);
                            }
                        }

                        // Debug: Final state of metadata
                        if (!nftJson) {
                            console.error(`❌ [CRITICAL] ${nft.name} metadata is still NULL after recovery attempt.`);
                        }

                        const activeNodes = (nftJson?.attributes as any[] || []).filter(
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

                        let vrmUrl = (nftJson as any)?.animation_url || (nftJson as any)?.image || "";

                        // Standardize Irys Gateway Resolution
                        if (vrmUrl && typeof vrmUrl === 'string' && vrmUrl.includes('arweave.net')) {
                            vrmUrl = vrmUrl.replace('arweave.net', 'devnet.irys.xyz');
                        }

                        console.log(`🎬 [RENDER] ${nft.name} final URI: ${vrmUrl || "EMPTY"}`);

                        return {
                            name: nft.name || "Unknown Avatar",
                            vrmUrl: vrmUrl,
                            mintAddress: mintAddr,
                            usageCount: usageCount || 0,
                            revenue: revenue || 0,
                            activeNodes: activeNodes || 0,
                            rarity: (nftJson as any)?.attributes?.find((a: any) => a.trait_type === "Rarity")?.value || "Common",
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
                <header className="flex justify-between items-start border-b border-white/5 pb-8 relative">
                    <div className="flex gap-6 items-center">
                        {/* Circus Mask Logo */}
                        <div className="w-16 h-16 bg-gradient-to-br from-[#14F195] via-[#4801FF] to-[#9945FF] rounded-2xl flex items-center justify-center p-3 shadow-[0_0_30px_rgba(72,1,255,0.3)]">
                            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
                                <path d="M12 2a10 10 0 0 0-10 10c0 5.522 4.478 10 10 10s10-4.478 10-10A10 10 0 0 0 12 2Z" />
                                <path d="M12 18a6 6 0 0 0 0-12 6 6 0 0 0 0 12Z" />
                                <path d="M8 11v1" />
                                <path d="M16 11v1" />
                                <path d="M10 15h4" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-5xl font-black tracking-tighter leading-none mb-1">
                                SOLANA <span className="bg-gradient-to-r from-[#14F195] via-[#4801FF] to-[#9945FF] bg-clip-text text-transparent">FORGE</span>
                            </h1>
                            <div className="flex items-center gap-4">
                                <p className="text-white/40 font-medium tracking-wide flex items-center gap-2">
                                    Autonomous Identity Infrastructure
                                    <span className="w-1 h-1 rounded-full bg-white/20"></span>
                                    <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded border border-white/10 uppercase tracking-widest text-primary-accent">
                                        Protocol Active // 2026
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                        <div className="flex gap-3">
                            <button className="bg-white/5 hover:bg-white/10 px-5 py-2.5 rounded-lg border border-white/10 text-xs font-black tracking-widest transition-all">
                                PORTFOLIO
                            </button>
                            <button className="bg-primary-accent hover:bg-primary-accent/80 text-black px-5 py-2.5 rounded-lg text-xs font-black tracking-widest transition-all shadow-[0_0_20px_rgba(0,194,255,0.3)]">
                                CONNECT WALLET
                            </button>
                        </div>
                        <div className="text-[10px] text-white/30 font-bold tracking-widest uppercase">
                            SOLANA GRAVEYARD HACKATHON // 12-18 FEB 2026
                        </div>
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
