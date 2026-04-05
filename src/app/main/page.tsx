"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import BetStashModal from "@/components/BetStashModal";
import OptionsModal from "@/components/OptionsModal";
import { useAccount } from "wagmi";
import { useRouter } from "next/navigation";
import { useNetworkSync } from "@/hooks/useNetworkSync";
import { ModalType } from "@/types/modal";
import Modal from "@/components/Modal";
import { useBetStash } from "@/hooks/useBetStash";
import FundsModal from "@/components/FundsModal";
import { parseUnits } from "viem";
import FlipModal from "@/components/FlipModal";
import TransferModal from "@/components/TransferModal";
import { useUserStats } from "@/hooks/useUserStats";
import AiTips from "@/components/AiTips";
import ChatPopup from "@/components/ChatPopup";
import TokenPickModal from "@/components/TokenPickModal";
import TokenPickBtn from "@/components/TokenPickBtn";
import { BaseDecimal, BaseToken, Chain } from "@/constants";

export default function Main() {
  const { isConnected, address } = useAccount();
  const router = useRouter();
  const [betAmount, setBetAmount] = useState<string>("1");
  const [isHeads, setIsHeads] = useState<boolean>(true);
  const { isSupported, chainId } = useNetworkSync();
  const [currentModal, setCurrentModal] = useState<ModalType | null>(null);
  const [transferType, setTransferType] = useState<"deposit" | "withdraw">(
    "deposit",
  );
  const [aiTipsText, setAiTipsText] = useState<string>("");
  const [aiTipsOpen, setAiTipsOpen] = useState(false);
  const [aiTipsDisabled, setAiTipsDisabled] = useState(true);
  const [chatPopupText, setChatPopupText] = useState<string>("");
  const [showChatPopup, setShowChatPopup] = useState(false);
  const chatPopupTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const handleAiRequestRef = useRef<typeof handleAiRequest | null>(null);
  const [has1stChatPopup, setHas1stChatPopup] = useState(false);
  const [tokenPickDisabled, setTokenPickDisabled] = useState(false);
  const [tokenPickText, setTokenPickText] = useState("");
  const betStash = useBetStash();
  const stats = useUserStats();

  const closeModal = () => setCurrentModal(null);

  useEffect(() => {
    if (!isConnected || !address || !isSupported) {
      router.push("/");
    }
  }, [isConnected, address, router, isSupported]);

  const minBet = useMemo(() => {
    if (!chainId) return 0;
    switch (chainId) {
      case Chain.B3:
        return Number(parseUnits("0.000004", 18));
      default:
        return 0;
    }
  }, [chainId]);

  const handleFlip = useCallback(() => {
    if (!chainId) return;
    const bet = parseUnits(betAmount, BaseDecimal[chainId]);
    const stash = betStash.value;

    // 1. check betStash >= 0 && bet <= betStash
    if ((minBet && Number(bet) < minBet) || Number(stash) <= 0 || bet > stash) {
      setCurrentModal(ModalType.Funds);
      return;
    }

    setCurrentModal(ModalType.Flip);
    // console.log(
    //   "Flipping with bet:",
    //   betAmount,
    //   "Choice:",
    //   isHeads ? "Heads" : "Tails"
    // );
  }, [chainId, betAmount, betStash.value, minBet]);

  const handleAiRequest = useCallback(
    async (endpoint: string) => {
      try {
        // console.log("stats:", stats);
        const response = await fetch(`/api/${endpoint}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            stats,
            address,
            chainId,
          }),
        });
        const data = await response.json();
        // console.log(`Response from ${endpoint}:`, data.result[0].text);
        if (endpoint === "ai-tips" && data) {
          setAiTipsText(data.result[0].text);
          localStorage.setItem("hasFlipped", "false");
        } else if (endpoint === "chat-popup" && data) {
          setChatPopupText(data.result[0].text);
          setShowChatPopup(true);
        } else if (endpoint === "token-pick" && data) {
          setTokenPickText(data.result[0].text);
          // Reset flip count
          localStorage.setItem("tokenPickFlips", "0");
          setTokenPickDisabled(true);
        }
      } catch (error) {
        console.error(`Error calling ${endpoint}:`, error);
      }
    },
    [stats, address, chainId],
  );

  useEffect(() => {
    handleAiRequestRef.current = handleAiRequest;
  }, [handleAiRequest]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const hasFlipped = localStorage.getItem("hasFlipped");
      const flips = localStorage.getItem("tokenPickFlips");
      setTokenPickDisabled(Number(flips) < 3 && flips !== null);
      if (hasFlipped === null) {
        setAiTipsDisabled(false);
      } else {
        setAiTipsDisabled(hasFlipped !== "true");
      }
    }

    // Listen flip complete event
    const handleFlipComplete = () => {
      if (handleAiRequestRef.current) handleAiRequestRef.current("chat-popup");
      setAiTipsDisabled(false);
      localStorage.setItem("hasFlipped", "true");

      // Update token pick flip count
      const flips = Number(localStorage.getItem("tokenPickFlips") || "0");
      const newFlips = flips + 1;
      localStorage.setItem("tokenPickFlips", newFlips.toString());
      if (newFlips >= 3) {
        setTokenPickDisabled(false);
      }
    };
    window.addEventListener("flipComplete", handleFlipComplete);
    return () => window.removeEventListener("flipComplete", handleFlipComplete);
  }, []);

  const handleTokenPickClose = () => {
    closeModal();
    setTokenPickText("");
  };

  useEffect(() => {
    if (!has1stChatPopup && stats) {
      chatPopupTimeoutRef.current = setTimeout(() => {
        // console.log("show chat popup");
        handleAiRequest("chat-popup");
        setHas1stChatPopup(true);
        chatPopupTimeoutRef.current = null;
      }, 15000);
    }

    return () => {
      if (chatPopupTimeoutRef.current) {
        clearTimeout(chatPopupTimeoutRef.current);
      }
    };
  }, [handleAiRequest, stats, has1stChatPopup]);

  const handleAiTipsClick = useCallback(() => {
    setAiTipsOpen(true);
    if (!aiTipsDisabled) handleAiRequest("ai-tips");
  }, [handleAiRequest, aiTipsDisabled]);

  const handleAiTipsClose = () => {
    setAiTipsOpen(false);
    setAiTipsText("");
    setAiTipsDisabled(true);
  };

  const handleChatPopupClose = useCallback(() => {
    setShowChatPopup(false);
    setChatPopupText("");
  }, []);

  return (
    <main className="h-dvh py-10">
      <div className="mx-auto mb-10 w-4/5 h-[75%] relative">
        <Image
          src="/main_bg.png"
          alt="main page background image"
          fill
          priority
          className="object-contain"
        />
      </div>
      <div className="absolute top-5 left-5 w-[12rem] h-[6rem]">
        <Image
          src="/logo.svg"
          alt="game logo"
          fill
          priority
          className="object-contain"
        />
      </div>
      <a
        className="absolute top-5 right-5 w-[2rem] h-[2.7rem] cursor-pointer"
        href="/tutorial.pdf"
        target="_blank"
      >
        <Image
          src="/tutorial.svg"
          alt="tutorial"
          fill
          priority
          className="object-contain"
        />
      </a>

      {/* 游戏控制区域 */}
      <div className="absolute bottom-0 px-5 lg:px-[8%] pb-16 pt-40 w-screen flex justify-between items-end text-lg lg:text-2xl z-50 overflow-y-scroll">
        {/* 左侧下注区域 */}
        <div>
          <div className="mb-5">
            <div className="mb-2">BET {chainId && BaseToken[chainId]}</div>
            <div className="flex gap-2">
              {["1", "5", "10", "50", "100"].map((amount) => (
                <button
                  key={amount}
                  onClick={() => setBetAmount(amount)}
                  className={`w-14 h-14 rounded-lg text-xl font-bold transition-all duration-200 hover:scale-105 ${
                    betAmount === amount
                      ? "bg-[#F5EED5] text-black shadow-lg scale-105"
                      : "bg-gray-600 text-white hover:bg-gray-500"
                  }`}
                >
                  {amount}
                </button>
              ))}
            </div>
          </div>

          {/* 硬币面选择开关 */}
          <div className="flex items-center relative w-[14rem] lg:w-[17rem] justify-between">
            <div>HEADS</div>
            <button
              onClick={() => setIsHeads(!isHeads)}
              className="relative w-[5.5rem] h-[3rem] mb-1 cursor-pointer z-50 hover:cursor-pointer"
              type="button"
            >
              <Image
                src="/toggle.png"
                alt="toggle button"
                fill
                priority
                className={`object-contain ${isHeads ? "" : "scale-x-[-1]"}`}
              />
            </button>
            <div>TAILS</div>
          </div>
        </div>

        <div className="flex items-end justify-between">
          {/* AI Tips 按钮 */}
          <div className="relative mr-2 flex-col flex justify-end">
            <AiTips
              aiTipsOpen={aiTipsOpen}
              aiTipsDisabled={aiTipsDisabled}
              text={aiTipsText}
              onClose={handleAiTipsClose}
            />
            <button
              onClick={handleAiTipsClick}
              disabled={!stats || aiTipsOpen}
              className={`relative w-[5.5rem] h-[8rem] hover:cursor-pointer ${
                aiTipsDisabled || !stats ? "opacity-50" : ""
              }`}
              type="button"
            >
              <Image
                src="/btn_6.png"
                alt="ai tips button"
                fill
                priority
                className="object-contain"
              />
              <div className="absolute top-0 w-full h-full flex flex-col justify-center items-center text-xl">
                <div className="font-[NotoEmoji] text-3xl">💡</div>
                <div>ai</div>
                <div>tips</div>
              </div>
            </button>
          </div>
          {/* 中间翻转按钮 */}
          <button
            onClick={handleFlip}
            className="relative w-[17rem] h-[8rem] hover:cursor-pointer"
            type="button"
          >
            <Image
              src="/flip_btn.png"
              alt="flip button"
              fill
              priority
              className="object-contain"
            />
            <div className="absolute top-0 w-full h-full flex justify-center items-center text-5xl">
              FLIP!
            </div>
          </button>
        </div>

        {/* 右侧按钮组 */}
        <div className="flex items-end gap-5">
          <div className="flex flex-col">
            <div>You have {betStash.formatted}</div>
            <div className="mb-2">{`${
              chainId && BaseToken[chainId]
            } in Stash`}</div>
            <button
              onClick={() => setCurrentModal(ModalType.BetStash)}
              className="relative w-[14.6rem] h-[4rem] cursor-pointer"
            >
              <Image
                src="/bet_btn.png"
                alt="bet stash button"
                fill
                priority
                className="object-contain"
              />
              <div className="absolute top-0 w-full h-full flex justify-center items-center text-[1.7rem]">
                BET STASH
              </div>
            </button>
          </div>
          {/* Token Pick 按钮 */}
          <TokenPickBtn
            handleAiRequest={handleAiRequest}
            currentModal={currentModal}
            setCurrentModal={setCurrentModal}
            tokenPickDisabled={tokenPickDisabled}
          />
          <button
            onClick={() => setCurrentModal(ModalType.Options)}
            className="relative w-[8.2rem] h-[8.2rem] cursor-pointer"
          >
            <Image
              src="/option_btn.png"
              alt="option button bg"
              fill
              priority
              className="object-contain"
            />
            <div className="relative w-[55%] h-full mx-auto">
              <Image
                src="/option.svg"
                alt="option button"
                fill
                priority
                className="object-contain"
              />
            </div>
          </button>
        </div>
      </div>

      {showChatPopup && (
        <ChatPopup text={chatPopupText} onClose={handleChatPopupClose} />
      )}

      {/* Modals */}
      <Modal isOpen={currentModal !== null} onClose={closeModal}>
        {currentModal === ModalType.BetStash && (
          <BetStashModal
            setCurrentModal={setCurrentModal}
            onClose={closeModal}
            setTransferType={setTransferType}
          />
        )}
        {currentModal === ModalType.Options && (
          <OptionsModal onClose={closeModal} />
        )}
        {currentModal === ModalType.Funds && (
          <FundsModal onClose={closeModal} />
        )}
        {currentModal === ModalType.Transfer && (
          <TransferModal
            type={transferType}
            onCancel={() => setCurrentModal(ModalType.BetStash)}
            onClose={closeModal}
          />
        )}
        {currentModal === ModalType.Flip && (
          <FlipModal
            betAmount={betAmount}
            isHeads={isHeads}
            onClose={closeModal}
          />
        )}
        {currentModal === ModalType.TokenPick && (
          <TokenPickModal text={tokenPickText} onClose={handleTokenPickClose} />
        )}
      </Modal>
    </main>
  );
}
