import { getContract } from "viem";
import { usePublicClient } from "wagmi";
import { CONTRACTS, defaultCid } from "@/constants";
import TokenABI from "@/abi/TokenABI";
import GameABI from "@/abi/GameABI";
import { useMemo } from "react";
import { useNetworkSync } from "./useNetworkSync";

export const useContracts = () => {
  const publicClient = usePublicClient();
  const { chainId, isSupported } = useNetworkSync();

  const contracts = useMemo(() => {
    if (!publicClient || !chainId || !isSupported)
      return { tokenContract: null, gameContract: null };

    const tokenContract = getContract({
      address: CONTRACTS.TOKEN[chainId || defaultCid].address,
      abi: TokenABI,
      client: publicClient,
    });

    const gameContract = getContract({
      address: CONTRACTS.GAME[chainId || defaultCid].address,
      abi: GameABI,
      client: publicClient,
    });

    return { tokenContract, gameContract };
  }, [publicClient, chainId, isSupported]);

  return contracts;
};
