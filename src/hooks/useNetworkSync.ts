import { useAccount, useSwitchChain } from "wagmi";
import { useEffect, useMemo } from "react";
import { chains } from "@/chain";
import { defaultCid } from "@/constants";

export function useNetworkSync() {
  const { chain, chainId } = useAccount();
  const { switchChain } = useSwitchChain();

  const isSupported = useMemo(() => {
    if (!chainId) return false;
    return chains.some((c) => c.id === chainId);
  }, [chainId]);

  useEffect(() => {
    if (!chainId) return;

    // Check if current network is in the supported network list
    if (!isSupported && switchChain) {
      // If not supported, switch to default network
      switchChain({
        chainId: defaultCid,
      });
    }
  }, [chainId, switchChain, isSupported]);

  return {
    currentChain: chain,
    chainId,
    isSupported,
  };
}
