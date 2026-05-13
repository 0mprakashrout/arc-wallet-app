'use client';

import { usePublicClient } from 'wagmi';
import { useState, useEffect } from 'react';
import { Wifi, Zap, Clock, Box } from 'lucide-react';

export function NetworkInfo() {
  const publicClient = usePublicClient();
  const [blockNumber, setBlockNumber] = useState<string>('—');
  const [gasPrice, setGasPrice] = useState<string>('—');
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!publicClient) return;
    const fetchInfo = async () => {
      try {
        const [block, gas] = await Promise.all([
          publicClient.getBlockNumber(),
          publicClient.getGasPrice(),
        ]);
        setBlockNumber(Number(block).toLocaleString());
        // Gas is in wei (USDC has 18 decimals natively for gas)
        const gasMicro = Number(gas) / 1e12; // convert to micro-USDC display
        setGasPrice(`${gasMicro.toFixed(4)} μUSDC`);
        setIsLive(true);
      } catch {
        setIsLive(false);
      }
    };
    fetchInfo();
    const interval = setInterval(fetchInfo, 5000);
    return () => clearInterval(interval);
  }, [publicClient]);

  const stats = [
    { label: 'Chain ID', value: '5042002', icon: <Zap size={12} /> },
    { label: 'Latest Block', value: blockNumber, icon: <Box size={12} /> },
    { label: 'Gas Price', value: gasPrice, icon: <Clock size={12} /> },
    { label: 'Finality', value: '<1 second', icon: <Wifi size={12} /> },
  ];

  return (
    <div className="arc-card p-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-display text-xs font-bold text-arc-text-dim uppercase tracking-widest">Network Status</h4>
        <div className="flex items-center gap-1.5">
          <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-arc-green animate-pulse' : 'bg-arc-muted'}`} />
          <span className="text-xs font-mono text-arc-muted">{isLive ? 'Live' : 'Connecting'}</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="bg-arc-bg/50 rounded-xl p-3 border border-arc-border/50">
            <div className="flex items-center gap-1 text-arc-muted mb-1">
              {s.icon}
              <span className="text-xs font-mono">{s.label}</span>
            </div>
            <p className="font-mono text-xs font-bold text-arc-accent truncate">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href="https://testnet.arcscan.app"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono text-arc-accent/70 hover:text-arc-accent transition-colors"
        >
          ArcScan Explorer →
        </a>
        <span className="text-arc-border">·</span>
        <a
          href="https://faucet.circle.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono text-arc-gold/70 hover:text-arc-gold transition-colors"
        >
          USDC Faucet →
        </a>
        <span className="text-arc-border">·</span>
        <a
          href="https://docs.arc.network"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono text-arc-text-dim/70 hover:text-arc-text transition-colors"
        >
          Docs →
        </a>
      </div>
    </div>
  );
}
