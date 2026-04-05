/* eslint-disable no-unused-vars */
import { useUserStats } from "@/hooks/useUserStats";
import { ModalType } from "@/types/modal";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

interface TokenPickBtnProps {
  handleAiRequest: (endpoint: string) => Promise<void>;
  setCurrentModal: (modal: ModalType) => void;
  currentModal: ModalType | null;
  tokenPickDisabled: boolean;
}

export default function TokenPickBtn({
  handleAiRequest,
  setCurrentModal,
  currentModal,
  tokenPickDisabled,
}: TokenPickBtnProps) {
  const stats = useUserStats();
  const [showTip, setShowTip] = useState(false);
  const tipTimer = useRef<NodeJS.Timeout | null>(null);

  const handleTokenPick = useCallback(() => {
    if (!tokenPickDisabled) {
      setCurrentModal(ModalType.TokenPick);
      handleAiRequest("token-pick");
    } else {
      setShowTip(true);
      tipTimer.current = setTimeout(() => {
        setShowTip(false);
        tipTimer.current = null;
      }, 5000);
    }
  }, [handleAiRequest, setCurrentModal, tokenPickDisabled]);

  useEffect(() => {
    return () => {
      if (tipTimer.current) {
        clearTimeout(tipTimer.current);
      }
    };
  }, []);

  return (
    <div className="relative">
      {showTip && (
        <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 text-sm w-[15rem]">
          Need more flips to read your vibe... try a few more!
        </div>
      )}
      <button
        onClick={handleTokenPick}
        disabled={!stats || !!currentModal}
        className={`relative w-[8.2rem] h-[8.2rem] cursor-pointer ${
          tokenPickDisabled || !stats ? "opacity-50" : ""
        }`}
      >
        <Image
          src="/option_btn.png"
          alt="token pick button"
          fill
          priority
          className="object-contain"
        />
        <div className="relative w-[55%] h-full mx-auto flex flex-col items-center justify-center">
          <div className="font-[NotoEmoji] text-3xl mb-1">🪙</div>
          <div>token</div>
          <div>pick</div>
        </div>
      </button>
    </div>
  );
}
