'use client';

import { useAccount, usePublicClient } from 'wagmi';
import { formatUnits, parseAbiItem } from 'viem';
import { useEffect, useState, useCallback } from 'react';
import { ARC_CONTRACTS } from '@/lib/arc-config';
import { ExternalLink, RefreshCw, ArrowUpRight, ArrowDownLeft, Loader2 } from 'lucide-react';

interface TxLog {
  hash: string;
  from: string;
  to: string;
  amount: string;
  token: string;
  type: 'sent' | 'received';
  blockNumber: string;
}

function shortAddr(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

const TRANSFER_EVENT = parseAbiItem(
  'event Transfer(address indexed from, address indexed to, uint256 value)'
);

const TOKEN_MAP: Record<string, string> = {
  [ARC_CONTRACTS.USDC.toLowerCase()]: 'USDC',
  [ARC_CONTRACTS.EURC.toLowerCase()]: 'EURC',
  [ARC_CONTRACTS.USYC.toLowerCase()]: 'USYC',
};

export function TxHistory({ refreshTrigger }: { refreshTrigger?: number }) {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const [logs, setLogs] = useState<TxLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    if (!address || !publicClient) return;
    setIsLoading(true);
    setError(null);
    try {
      const block = await publicClient.getBlockNumber();
      const fromBlock = block > BigInt(1000) ? block - BigInt(1000) : BigInt(0);
      const tokenAddresses = [ARC_CONTRACTS.USDC, ARC_CONTRACTS.EURC, ARC_CONTRACTS.USYC];
      const allLogs: TxLog[] = [];

      await Promise.all(
        tokenAddresses.map(async (tokenAddr) => {
          const tokenName = TOKEN_MAP[tokenAddr.toLowerCase()] ?? 'UNKNOWN';

          const [sentLogs, receivedLogs] = await Promise.all([
            publicClient.getLogs({
              address: tokenAddr,
              event: TRANSFER_EVENT,
              args: { from: address },
              fromBlock,
              toBlock: block,
            }),
            publicClient.getLogs({
              address: tokenAddr,
              event: TRANSFER_EVENT,
              args: { to: address },
              fromBlock,
              toBlock: block,
            }),
          ]);

          sentLogs.forEach((log) => {
            allLogs.push({
              hash: log.transactionHash ?? '',
              from: (log.args.from as string) ?? '',
              to: (log.args.to as string) ?? '',
              amount: formatUnits((log.args.value as bigint) ?? BigInt(0), 6),
              token: tokenName,
              type: 'sent',
              blockNumber: log.blockNumber?.toString() ?? '',
            });
          });

          receivedLogs.forEach((log) => {
            const fromAddr = (log.args.from as string) ?? '';
            if (fromAddr.toLowerCase() === address.toLowerCase()) return;
            allLogs.push({
              hash: log.transactionHash ?? '',
              from: fromAddr,
              to: (log.args.to as string) ?? '',
              amount: formatUnits((log.args.value as bigint) ?? BigInt(0), 6),
              token: tokenName,
              type: 'received',
              blockNumber: log.blockNumber?.toString() ?? '',
            });
          });
        })
      );

      allLogs.sort((a, b) => {
        const aBlock = BigInt(a.blockNumber || '0');
        const bBlock = BigInt(b.blockNumber || '0');
        return bBlock > aBlock ? 1 : bBlock < aBlock ? -1 : 0;
      });
      setLogs(allLogs.slice(0, 20));
    } catch (err) {
      setError('Could not fetch transaction history. Try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [address, publicClient]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs, refreshTrigger]);

  if (!address) {
    return (
      <div className="text-center py-8">
        <p className="text-arc-muted text-xs font-mono">Connect wallet to see history</p>
      </div>
    );
  }

  return (
    <div className="animate-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-xs font-bold text-arc-text-dim uppercase tracking-widest">
          Recent Transfers (last 1000 blocks)
        </h3>
        <button
          onClick={fetchLogs}
          disabled={isLoading}
          className="text-arc-muted hover:text-arc-accent transition-colors p-1 disabled:opacity-50"
        >
          {isLoading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-arc-red/10 border border-arc-red/30 text-arc-red text-xs font-mono mb-4">
          {error}
        </div>
      )}

      {isLoading && !logs.length ? (
        <div className="flex flex-col gap-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-14 bg-arc-border/50 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-10 arc-card p-6">
          <p className="text-arc-muted text-sm font-mono">No recent transfers found</p>
          <p className="text-arc-muted/60 text-xs font-mono mt-1">
            Transactions from the last 1000 blocks appear here
          </p>
        </div>
      ) : (
        <div className="arc-card overflow-hidden">
          {logs.map((tx, i) => (
            <div key={`${tx.hash}-${i}`} className="tx-row">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  tx.type === 'sent' ? 'bg-arc-red/10 text-arc-red' : 'bg-arc-green/10 text-arc-green'
                }`}>
                  {tx.type === 'sent' ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                </div>
                <div>
                  <p className="font-mono text-xs text-arc-text font-bold">
                    {tx.type === 'sent' ? 'Sent' : 'Received'} {Number(tx.amount).toFixed(4)} {tx.token}
                  </p>
                  <p className="text-arc-muted text-xs font-mono">
                    {tx.type === 'sent' ? `to ${shortAddr(tx.to)}` : `from ${shortAddr(tx.from)}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-arc-muted text-xs font-mono hidden sm:block">#{tx.blockNumber}</span>
                {tx.hash && (
                  <a
                    href={`https://testnet.arcscan.app/tx/${tx.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-arc-accent/50 hover:text-arc-accent transition-colors"
                  >
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
