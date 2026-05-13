'use client';

import { useAccount, useReadContracts, useBalance } from 'wagmi';
import { formatUnits } from 'viem';
import { ARC_CONTRACTS, ERC20_ABI, arcTestnet } from '@/lib/arc-config';
import { RefreshCw } from 'lucide-react';

function BalanceCard({
  symbol, name, balance, usdValue, color, isLoading
}: {
  symbol: string; name: string; balance: string; usdValue: string; color: string; isLoading: boolean;
}) {
  return (
    <div className="arc-card p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-mono"
            style={{ background: `${color}22`, color, border: `1px solid ${color}44` }}
          >
            {symbol[0]}
          </div>
          <div>
            <p className="font-mono text-xs text-arc-text-dim">{symbol}</p>
            <p className="text-arc-muted text-xs">{name}</p>
          </div>
        </div>
        <div className="text-right">
          {isLoading ? (
            <div className="h-5 w-20 bg-arc-border rounded animate-pulse" />
          ) : (
            <>
              <p className="stat-number text-lg text-arc-text">{balance}</p>
              <p className="text-arc-muted text-xs font-mono">{usdValue}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function BalancePanel({ onRefresh }: { onRefresh?: () => void }) {
  const { address, isConnected, chain } = useAccount();

  const { data: nativeBalance, isLoading: nativeLoading, refetch: refetchNative } = useBalance({
    address,
    chainId: arcTestnet.id,
  });

  const { data: tokenData, isLoading: tokenLoading, refetch: refetchTokens } = useReadContracts({
    contracts: [
      { address: ARC_CONTRACTS.USDC, abi: ERC20_ABI, functionName: 'balanceOf', args: [address!] },
      { address: ARC_CONTRACTS.EURC, abi: ERC20_ABI, functionName: 'balanceOf', args: [address!] },
      { address: ARC_CONTRACTS.USYC, abi: ERC20_ABI, functionName: 'balanceOf', args: [address!] },
    ],
    query: { enabled: !!address },
  });

  const handleRefresh = () => {
    refetchNative();
    refetchTokens();
    onRefresh?.();
  };

  const usdcBal = tokenData?.[0]?.result ? formatUnits(tokenData[0].result as bigint, 6) : '0.00';
  const eurcBal = tokenData?.[1]?.result ? formatUnits(tokenData[1].result as bigint, 6) : '0.00';
  const usycBal = tokenData?.[2]?.result ? formatUnits(tokenData[2].result as bigint, 6) : '0.00';
  const nativeBal = nativeBalance ? formatUnits(nativeBalance.value, 18) : '0.00';

  const isWrongNetwork = isConnected && chain?.id !== arcTestnet.id;

  if (!isConnected) {
    return (
      <div className="arc-card p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-arc-accent/10 border border-arc-accent/20 flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">◈</span>
        </div>
        <p className="font-display text-xs font-bold text-arc-text-dim uppercase tracking-widest mb-2">No Wallet Connected</p>
        <p className="text-arc-muted text-xs font-mono">Connect your wallet to view balances</p>
      </div>
    );
  }

  if (isWrongNetwork) {
    return (
      <div className="arc-card p-6 text-center border-arc-red/30">
        <p className="font-mono text-arc-red text-sm font-bold mb-2">⚠ Wrong Network</p>
        <p className="text-arc-text-dim text-xs font-mono">Switch to <span className="text-arc-accent">Arc Testnet</span> (Chain ID: 5042002)</p>
        <div className="mt-3 p-3 bg-arc-border/50 rounded-lg text-left">
          <p className="text-xs font-mono text-arc-muted">RPC: https://rpc.testnet.arc.network</p>
          <p className="text-xs font-mono text-arc-muted">Chain ID: 5042002</p>
          <p className="text-xs font-mono text-arc-muted">Symbol: USDC</p>
        </div>
      </div>
    );
  }

  const isLoading = tokenLoading || nativeLoading;

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-xs font-bold text-arc-text-dim uppercase tracking-widest">Token Balances</h3>
        <button
          onClick={handleRefresh}
          className="text-arc-muted hover:text-arc-accent transition-colors p-1"
          title="Refresh balances"
        >
          <RefreshCw size={14} />
        </button>
      </div>
      <div className="flex flex-col gap-3">
        <BalanceCard
          symbol="USDC"
          name="USD Coin (Gas Token)"
          balance={Number(usdcBal).toFixed(4)}
          usdValue={`≈ $${Number(usdcBal).toFixed(2)}`}
          color="#2775CA"
          isLoading={isLoading}
        />
        <BalanceCard
          symbol="EURC"
          name="Euro Coin"
          balance={Number(eurcBal).toFixed(4)}
          usdValue={`≈ €${Number(eurcBal).toFixed(2)}`}
          color="#00A878"
          isLoading={isLoading}
        />
        <BalanceCard
          symbol="USYC"
          name="Yield-Bearing USDC"
          balance={Number(usycBal).toFixed(4)}
          usdValue="Institutional only"
          color="#9B59B6"
          isLoading={isLoading}
        />
        <BalanceCard
          symbol="ETH*"
          name="Native Balance (USDC)"
          balance={Number(nativeBal).toFixed(6)}
          usdValue="Native gas representation"
          color="#627EEA"
          isLoading={nativeLoading}
        />
      </div>
      <p className="text-arc-muted text-xs font-mono mt-3 text-center">
        * Arc uses USDC as native gas — displayed as ETH in some wallets
      </p>
    </div>
  );
}
