import { BaseDecimal, BaseToken, Chain } from "@/constants";
import { useBetStash } from "@/hooks/useBetStash";
import { useContracts } from "@/hooks/useContracts";
import { useNetworkSync } from "@/hooks/useNetworkSync";
import { useTossResult } from "@/hooks/useTossResult";
import { useUserStats } from "@/hooks/useUserStats";
import { config } from "@/wagmi";
import { Signature } from "ethers";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { formatUnits, parseUnits } from "viem";
import { useAccount } from "wagmi";
import { getAccount, signTypedData } from "wagmi/actions";

interface FlipModalProps {
  onClose: () => void;
  betAmount: string;
  isHeads: boolean;
}

const TOSS_TYPE = {
  TossCoin: [
    { name: "user", type: "address" },
    { name: "token", type: "address" },
    { name: "tokenAmount", type: "uint256" },
    { name: "tokenPrice", type: "uint256" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
    { name: "tossResult", type: "bool" },
  ],
};

const PendingModal = () => {
  return (
    <div className="h-full w-full flex flex-col justify-center items-center">
      <div className="mb-5 w-1/2 h-1/2 relative">
        <Image
          src="/randcast_rain.gif"
          alt="pending"
          fill
          priority
          className="object-contain"
        />
      </div>
      <div className="text-center">
        <div className="mb-2">hang on, randcast is</div>
        <div>conjuring some internet magic...</div>
      </div>
    </div>
  );
};

interface ResultModalProps {
  isHeads: boolean;
  isWon: boolean;
  amountWon: bigint;
  betAmount: string;
  onClose: () => void;
  txHash: string;
}
const ResultModal: React.FC<ResultModalProps> = ({
  isHeads,
  isWon,
  amountWon,
  betAmount,
  onClose,
  txHash,
}) => {
  const { chainId, currentChain } = useNetworkSync();
  const txUrl = useMemo(() => {
    return currentChain?.blockExplorers
      ? `${currentChain.blockExplorers.default.url}/tx/${txHash}`
      : "#";
  }, [currentChain, txHash]);

  const handleClose = () => {
    window.dispatchEvent(new Event("flipComplete"));
    onClose();
  };

  return (
    <div className="h-full w-full text-center flex flex-col justify-between items-center -mt-5">
      <div className="relative w-1/3 h-1/3">
        <Image
          src={isHeads ? "/coin_heads.png" : "/coin_tails.png"}
          alt="coin icon"
          fill
          priority
          className="object-contain"
        />
      </div>
      <div className="">{`It's ${isHeads ? "Heads" : "Tails"}!`}</div>
      <div>You {isWon ? "won" : "lost"}!</div>
      {chainId && (
        <div>{`${
          isWon
            ? `+${formatUnits(amountWon, BaseDecimal[chainId])}`
            : `-${betAmount}`
        } ${BaseToken[chainId]}`}</div>
      )}
      <button
        onClick={handleClose}
        className="relative w-[9rem] h-[2.3rem] lg:w-[14rem] lg:h-[3.7rem] cursor-pointer mb-10"
      >
        <Image
          src="/bet_btn.png"
          alt="cancel button"
          fill
          priority
          className="object-contain"
        />
        <div className="absolute top-0 w-full h-full flex justify-center items-center">
          ok
        </div>
      </button>
      <div className="text-base absolute bottom-10">
        Verify the result{" "}
        <a className="underline" href={txUrl} target="_blank">
          here
        </a>
      </div>
      <div className="absolute top-[38%] left-1/2 transform -translate-x-[16rem] w-[7rem] h-[7rem]">
        <Image
          src={isWon ? "/bunny_win.png" : "/bunny_loss.png"}
          alt="bunny result"
          fill
          priority
          className="object-contain"
        />
      </div>
      <div className="absolute top-[38%] left-1/2 transform translate-x-[9.2rem] w-[7rem] h-[7rem] scale-x-[-1]">
        <Image
          src={isWon ? "/bunny_win.png" : "/bunny_loss.png"}
          alt="bunny result"
          fill
          priority
          className="object-contain"
        />
      </div>
    </div>
  );
};

export default function FlipModal({
  onClose,
  betAmount,
  isHeads,
}: FlipModalProps) {
  const { tokenContract, gameContract } = useContracts();
  const { address, chainId } = useAccount();
  const { connector } = getAccount(config);
  const [hash, setHash] = useState<string>("");
  const { result } = useTossResult(hash);
  const [isPending, setIsPending] = useState(false);
  const stats = useUserStats();
  const refetch = stats?.refetch;
  const { refetch: betStashRefetch } = useBetStash();

  const deadline = Math.floor(Date.now() / 1000) + 3600;

  const handleFlipYes = useCallback(async () => {
    if (!chainId || !address || !betAmount) return;
    if (gameContract && address && tokenContract) {
      try {
        setIsPending(true);

        let priceData;
        if (chainId !== Chain.B3) {
          // Get token price
          const response = await fetch("/api/token-price", {
            headers: { "x-requested-with": "XMLHttpRequest" },
          });
          priceData = await response.json();
          if (!priceData.success) {
            throw new Error(priceData.error);
          }
          // console.log("Token price:", priceData.price);
        }

        const domain = {
          name: "TossGame",
          version: "1",
          chainId: chainId,
          verifyingContract: gameContract.address,
        };
        const nonce = await gameContract.read.nonces([address]);

        const result = await signTypedData(config, {
          domain,
          types: TOSS_TYPE,
          primaryType: "TossCoin",
          connector,
          message: {
            user: address,
            token: tokenContract.address,
            tokenAmount: parseUnits(betAmount, BaseDecimal[chainId]),
            tokenPrice:
              chainId !== Chain.B3
                ? parseUnits(priceData.price.toString(), 30)
                : parseUnits("1", 18),
            nonce,
            deadline,
            tossResult: isHeads,
          },
        });
        const sig = Signature.from(result);
        // console.log("sig", sig);

        // Call toss API
        const tossResponse = await fetch("/api/toss", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user: address,
            token: tokenContract.address,
            tokenAmount: parseUnits(betAmount, BaseDecimal[chainId]).toString(),
            tokenPrice:
              chainId !== Chain.B3
                ? parseUnits(priceData.price.toString(), 30).toString()
                : parseUnits("1", 18).toString(),
            nonce: nonce.toString(),
            deadline,
            v: sig.v,
            r: sig.r,
            s: sig.s,
            tossResult: isHeads,
            chainId,
          }),
        });
        const tossData = await tossResponse.json();
        if (!tossData.success) {
          throw new Error(tossData.error);
        }
        // console.log("Toss successful:", tossData);
        setHash(tossData.hash);
      } catch (e) {
        setIsPending(false);
        console.error("Error flipping coin:", e);
      }
    }
  }, [
    address,
    betAmount,
    chainId,
    connector,
    deadline,
    gameContract,
    isHeads,
    tokenContract,
  ]);

  useEffect(() => {
    if (result && betStashRefetch && refetch) {
      setIsPending(false);
      refetch();
      betStashRefetch();
      // console.log("result", result);
    }
  }, [refetch, result, betStashRefetch]);

  return (
    <div className="lg:px-16 text-xl lg:text-3xl flex flex-col items-center justify-between h-full">
      {isPending ? (
        <PendingModal />
      ) : result?.success ? (
        <ResultModal
          isHeads={result.tossResult}
          isWon={result.isWon}
          amountWon={result.amountWon}
          betAmount={betAmount}
          onClose={onClose}
          txHash={hash}
        />
      ) : (
        <>
          <div>
            <div className="mb-1 text-center">{`You're all set!`}</div>
            <div className="mb-1 text-center">{`Here's what you're betting:`}</div>
          </div>
          <div>
            <div className="mb-1 text-center">
              Bet amount: {betAmount} {chainId && BaseToken[chainId]}
            </div>
            <div className="mb-1 text-center">
              You picked: {isHeads ? "HEADS" : "TAILS"}
            </div>
          </div>
          <div>
            <div className="mb-1 text-center">{`Feeling lucky? Let's flip that coin!`}</div>
          </div>
          <div className="flex justify-around gap-7 items-center">
            <button
              onClick={handleFlipYes}
              className="relative w-[15rem] h-[2.3rem] lg:w-[24rem] lg:h-[3.7rem] cursor-pointer"
            >
              <Image
                src="/ok_btn.png"
                alt="ok button"
                fill
                priority
                className="object-contain"
              />
              <div className="absolute top-0 w-full h-full flex justify-center items-center">
                {`yes! let's go!`}
              </div>
            </button>
            <button
              onClick={onClose}
              className="relative w-[9rem] h-[2.3rem] lg:w-[14rem] lg:h-[3.7rem] cursor-pointer"
            >
              <Image
                src="/bet_btn.png"
                alt="cancel button"
                fill
                priority
                className="object-contain"
              />
              <div className="absolute top-0 w-full h-full flex justify-center items-center">
                {`cancel`}
              </div>
            </button>
          </div>
          {result?.success === false && (
            <div className="text-xl text-red-400">Get results failed.</div>
          )}
          <div className="text-base -mb-9">
            A tiny 2.5% commission fee goes to the house
          </div>
        </>
      )}
    </div>
  );
}
