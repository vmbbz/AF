'use client';

import { useState } from 'react';
import VRMViewer from '../components/VRMViewer';
import { Connection, PublicKey } from '@solana/web3.js';

export default function Home() {
  const [uri, setUri] = useState('');

  const handleSearch = async () => {
    // Call backend API for agent crawl
    try {
      const res = await fetch('/api/marketplace', { method: 'POST', body: JSON.stringify({ query: 'cyberpunk' }) });
      const data = await res.json();
      setUri(data[0].uri);  // Display first result
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <h1 className="text-3xl font-bold">AvatarForge Marketplace</h1>
      <button onClick={handleSearch} className="bg-blue-500 text-white p-2">Search Avatars</button>
      {uri && <VRMViewer uri={uri} />}
    </div>
  );
}
