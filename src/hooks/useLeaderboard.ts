import { useAccount, useReadContract } from 'wagmi';
import { useContractConfig } from './useContractConfig';
import { formatUnits } from "viem";
import { formatNumber, shortenAddress } from "@/util";
import { useContracts } from "./useContracts";
import { useMemo } from "react";
import { BaseDecimal } from "@/constants";

export const useLeaderboard = () => {
  const { contracts } = useContractConfig();
  const { tokenContract } = useContracts();
  const { chainId } = useAccount();

  const decimal = useMemo(() => {
    return chainId ? BaseDecimal[chainId] : 0;
  }, [chainId])

  const { data } = useReadContract({
    ...contracts,
    functionName: 'getLeaderboard',
    args: tokenContract ? [tokenContract.address] : undefined,
  });

  if (!data) return [];

  return data.map((entry) => ({
    address: shortenAddress(entry.user),
    prize: formatNumber(formatUnits(entry.prize, decimal)),    
  }));
};