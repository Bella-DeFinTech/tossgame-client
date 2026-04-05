import { useAccount, useReadContract } from "wagmi";
import { BaseDecimal, CONTRACTS, defaultCid } from "@/constants";
import { useContractConfig } from "./useContractConfig";
import { formatNumber } from "@/util";
import { formatUnits } from "viem";
import { useContracts } from "./useContracts";
import { useMemo } from "react";

export const useBetStash = () => {
  const { address, chainId } = useAccount();
  const { contracts } = useContractConfig();
  const { tokenContract } = useContracts();

  const decimal = useMemo(() => {
    return chainId ? BaseDecimal[chainId] : 0;
  }, [chainId])

  const { data, refetch } = useReadContract({
    ...contracts,
    functionName: "userBalances",
    args: address
      ? [address, tokenContract?.address || CONTRACTS.TOKEN[defaultCid].address]
      : undefined,
  });
  
  return {
    value: data ? data : BigInt(0),
    formatted: data && decimal ? formatNumber(formatUnits(data, decimal)) : "0",
    refetch
  };
};
