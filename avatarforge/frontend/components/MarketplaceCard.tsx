'use client';

import React, { useState } from 'react';
import '../styles/epic-theme.css';
// import { Avatar } from './Avatar'; // Assuming local reuse of aiDreams component

interface MarketplaceCardProps {
    name: string;
    vrmUrl: string;
    usageCount: number;
    revenue: number;
    rarity: 'Common' | 'Rare' | 'Epic' | 'Mythic';
    owners: number;
}

export default function MarketplaceCard({
    name,
    vrmUrl,
    usageCount,
    revenue,
    rarity,
    owners
}: MarketplaceCardProps) {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div
            className="epic-card w-full max-w-sm group"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Rarity Badge */}
            <div className="absolute top-4 right-4 z-10">
                <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-tighter ${rarity === 'Mythic' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/50' : 'bg-primary-accent/20 text-primary-accent border border-primary-accent/50'
                    }`}>
                    {rarity}
                </span>
            </div>

            {/* 3D Visual Hub */}
            <div className="relative aspect-square rounded-2xl overflow-hidden mb-6 bg-gradient-to-b from-white/5 to-black/20">
                <div className={`absolute inset-0 transition-opacity duration-700 ${isHovered ? 'opacity-100' : 'opacity-80'}`}>
                    {/* 
                        In a real implementation, we'd use the ported Avatar component here:
                        <Avatar modelUrl={vrmUrl} gesture={isHovered ? 'greeting' : 'idle'} />
                    */}
                    <div className="w-full h-full flex items-center justify-center text-white/20 italic">
                        [ 3D Render: {name} ]
                    </div>
                </div>

                {/* Glow Effect */}
                <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-primary-accent/30 blur-[80px] rounded-full group-hover:bg-primary-accent/50 transition-all duration-1000"></div>
            </div>

            {/* Metadata Info */}
            <div className="space-y-4">
                <div>
                    <h3 className="text-2xl font-bold tracking-tight text-white mb-1">{name}</h3>
                    <div className="flex items-center gap-2 text-xs text-white/50">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                        Status: Prime Wearable
                    </div>
                </div>

                {/* Stat Grid (Bento Style) */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bento-item">
                        <div className="stat-label">Total Usage</div>
                        <div className="stat-value text-lg">{usageCount.toLocaleString()}</div>
                    </div>
                    <div className="bento-item">
                        <div className="stat-label">Revenue (USDC)</div>
                        <div className="stat-value text-lg">{revenue.toLocaleString()}</div>
                    </div>
                    <div className="bento-item">
                        <div className="stat-label">Shared Owners</div>
                        <div className="stat-value text-lg">{owners}</div>
                    </div>
                    <div className="bento-item border-primary-accent/20">
                        <div className="stat-label">Market Value</div>
                        <div className="stat-value text-lg">---</div>
                    </div>
                </div>

                <button className="w-full bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold py-3 rounded-xl transition-all active:scale-95">
                    VIEW DETAILS
                </button>
            </div>
        </div>
    );
}
