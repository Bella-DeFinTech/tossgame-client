"use client";

import Image from "next/image";
import { useBalances } from "@/hooks/useBalances";
import { Dispatch, memo, SetStateAction } from "react";
import { useBetStash } from "@/hooks/useBetStash";
import { ModalType } from "@/types/modal";
import { useNetworkSync } from "@/hooks/useNetworkSync";
import { BaseToken, Chain } from "@/constants";

interface BetStashModalProps {
  onClose: () => void;
  setTransferType: Dispatch<SetStateAction<"deposit" | "withdraw">>;
  setCurrentModal: Dispatch<SetStateAction<ModalType | null>>;
}

function BetStashModal({
  onClose,
  setTransferType,
  setCurrentModal,
}: BetStashModalProps) {
  const { ethBalance, tokenBalance } = useBalances();
  const betStash = useBetStash();
  const { chainId } = useNetworkSync();

  const handleTransfer = (type: "deposit" | "withdraw") => {
    setTransferType(type);
    setCurrentModal(ModalType.Transfer);
  };

  return (
    <>
      <h2 className="md:text-2xl lg:text-3xl mb-10 lg:mb-20 text-center">
        <div>{`Deposit some ${chainId && BaseToken[chainId]} to your`}</div>
        <div>Bet Stash to play!</div>
      </h2>
      <div className="flex justify-between mb-8 md:mb-16 lg:mb-24 md:text-xl lg:text-3xl">
        <div>
          <div className="mb-4 md:mb-5 lg:mb-10">MY WALLET</div>
          <div className="relative flex">
            <div className="relative w-10 h-10 md:w-[3.2rem] md:h-[3.2rem] lg:w-[4.7rem] lg:h-[4.7rem] mr-2 lg:mr-4">
              <Image
                src="/wallet.svg"
                alt="wallet icon"
                fill
                priority
                className="object-contain"
              />
            </div>
            <div>
              <div className="lg:mb-2">
                ETH:{" "}
                <span className={chainId !== Chain.B3 ? "" : "block"}>
                  {ethBalance.formatted}
                </span>
              </div>
              {chainId !== Chain.B3 && (
                <>
                  <div>USDC:</div>
                  <div>{tokenBalance.formatted}</div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col flex-1 items-center justify-between text-sm lg:text-xl">
          <button
            onClick={() => handleTransfer("deposit")}
            className="relative w-[10rem] h-[3rem] lg:w-[14rem] lg:h-[3.7rem] cursor-pointer"
          >
            <Image
              src="/bet_btn.png"
              alt="bet stash button"
              fill
              priority
              className="object-contain"
            />
            <div className="absolute top-0 w-full h-full flex justify-center items-center">
              {`DEPOSIT ${chainId && BaseToken[chainId]}→`}
            </div>
          </button>
          <button
            onClick={() => handleTransfer("withdraw")}
            className="relative w-[10rem] h-[3rem] lg:w-[14rem] lg:h-[3.7rem] cursor-pointer"
          >
            <Image
              src="/bet_btn.png"
              alt="bet stash button"
              fill
              priority
              className="object-contain"
            />
            <div className="absolute top-0 w-full h-full flex justify-center items-center">
              {`WITHDRAW ${chainId && BaseToken[chainId]}←`}
            </div>
          </button>
        </div>

        <div className="flex flex-col items-end">
          <div className="mb-3 md:mb-6 lg:mb-12">BET STASH</div>
          <div className="relative flex items-center">
            <div>
              <div className="">{`${chainId && BaseToken[chainId]}:`}</div>
              <div className="">{betStash.formatted}</div>
            </div>
            <div className="relative w-10 h-10 md:w-12 md:h-12 lg:w-16 lg:h-16 ml-2 lg:ml-4">
              <Image
                src="/stash.svg"
                alt="stash icon"
                fill
                priority
                className="object-contain"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center items-end text-xl lg:text-3xl">
        <button
          onClick={onClose}
          className="relative w-[10rem] h-[3rem] lg:w-[14rem] lg:h-[3.7rem] cursor-pointer"
        >
          <Image
            src="/bet_btn.png"
            alt="bet stash button"
            fill
            priority
            className="object-contain"
          />
          <div className="absolute top-0 w-full h-full flex justify-center items-center">
            OK
          </div>
        </button>
      </div>
    </>
  );
}

export default memo(BetStashModal);
