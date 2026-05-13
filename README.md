# Arc Wallet — Stablecoin Dashboard

A production-ready wallet dashboard for **Arc Testnet** — Circle's stablecoin-native L1 blockchain.

## Features

- 🔗 **Connect Wallet** — MetaMask, Coinbase Wallet, Rainbow, WalletConnect
- 💰 **Token Balances** — USDC, EURC, USYC live balances
- 📤 **Send Tokens** — Transfer USDC/EURC with gas estimation
- 📜 **TX History** — Live transfer event log from Arc Testnet
- 📡 **Network Status** — Block number, gas price, finality info
- 🌐 **ArcScan Links** — Direct links to transaction explorer

## Arc Testnet Details

| Property | Value |
|----------|-------|
| Chain ID | `5042002` |
| RPC URL | `https://rpc.testnet.arc.network` |
| Gas Token | USDC (18 decimals native, 6 via ERC-20) |
| Explorer | https://testnet.arcscan.app |
| Faucet | https://faucet.circle.com |

## Deploy to Vercel

### 1. Clone & install

```bash
git clone <your-repo>
cd arc-wallet-app
npm install
```

### 2. Get a WalletConnect Project ID

1. Go to https://cloud.walletconnect.com
2. Create a free project
3. Copy the Project ID

### 3. Set environment variables

In Vercel dashboard → Settings → Environment Variables:

```
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID = your_project_id
```

Or create `.env.local` for local dev:
```bash
cp .env.example .env.local
# edit .env.local with your values
```

### 4. Deploy

```bash
npx vercel --prod
```

Or connect your GitHub repo to Vercel for auto-deploys.

## Local Development

```bash
npm run dev
# open http://localhost:3000
```

## Tech Stack

- **Next.js 14** (App Router)
- **wagmi v2** — EVM wallet hooks
- **viem v2** — Ethereum interactions
- **RainbowKit v2** — Wallet connection UI
- **Tailwind CSS** — Styling
- **Arc Testnet** — Chain ID 5042002

## Contract Addresses (Arc Testnet)

```
USDC:     0x3600000000000000000000000000000000000000
EURC:     0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a
USYC:     0xe9185F0c5F296Ed1797AaE4238D26CCaBEadb86C
Permit2:  0x000000000022D473030F116dDEE9F6B43aC78BA3
```
