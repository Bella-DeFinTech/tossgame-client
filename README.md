# TossGame Client 🪙

A decentralized coin flip game built on Ethereum L2 networks, featuring AI-powered betting tips and real-time blockchain interactions.

## ✨ Features

- **AI Integration**: Get smart betting suggestions powered by Claude AI
- **Real-Time Updates**: Live game results using on-chain event polling
- **Token Flexibility**: Support for ETH and ERC-20 tokens (USDC)
- **Secure Transactions**: EIP-712 typed data signing for enhanced security
- **Rate Limiting**: Built-in protection against API abuse with Upstash Redis

## 🛠️ Tech Stack

- **Framework**: [Next.js 15.2.2](https://nextjs.org/) with App Router
- **Web3 Libraries**: 
  - [Wagmi](https://wagmi.sh/) - React hooks for Ethereum
  - [Viem](https://viem.sh/) - TypeScript interface for Ethereum
- **AI**: [Anthropic Claude](https://www.anthropic.com/)
- **Caching & Rate Limiting**: [Upstash Redis](https://upstash.com/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)

## 📋 Prerequisites

- Node.js 20.x or higher
- npm, yarn, or pnpm
- A Web3 wallet (MetaMask)
- Access to supported networks (testnet ETH/tokens for testing)

## 🚀 Getting Started

### 1. Clone the repository

### 2. Install dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Environment Setup

Copy the sample environment file and configure your variables:

```bash
cp env.sample .env.local
```

Required environment variables:

```env
# Chain Configuration
NEXT_PUBLIC_CHAIN_ID=10                    # Default chain ID (10 for Optimism)

# RPC URLs (required for each supported chain)

# Operator Wallet (for backend transaction signing)
OPERATOR_PRIVATE_KEY=your_operator_private_key

# Price Feed
COINGECKO_API_KEY=your_coingecko_api_key

# Redis (for caching and rate limiting)
TOSS_KV_REST_API_URL=your_upstash_redis_url
TOSS_KV_REST_API_TOKEN=your_upstash_redis_token

# Optional
NEXT_PUBLIC_VERCEL_ENV=development
CRON_SECRET=your_cron_secret
```

### 4. Run the development server

```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.



## 🎮 How to Play

1. **Connect Wallet**: Click the connect button and select your Web3 wallet
2. **Choose Network**: Switch to one of the supported networks (Optimism, Holesky, or B3)
3. **Deposit Tokens**: Transfer tokens into the game contract
4. **Select Side**: Choose Heads or Tails
5. **Place Bet**: Enter your bet amount and confirm the transaction
6. **Wait for Result**: The smart contract uses Chainlink VRF for provably fair randomness
7. **Collect Winnings**: If you win, your payout is automatically credited

## 🤖 AI Features

The application offers intelligent features to enhance your gaming experience:

### AI Tips
Get personalized betting suggestions based on:
- Historical win/loss patterns
- Current game statistics
- Risk assessment

### Chat Popup
Interactive AI assistant that helps with:
- Game rules and mechanics
- Strategy recommendations


### Token Pick
Smart token recommendations considering:
- Current market conditions
- Token liquidity
- Risk/reward ratio


