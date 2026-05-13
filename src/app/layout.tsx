import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';

export const metadata: Metadata = {
  title: 'Arc Wallet — Stablecoin Dashboard',
  description: 'Connect your wallet to Arc Testnet. Send USDC/EURC, view balances, and track transactions on the Arc L1 blockchain.',
  keywords: ['Arc', 'Arc Testnet', 'USDC', 'stablecoin', 'wallet', 'blockchain'],
  openGraph: {
    title: 'Arc Wallet Dashboard',
    description: 'Stablecoin-native wallet dashboard for Arc Testnet',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
