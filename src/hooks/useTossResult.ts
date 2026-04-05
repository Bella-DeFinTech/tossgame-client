import {
  useWaitForTransactionReceipt,
  useAccount,
  usePublicClient,
} from "wagmi";
import GameABI from "@/abi/GameABI";
import { useCallback, useEffect, useState } from "react";
import { useContracts } from "./useContracts";
import { decodeEventLog } from "viem";

export const useTossResult = (hash?: string) => {
  const [requestId, setRequestId] = useState<string>();
  const { gameContract } = useContracts();
  const publicClient = usePublicClient();
  const { chainId } = useAccount();
  const [result, setResult] = useState<{
    amountWon: bigint;
    tossResult: boolean;
    isWon: boolean;
    success: boolean;
  }>();
  const { data: receipt } = useWaitForTransactionReceipt({
    hash: hash as `0x${string}`,
    chainId,
  });

  // Poll logs for CoinTossResult event
  const getResult = useCallback(async () => {
    if (receipt && gameContract && publicClient && requestId) {
      try {
        const fromBlock = receipt.blockNumber;
        const toBlock = "latest";
        const allLogs = await publicClient.getLogs({
          address: gameContract.address,
          fromBlock,
          toBlock,
        });

        for (const log of allLogs) {
          const decoded = decodeEventLog({
            abi: GameABI,
            data: log.data,
            topics: log.topics,
          });

          if (
            decoded.eventName === "CoinTossResult" &&
            decoded.args.requestId === requestId
          ) {
            // console.log("Found matching CoinTossResult:", decoded);
            setResult({
              amountWon: decoded.args.amountWon as bigint,
              tossResult: decoded.args.tossResult as boolean,
              isWon: decoded.args.isWon as boolean,
              success: true,
            });
            return true; // Found matching result
          }
        }
        // console.log("Matching CoinTossResult not found in this round...");
        return false; // Matching result not found
      } catch (error) {
        console.error("Getting logs failed:", error);
        return false;
      }
    }
    return false;
  }, [receipt, publicClient, gameContract, requestId]);

  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;
    let timeoutId: NodeJS.Timeout | null = null;

    if (requestId) {
      // Set timeout for 2 minutes
      timeoutId = setTimeout(() => {
        if (intervalId) {
          clearInterval(intervalId);
          setResult({
            amountWon: BigInt(0),
            tossResult: false,
            isWon: false,
            success: false,
          });
          console.log(
            "Timeout: 2 mins elapsed without finding a matching result"
          );
        }
      }, 120000);

      // getResult loop
      intervalId = setInterval(async () => {
        const found = await getResult();
        if (found) {
          if (intervalId) clearInterval(intervalId);
          if (timeoutId) clearTimeout(timeoutId);
        }
      }, 1500);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [requestId, getResult]);

  useEffect(() => {
    if (receipt && gameContract) {
      // Find CoinTossRequest event, get requestId, then poll CoinTossResult event until requestId matches
      const requestEvent = receipt.logs.find(
        (log) =>
          log.address.toLowerCase() === gameContract.address.toLowerCase()
      );
      if (requestEvent) {
        const decodedRequestEvent = decodeEventLog({
          abi: GameABI,
          data: requestEvent.data,
          topics: requestEvent.topics,
          eventName: "CoinTossRequest",
        });
        const requestId = decodedRequestEvent.args.requestId as string;
        // console.log("requestId:", decodedRequestEvent.args.requestId);
        setRequestId(requestId);
      }
    }
  }, [receipt, gameContract]);

  return {
    receipt,
    requestId,
    result,
  };
};
