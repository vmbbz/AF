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

                        // 🔍 Metadata Source Resolution (Metaplex First)
                        if (nftJson) {
                            console.log(`💎 [METADATA_LOADED] ${nft.name} (${mintAddr}) from Metaplex Storage`);
                        } else if (metadata.uri && !metadata.uri.includes('placeholder')) {
                            // Only recover if Metaplex failed but a valid URI exists
                            console.log(`📡 [RECOVERY] Metaplex missing JSON for ${nft.name}. Fetching raw: ${metadata.uri}`);
                            try {
                                const fetchUri = metadata.uri.replace('arweave.net', 'devnet.irys.xyz');
                                const resp = await fetch(fetchUri);
                                if (resp.ok) {
                                    nftJson = await resp.json();
                                    console.log(`✨ [RECOVERY_SUCCESS] ${nft.name} data restored via Arweave Direct.`);
                                }
                            } catch (e: any) {
                                if (!mintAddr.startsWith("Fo7c")) {
                                    console.error(`💀 [RECOVERY_FAILED] ${nft.name}: ${e.message}`);
                                }
                            }
                        }

                        if (!nftJson) {
                            console.warn(`⚠️ [DATA_GAP] ${nft.name} (${mintAddr}) has NO metadata. Manual audit required.`);
                        }

                        const activeNodes = (nftJson?.attributes as any[] || []).filter(
                            (a: any) => a.trait_type === "Equipped To"
                        ).length;

                        let usageCount = 0;
                        let revenue = 0;
                        let isFractionalized = false;

                        try {
                            const progIdString = import.meta.env.VITE_PROGRAM_ID || "xWuM3RKL9EaLBgcwrpaXAVntcADjw59XrqxGoFWdcgj";
                            const [avatarPda] = PublicKey.findProgramAddressSync(
                                [(window as any).Buffer.from("avatar"), nft.mint.address.toBuffer()],
                                new PublicKey(progIdString)
                            );

                            console.log(`📡 [STATE_LOOKUP] Searching PDA: ${avatarPda.toBase58()} for Program: ${progIdString}`);

                            const accountInfo = await connection.getAccountInfo(avatarPda).catch(() => null);
                            if (accountInfo) {
                                console.log(`✅ [STATE_FOUND] Verified On-Chain Account for ${nft.name}`);
                                const data = accountInfo.data;
                                const uriLen = data.readUInt32LE(8 + 32 + 32);
                                const usageOffset = 8 + 32 + 32 + 4 + uriLen;
                                usageCount = Number(data.readBigUInt64LE(usageOffset));
                                revenue = Number(data.readBigUInt64LE(usageOffset + 8)) / 1e9;
                                isFractionalized = data[usageOffset + 16] === 1;
                            } else {
                                console.warn(`⚠️ [STATE_MISSING] No Avatar Account found at PDA for ${nft.name}`);
                            }
                        } catch (err) {
                            console.warn(`💀 [STATE_ERROR] PDA resolution failed for ${nft.name}:`, err);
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
            <div className="max-w-7xl mx-auto space-y-16">
                <header className="flex justify-between items-end border-b border-white/5 pb-10">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="text-[10px] text-primary-accent font-black tracking-[0.3em] uppercase">Autonomous Identity Protocol // ALPHA</div>
                            <span className="w-1.5 h-1.5 rounded-full bg-primary-accent/30 animate-pulse"></span>
                        </div>
                        <h1 className="text-6xl font-black tracking-tighter leading-none">
                            AVATAR<span className="text-primary-accent">FORGE</span>
                        </h1>
                        <p className="text-white/40 text-xl font-medium tracking-tight">On-Chain VRM Liquidity & Management Infrastructure</p>
                    </div>

                    <div className="flex flex-col items-end gap-6">
                        <div className="flex gap-4">
                            <button className="bg-white/5 hover:bg-white/10 px-8 py-4 rounded-xl border border-white/10 text-xs font-black tracking-widest transition-all">
                                PORTFOLIO
                            </button>
                            <button className="bg-primary-accent hover:bg-primary-accent/80 text-black px-8 py-4 rounded-xl text-xs font-black tracking-widest transition-all shadow-[0_0_30px_rgba(0,194,255,0.4)]">
                                CONNECT WALLET
                            </button>
                        </div>
                        <div className="px-4 py-1.5 bg-white/5 rounded-full border border-white/5">
                            <div className="text-[10px] text-white/30 font-black tracking-[0.1em] uppercase">
                                SOLANA GRAVEYARD HACKATHON // FEB 2026
                            </div>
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
