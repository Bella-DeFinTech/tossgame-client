import { useAccount, useBalance } from "wagmi";
import { formatNumber } from "@/util";
import { formatUnits } from "viem";
import { useContracts } from "./useContracts";
import { Chain } from "@/constants";

export const useBalances = () => {
  const { address, chainId } = useAccount();
  const { tokenContract } = useContracts();

  // ETH balance
  const { data: ethBalance } = useBalance({
    address,
    chainId,
  });

  // USDC/ETH token balance
  const { data: tokenBalance } = useBalance({
    address,
    chainId,
    token: tokenContract?.address,
  });

  return {
    ethBalance: {
      vlaue: ethBalance?.value || 0,

      formatted: ethBalance?.value
        ? formatNumber(formatUnits(ethBalance.value, 18))
        : 0,
    },
    tokenBalance: {
      value:
        (chainId && chainId !== Chain.B3
          ? tokenBalance?.value
          : ethBalance?.value) || 0,
      formatted: chainId
        ? chainId !== Chain.B3 && tokenBalance
          ? formatNumber(formatUnits(tokenBalance.value, 6))
          : ethBalance && formatNumber(formatUnits(ethBalance.value, 18))
        : "0",
    },
  };
};
