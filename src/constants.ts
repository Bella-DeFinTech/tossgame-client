type ContractConfig = {
  address: `0x${string}`;
};

type Contracts = {
  GAME: {
    [chainId: string]: ContractConfig;
  };
  TOKEN: {
    [chainId: string]: ContractConfig;
  };
};

export const CONTRACTS: Contracts = {
  GAME: {
    "17000": {
      address: process.env.NEXT_PUBLIC_GAME_ADDR_HOLESKY as `0x${string}`,
    },
    "8333": {
      address: process.env.NEXT_PUBLIC_GAME_ADDR_B3 as `0x${string}`,
    },
    "10": {
      address: process.env.NEXT_PUBLIC_GAME_ADDR_OP as `0x${string}`,
    }
  },
  TOKEN: {
    "17000": {
      address: process.env.NEXT_PUBLIC_TOKEN_ADDR_HOLESKY as `0x${string}`,
    },
    "8333": {
      address: process.env.NEXT_PUBLIC_TOKEN_ADDR_B3 as `0x${string}`,
    },
    "10": {
      address: process.env.NEXT_PUBLIC_TOKEN_ADDR_OP as `0x${string}`,
    }
  },
};

export const deadline = Math.floor(Date.now() / 1000) + 3600; // 1 hour

export const defaultCid =
  process.env.NEXT_PUBLIC_VERCEL_ENV === "production" ? 10 : 17000;

export const Chain = {
  HOLESKY: 17000,
  B3: 8333,
  OP: 10
};

export const BaseToken: { [x: number]: string } = {
  [Chain.HOLESKY]: "USDC",
  [Chain.B3]: "ETH",
  [Chain.OP]: 'USDC'
};

export const BaseDecimal: { [x: number]: number } = {
  [Chain.HOLESKY]: 6,
  [Chain.B3]: 18,
  [Chain.OP]: 6
};
