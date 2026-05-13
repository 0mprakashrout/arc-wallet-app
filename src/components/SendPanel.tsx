'use client';

import { useState } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, usePublicClient } from 'wagmi';
import { parseUnits, isAddress } from 'viem';
import { ARC_CONTRACTS, ERC20_ABI } from '@/lib/arc-config';
import { Send, ArrowRight, Loader2 } from 'lucide-react';

type Token = 'USDC' | 'EURC';

interface SendPanelProps {
  onSuccess: (txHash: string, msg: string) => void;
  onError: (msg: string) => void;
  onPending: (msg: string) => void;
}

const TOKEN_CONFIG: Record<Token, { address: `0x${string}`; decimals: number; color: string }> = {
  USDC: { address: ARC_CONTRACTS.USDC, decimals: 6, color: '#2775CA' },
  EURC: { address: ARC_CONTRACTS.EURC, decimals: 6, color: '#00A878' },
};

export function SendPanel({ onSuccess, onError, onPending }: SendPanelProps) {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const [token, setToken] = useState<Token>('USDC');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [estimatedGas, setEstimatedGas] = useState<string | null>(null);
  const [isEstimating, setIsEstimating] = useState(false);

  const { writeContractAsync, isPending } = useWriteContract();
  const [txHash, setTxHash] = useState<`0x${string}` | null>(null);

  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash: txHash ?? undefined,
  });

  const isValidAddress = recipient && isAddress(recipient);
  const isValidAmount = amount && !isNaN(Number(amount)) && Number(amount) > 0;
  const canSend = isConnected && isValidAddress && isValidAmount && !isPending && !isConfirming;

  const estimateGas = async () => {
    if (!isValidAddress || !isValidAmount || !address || !publicClient) return;
    setIsEstimating(true);
    try {
      const gas = await publicClient.estimateContractGas({
        address: TOKEN_CONFIG[token].address,
        abi: ERC20_ABI,
        functionName: 'transfer',
        args: [recipient as `0x${string}`, parseUnits(amount, TOKEN_CONFIG[token].decimals)],
        account: address,
      });
      setEstimatedGas(`~${Number(gas).toLocaleString()} gas units`);
    } catch {
      setEstimatedGas('Unable to estimate');
    } finally {
      setIsEstimating(false);
    }
  };

  const handleSend = async () => {
    if (!canSend) return;
    try {
      onPending(`Sending ${amount} ${token} to ${recipient.slice(0, 8)}...`);
      const hash = await writeContractAsync({
        address: TOKEN_CONFIG[token].address,
        abi: ERC20_ABI,
        functionName: 'transfer',
        args: [recipient as `0x${string}`, parseUnits(amount, TOKEN_CONFIG[token].decimals)],
      });
      setTxHash(hash);
      onSuccess(hash, `Sent ${amount} ${token} successfully!`);
      setRecipient('');
      setAmount('');
      setEstimatedGas(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Transaction failed';
      onError(msg.includes('User rejected') ? 'Transaction rejected by user.' : `Error: ${msg.slice(0, 80)}`);
    }
  };

  return (
    <div className="animate-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-arc-accent/10 border border-arc-accent/20 flex items-center justify-center">
          <Send size={18} className="text-arc-accent" />
        </div>
        <div>
          <h3 className="font-display text-sm font-bold text-arc-text">SEND TOKENS</h3>
          <p className="text-arc-text-dim text-xs font-mono">Transfer on Arc Testnet</p>
        </div>
      </div>

      {/* Token Selector */}
      <div className="mb-4">
        <label className="text-xs font-mono text-arc-text-dim uppercase tracking-wider mb-2 block">Token</label>
        <div className="flex gap-2">
          {(['USDC', 'EURC'] as Token[]).map((t) => (
            <button
              key={t}
              onClick={() => { setToken(t); setEstimatedGas(null); }}
              className={`flex-1 py-3 rounded-xl font-mono text-sm font-bold transition-all border ${
                token === t
                  ? 'border-arc-accent bg-arc-accent/10 text-arc-accent'
                  : 'border-arc-border bg-arc-surface/50 text-arc-muted hover:border-arc-muted'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Amount */}
      <div className="mb-4">
        <label className="text-xs font-mono text-arc-text-dim uppercase tracking-wider mb-2 block">Amount</label>
        <div className="relative">
          <input
            type="number"
            className="arc-input pr-20"
            placeholder="0.00"
            value={amount}
            onChange={(e) => { setAmount(e.target.value); setEstimatedGas(null); }}
            min="0"
            step="0.01"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-arc-muted font-mono text-sm">
            {token}
          </span>
        </div>
      </div>

      {/* Recipient */}
      <div className="mb-4">
        <label className="text-xs font-mono text-arc-text-dim uppercase tracking-wider mb-2 block">Recipient Address</label>
        <input
          type="text"
          className={`arc-input ${recipient && !isValidAddress ? 'border-arc-red' : ''}`}
          placeholder="0x..."
          value={recipient}
          onChange={(e) => { setRecipient(e.target.value); setEstimatedGas(null); }}
        />
        {recipient && !isValidAddress && (
          <p className="text-arc-red text-xs font-mono mt-1">Invalid address format</p>
        )}
        {recipient && recipient.toLowerCase() === address?.toLowerCase() && (
          <p className="text-arc-gold text-xs font-mono mt-1">⚠ Sending to yourself</p>
        )}
      </div>

      {/* Gas Estimate */}
      <div className="mb-5">
        <button
          onClick={estimateGas}
          disabled={!isValidAddress || !isValidAmount || isEstimating}
          className="text-xs font-mono text-arc-accent/70 hover:text-arc-accent disabled:opacity-30 flex items-center gap-1 transition-colors"
        >
          {isEstimating ? <Loader2 size={12} className="animate-spin" /> : null}
          {isEstimating ? 'Estimating...' : '→ Estimate gas'}
        </button>
        {estimatedGas && (
          <p className="text-arc-text-dim text-xs font-mono mt-1">{estimatedGas} (paid in USDC)</p>
        )}
      </div>

      {/* Send Button */}
      <button
        onClick={handleSend}
        disabled={!canSend}
        className="arc-btn-primary w-full flex items-center justify-center gap-2 text-sm"
      >
        {isPending || isConfirming ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            {isPending ? 'Confirm in wallet...' : 'Confirming...'}
          </>
        ) : (
          <>
            Send {amount || '0'} {token}
            <ArrowRight size={16} />
          </>
        )}
      </button>

      {!isConnected && (
        <p className="text-arc-muted text-xs font-mono text-center mt-3">Connect wallet to send tokens</p>
      )}

      {/* Faucet hint */}
      <div className="mt-4 p-3 rounded-xl bg-arc-gold/5 border border-arc-gold/20">
        <p className="text-arc-gold text-xs font-mono">
          💧 Need testnet USDC?{' '}
          <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-arc-gold/80">
            faucet.circle.com
          </a>
        </p>
      </div>
    </div>
  );
}
