import { useAccount, useReadContract } from "wagmi";
import { useContractConfig } from "./useContractConfig";
import { formatNumber } from "@/util";
import { formatUnits } from "viem";
import { useContracts } from "./useContracts";
import { useMemo } from "react";
import { BaseDecimal } from "@/constants";

export const useUserStats = () => {
  const { address, chainId } = useAccount();
  const { tokenContract } = useContracts();
  const { contracts } = useContractConfig();

  const decimal = useMemo(() => {
    return chainId ? BaseDecimal[chainId] : 0;
  }, [chainId])

  const { data: stats, refetch } = useReadContract({
    ...contracts,
    functionName: "getUserStats",
    args:
      address && tokenContract ? [address, tokenContract.address] : undefined,
  });

  if (!stats) {
    return null;
  }
  return {
    tokensFlipped: Number(stats.tossCount),
    headsBet: Number(stats.headsCount),
    tailsBet: Number(stats.tossCount) - Number(stats.headsCount),
    winRate: Math.round(
      (Number(stats.winCount) /
        (Number(stats.tossCount) ? Number(stats.tossCount) : 1)) *
        100
    ),
    totalProfit: formatNumber(formatUnits(stats.profit, decimal)),
    refetch
  };
};
