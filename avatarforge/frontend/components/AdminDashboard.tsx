'use client';

import React, { useState } from 'react';
import '../styles/epic-theme.css';

export default function AdminDashboard() {
    const [collectionName, setCollectionName] = useState('Epic Droplets');
    const [isMinting, setIsMinting] = useState(false);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        // Pseudo-logic for file handling
        console.log('Files selected:', e.target.files);
    };

    const triggerMintCollection = async () => {
        setIsMinting(true);
        // Anchor call would go here
        setTimeout(() => setIsMinting(false), 2000);
    };

    return (
        <div className="admin-container p-8" style={{ background: 'var(--surface-gradient)', minHeight: '100vh' }}>
            <h1 className="text-4xl font-bold mb-8 text-white">Creator Studio</h1>
            
            <div className="bento-grid">
                {/* Drop Management */}
                <div className="bento-item col-span-2 row-span-2 epic-card">
                    <h2 className="text-xl font-bold mb-4">Collection Drop</h2>
                    <input 
                        type="text" 
                        value={collectionName} 
                        onChange={(e) => setCollectionName(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded p-2 mb-4 w-full"
                    />
                    <div className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center hover:border-primary-accent transition-colors">
                        <input type="file" multiple onChange={handleFileUpload} className="hidden" id="file-drop" />
                        <label htmlFor="file-drop" className="cursor-pointer">
                            <span className="icon text-4xl block mb-2">cloud_upload</span>
                            <p>Drop 25 .vrm / .vrma files here</p>
                        </label>
                    </div>
                </div>

                {/* Minting Controller */}
                <div className="bento-item epic-card text-center flex flex-col justify-center">
                    <h3 className="stat-label">Production Status</h3>
                    <div className="stat-value my-2">{isMinting ? 'MINTING...' : 'READY'}</div>
                    <button 
                        onClick={triggerMintCollection}
                        disabled={isMinting}
                        className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2 rounded-full font-bold hover:scale-105 transition-transform"
                    >
                        MINT COLLECTION
                    </button>
                </div>

                {/* Treasury View */}
                <div className="bento-item epic-card">
                    <h3 className="stat-label">Total Treasury</h3>
                    <div className="stat-value">12,540.20 USDC</div>
                    <p className="text-xs text-white/40 mt-2">Secondary royalties: 5%</p>
                </div>

                {/* Quick Stats */}
                <div className="bento-item epic-card">
                    <h3 className="stat-label">Unique Holders</h3>
                    <div className="stat-value">1,402</div>
                </div>

                <div className="bento-item epic-card">
                    <h3 className="stat-label">Total Usage</h3>
                    <div className="stat-value">45,901</div>
                </div>
            </div>
        </div>
    );
}
