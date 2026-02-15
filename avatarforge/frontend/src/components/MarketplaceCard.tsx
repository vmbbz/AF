import React, { useState } from 'react';
import '../styles/epic-theme.css';
import VRMViewer from './VRMViewer';

interface MarketplaceCardProps {
    name: string;
    vrmUrl: string;
    usageCount: number;
    revenue: number;
    rarity: 'Common' | 'Rare' | 'Epic' | 'Mythic';
    owners: number;
    activeNodes: number;
    isFractionalized?: boolean;
    yieldEarned?: number;
    mintAddress: string;
}

export default function MarketplaceCard({
    name,
    vrmUrl,
    usageCount,
    revenue,
    rarity,
    owners,
    activeNodes,
    isFractionalized = false,
    yieldEarned = 0,
    mintAddress: mintAddressStr
}: MarketplaceCardProps) {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div
            className="epic-card w-full max-w-sm group"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Astra-01 Premium Badges */}
            <div className="absolute top-6 left-6 z-20 flex flex-col gap-2">
                <div className="verified-badge">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                    VERIFIED
                </div>
                {isFractionalized && (
                    <div className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase">
                        Vaulted
                    </div>
                )}
            </div>

            <div className="absolute top-6 right-6 z-20">
                <span className={`text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-widest ${rarity === 'Mythic' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30' : 'bg-primary-accent/10 text-primary-accent border border-primary-accent/30'
                    }`}>
                    {rarity}
                </span>
            </div>

            {/* Premium 3D Visual Hub */}
            <div className="relative aspect-[4/5] rounded-[24px] overflow-hidden mb-6 bg-gradient-to-b from-white/2 to-black/40 border border-white/5">
                <div className="absolute inset-0 z-10">
                    <VRMViewer uri={vrmUrl} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#05050A] via-transparent to-transparent z-15 pointer-events-none"></div>

                {/* Visual Flair */}
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-primary-accent/20 blur-[60px] rounded-full group-hover:bg-primary-accent/40 transition-all duration-1000"></div>
            </div>

            {/* Metadata Info */}
            <div className="space-y-5 px-1 pb-2">
                <div>
                    <h3 className="text-2xl font-black tracking-tight text-white mb-2 font-['Outfit']">{name}</h3>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-medium text-white/40">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(0,194,255,0.8)]"></span>
                            PROTOCOL ACTIVE
                        </div>
                        {yieldEarned > 0 && (
                            <div className="text-[11px] text-cyan-400 font-black tabular-nums">
                                +{yieldEarned.toFixed(2)} SOL YIELD
                            </div>
                        )}
                    </div>
                </div>

                {/* Stat Grid (Bento Style) */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bento-item">
                        <div className="stat-label">Lifetime Revenue</div>
                        <div className="stat-value">${revenue.toLocaleString()}</div>
                    </div>
                    <div className="bento-item">
                        <div className="stat-label">Active Nodes</div>
                        <div className="stat-value">{activeNodes.toString().padStart(2, '0')}</div>
                    </div>
                    <div className="bento-item">
                        <div className="stat-label">Ownership</div>
                        <div className="stat-value text-base">{isFractionalized ? 'FRACTIONAL' : 'FULL CUSTODY'}</div>
                    </div>
                    <div className="bento-item">
                        <div className="stat-label">Engagements</div>
                        <div className="stat-value">{usageCount.toLocaleString()}</div>
                    </div>
                </div>

                <div className="pt-4 border-t border-white/5 space-y-3">
                    <div className="flex gap-2">
                        <input
                            id={`site-id-${name}`}
                            type="text"
                            placeholder="Site ID"
                            className="bg-white/5 border border-white/10 rounded-lg p-2 text-xs flex-1 focus:border-primary-accent outline-none"
                        />
                        <button
                            onClick={async () => {
                                const siteId = (document.getElementById(`site-id-${name}`) as HTMLInputElement).value;
                                if (!siteId) return alert("Please enter a Site ID");

                                if (!(window as any).solana) return alert("Solana wallet (Phantom) not found!");

                                console.log(`🚀 Equipping ${name} to ${siteId}...`);
                                try {
                                    // 1. Ensure Wallet is Connected FIRST
                                    const wallet = (window as any).solana;
                                    if (!wallet || !wallet.publicKey) {
                                        await wallet?.connect();
                                    }

                                    const { Connection, clusterApiUrl, PublicKey } = await import('@solana/web3.js');
                                    const { Metaplex, walletAdapterIdentity, irysStorage } = await import('@metaplex-foundation/js');
                                    const { Buffer } = await import('buffer');

                                    const connection = new Connection(clusterApiUrl('devnet'), 'confirmed');

                                    // 2. Setup Metaplex with Connected Wallet
                                    const metaplex = Metaplex.make(connection).use(walletAdapterIdentity(wallet));

                                    const mintAddress = new PublicKey(mintAddressStr);
                                    const nft = await metaplex.nfts().findByMint({ mintAddress });

                                    const currentAttributes = nft.json?.attributes || [];
                                    const exists = (currentAttributes as any[]).some((a: any) => a.trait_type === "Equipped To" && a.value === siteId);
                                    if (exists) return alert(`This NFT is already equipped to ${siteId}.`);

                                    const updatedAttributes = [...(currentAttributes as any[]), { trait_type: "Equipped To", value: siteId }];

                                    // 3. Re-upload to Arweave
                                    metaplex.use(irysStorage({
                                        address: "https://devnet.irys.xyz",
                                        providerUrl: clusterApiUrl("devnet")
                                    }));

                                    const { uri: newUri } = await metaplex.nfts().uploadMetadata({
                                        ...nft.json,
                                        attributes: updatedAttributes
                                    });

                                    await metaplex.nfts().update({ nftOrSft: nft, uri: newUri });
                                    alert(`Successfully linked ${name} to ${siteId} on-chain!`);
                                } catch (e: any) {
                                    console.error(e);
                                    alert(`Failed: ${e.message}`);
                                }
                            }}
                            className="bg-primary-accent hover:bg-primary-accent/80 text-black px-4 py-2 rounded-lg text-xs font-bold transition-all"
                        >
                            EQUIP
                        </button>
                    </div>

                    {/* Tokenomics Actions */}
                    <div className="flex gap-2">
                        {isFractionalized && (
                            <button
                                onClick={() => alert("Claiming Accumulated SOL Yield...")}
                                className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all"
                            >
                                Claim Yield
                            </button>
                        )}
                        <button
                            onClick={() => alert("Fractionalization Workflow Initiated: Splitting into 1,000 Shares...")}
                            className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all"
                        >
                            {isFractionalized ? 'Buy Shares' : 'Fractionalize'}
                        </button>
                    </div>
                </div>

                <button className="w-full bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold py-3 rounded-xl transition-all active:scale-95">
                    REVENUE REPORT
                </button>
            </div>
        </div>
    );
}
