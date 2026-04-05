import { useAccount, useChainId } from "wagmi";
import { chains } from "../chain";
import { CONTRACTS, defaultCid } from "../constants";
import abi from "../abi/GameABI";
import { useNetworkSync } from "./useNetworkSync";

export function useContractConfig() {
  const { isSupported } = useNetworkSync();
  const chainId = useChainId();
  const account = useAccount();

  const cid =
    account.address && account.chainId !== undefined && isSupported
      ? account.chainId
      : chainId;

  const address = CONTRACTS.GAME[cid]
    ? CONTRACTS.GAME[cid].address
    : CONTRACTS.GAME[defaultCid].address;

  return {
    contracts: {
      address,
      abi,
    } as const,
  };
}
