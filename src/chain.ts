import { defineChain } from "viem";
import { chainConfig } from "viem/op-stack";

export const b3 = defineChain({
  id: 8333,
  name: "B3",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: {
      http: ["https://mainnet-rpc.b3.fun/http"],
      webSocket: ["wss://mainnet-rpc.b3.fun/ws"],
    },
  },
  blockExplorers: {
    default: {
      name: "Blockscout",
      url: "https://explorer.b3.fun/",
    },
  },
  fees: {
    maxPriorityFeePerGas: BigInt(10),
  },
});

export const op = defineChain({
  ...chainConfig,
  id: 10,
  name: "OP Mainnet",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: {
      http: [
        process.env.NEXT_PUBLIC_OP_RPC_URL || "",
      ],
      webSocket: [
        process.env.NEXT_PUBLIC_OP_WSS_RPC_URL || "",
      ],
    },
  },
  blockExplorers: {
    default: {
      name: 'Optimism Explorer',
      url: 'https://optimistic.etherscan.io',
    },
  },
  fees: {
    maxPriorityFeePerGas: BigInt(10),
  },
});

export const holesky = defineChain({
  id: 17000,
  name: "Holesky",
  nativeCurrency: { name: "Holesky Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: {
      http: [
        process.env.NEXT_PUBLIC_HOLESKY_RPC_URL || "",
      ],
      webSocket: [
        process.env.NEXT_PUBLIC_HOLESKY_WSS_RPC_URL || "",
      ],
    },
  },
  blockExplorers: {
    default: {
      name: "Etherscan",
      url: "https://holesky.etherscan.io",
      apiUrl: "https://api-holesky.etherscan.io/api",
    },
  },
  testnet: true,
});

export const chains =
  process.env.NEXT_PUBLIC_VERCEL_ENV === "development"
    ? ([holesky, b3, op] as const)
    : process.env.NEXT_PUBLIC_VERCEL_ENV === "preview"
    ? ([holesky] as const)
    : ([op] as const);

export const currentChain = {
  "17000": holesky,
  "8333": b3,
  "10": op,
};
