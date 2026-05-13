'use client';

import { useState, useCallback } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import { BalancePanel } from '@/components/BalancePanel';
import { SendPanel } from '@/components/SendPanel';
import { TxHistory } from '@/components/TxHistory';
import { NetworkInfo } from '@/components/NetworkInfo';
import { ToastContainer, ToastData } from '@/components/Toast';
import { Wallet, Send, History, LayoutDashboard } from 'lucide-react';

type Tab = 'dashboard' | 'send' | 'history';

export default function HomePage() {
  const { address, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [txRefreshTrigger, setTxRefreshTrigger] = useState(0);

  const addToast = useCallback((toast: Omit<ToastData, 'id'>) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleSendSuccess = useCallback((txHash: string, msg: string) => {
    addToast({ type: 'success', message: msg, txHash });
    setTxRefreshTrigger((n) => n + 1);
    setTimeout(() => setActiveTab('history'), 1200);
  }, [addToast]);

  const handleSendError = useCallback((msg: string) => {
    addToast({ type: 'error', message: msg });
  }, [addToast]);

  const handleSendPending = useCallback((msg: string) => {
    addToast({ type: 'pending', message: msg, duration: 10000 });
  }, [addToast]);

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={14} /> },
    { id: 'send', label: 'Send', icon: <Send size={14} /> },
    { id: 'history', label: 'History', icon: <History size={14} /> },
  ];

  return (
    <div className="min-h-screen" style={{ position: 'relative', zIndex: 1 }}>
      {/* Header */}
      <header className="border-b border-arc-border/50 backdrop-blur-sm sticky top-0 z-40" style={{ background: 'rgba(10,12,16,0.9)' }}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-arc-accent to-arc-accent-dim flex items-center justify-center shadow-lg" style={{ boxShadow: '0 0 20px rgba(0,229,204,0.3)' }}>
              <span className="text-arc-bg font-display font-black text-sm">◈</span>
            </div>
            <div>
              <h1 className="font-display font-bold text-sm text-arc-text tracking-wider">ARC WALLET</h1>
              <div className="flex items-center gap-1.5">
                <span className="arc-badge arc-badge-testnet text-xs">TESTNET</span>
                <span className="arc-badge arc-badge-live text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-arc-green" />
                  LIVE
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isConnected && address && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-arc-surface border border-arc-border">
                <Wallet size={12} className="text-arc-accent" />
                <span className="font-mono text-xs text-arc-text-dim">
                  {address.slice(0, 6)}…{address.slice(-4)}
                </span>
              </div>
            )}
            <ConnectButton
              label="Connect Wallet"
              accountStatus="avatar"
              chainStatus="icon"
              showBalance={false}
            />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Welcome banner */}
        {!isConnected && (
          <div className="arc-card p-8 mb-8 text-center animate-in" style={{ borderColor: 'rgba(0,229,204,0.2)', background: 'linear-gradient(135deg, rgba(0,229,204,0.04) 0%, transparent 100%)' }}>
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-arc-accent/20 to-arc-accent/5 border border-arc-accent/20 flex items-center justify-center mx-auto mb-6" style={{ boxShadow: '0 0 40px rgba(0,229,204,0.1)' }}>
              <span className="text-4xl">◈</span>
            </div>
            <h2 className="font-display text-2xl font-black text-arc-text mb-3 tracking-wider">
              ARC TESTNET WALLET
            </h2>
            <p className="text-arc-text-dim max-w-md mx-auto text-sm font-mono mb-6 leading-relaxed">
              The stablecoin-native Layer-1. Send USDC & EURC, track balances, explore transactions — all with sub-second finality.
            </p>
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              {[
                ['USDC as Gas', '💰'],
                ['<1s Finality', '⚡'],
                ['EVM Compatible', '🔧'],
                ['Post-Quantum Secure', '🔐'],
              ].map(([label, icon]) => (
                <div key={label} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-arc-surface border border-arc-border">
                  <span>{icon}</span>
                  <span className="text-xs font-mono text-arc-text-dim">{label}</span>
                </div>
              ))}
            </div>
            <ConnectButton label="Connect Wallet to Get Started" />
          </div>
        )}

        {/* Grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: tabs + main panel */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {/* Tab bar */}
            <div className="flex gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`arc-tab flex items-center gap-1.5 ${activeTab === tab.id ? 'arc-tab-active' : ''}`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="arc-card p-6">
              {activeTab === 'dashboard' && <BalancePanel onRefresh={() => setTxRefreshTrigger((n) => n + 1)} />}
              {activeTab === 'send' && (
                <SendPanel
                  onSuccess={handleSendSuccess}
                  onError={handleSendError}
                  onPending={handleSendPending}
                />
              )}
              {activeTab === 'history' && <TxHistory refreshTrigger={txRefreshTrigger} />}
            </div>
          </div>

          {/* Right sidebar */}
          <div className="flex flex-col gap-4">
            <NetworkInfo />

            {/* Quick actions */}
            <div className="arc-card p-4">
              <h4 className="font-display text-xs font-bold text-arc-text-dim uppercase tracking-widest mb-3">Quick Actions</h4>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setActiveTab('send')}
                  className="arc-btn-primary text-xs py-2.5 flex items-center justify-center gap-2"
                >
                  <Send size={13} />
                  Send Tokens
                </button>
                <a
                  href="https://faucet.circle.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="arc-btn-secondary text-xs py-2.5 text-center flex items-center justify-center gap-2"
                >
                  💧 Get Testnet USDC
                </a>
                <a
                  href="https://testnet.arcscan.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="arc-btn-secondary text-xs py-2.5 text-center flex items-center justify-center gap-2"
                >
                  🔍 ArcScan Explorer
                </a>
              </div>
            </div>

            {/* Arc chain facts */}
            <div className="arc-card p-4">
              <h4 className="font-display text-xs font-bold text-arc-text-dim uppercase tracking-widest mb-3">Arc Network Facts</h4>
              <div className="flex flex-col gap-2">
                {[
                  ['Consensus', 'Malachite BFT'],
                  ['Block Time', '~0.48s'],
                  ['Gas Token', 'USDC (18 dec)'],
                  ['ERC-20 USDC', '6 decimals'],
                  ['EVM Fork', 'Prague'],
                  ['Validator', 'Permissioned'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between items-center py-1 border-b border-arc-border/30 last:border-0">
                    <span className="text-xs font-mono text-arc-muted">{k}</span>
                    <span className="text-xs font-mono text-arc-text font-bold">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-arc-border/30 mt-12 py-6">
        <div className="max-w-6xl mx-auto px-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-arc-muted text-xs font-mono">
            Built on <span className="text-arc-accent">Arc Testnet</span> · Powered by Circle&apos;s App Kit
          </p>
          <div className="flex gap-4">
            <a href="https://docs.arc.network" target="_blank" rel="noopener noreferrer" className="text-arc-muted hover:text-arc-text text-xs font-mono transition-colors">Docs</a>
            <a href="https://testnet.arcscan.app" target="_blank" rel="noopener noreferrer" className="text-arc-muted hover:text-arc-text text-xs font-mono transition-colors">Explorer</a>
            <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer" className="text-arc-muted hover:text-arc-text text-xs font-mono transition-colors">Faucet</a>
          </div>
        </div>
      </footer>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
