"use client";

import { useDisconnect } from "wagmi";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState } from "react";
import { useUserStats } from "@/hooks/useUserStats";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { BaseToken } from "@/constants";
import { useNetworkSync } from "@/hooks/useNetworkSync";

interface OptionsModalProps {
  onClose: () => void;
}

export default function OptionsModal({ onClose }: OptionsModalProps) {
  const [activeTab, setActiveTab] = useState<"stats" | "leaderboard">("stats");
  const { disconnect } = useDisconnect();
  const router = useRouter();
  const stats = useUserStats();
  const leaderboard = useLeaderboard();
  const { chainId } = useNetworkSync();

  const handleDisconnect = () => {
    disconnect();
    router.push("/");
    onClose();
  };

  return (
    <div className="lg:px-16 text-xl lg:text-3xl">
      <div className="flex justify-between mb-4 lg:mb-8">
        <h2
          onClick={() => setActiveTab("stats")}
          className={`cursor-pointer ${
            activeTab === "stats" ? "opacity-100" : "opacity-50"
          }`}
        >
          MY STATS
        </h2>
        <h2
          onClick={() => setActiveTab("leaderboard")}
          className={`cursor-pointer ${
            activeTab === "leaderboard" ? "opacity-100" : "opacity-50"
          }`}
        >
          LEADERBOARD
        </h2>
      </div>

      <div className="mb-4 lg:mb-8 lg:min-h-[300px]">
        {activeTab === "stats" ? (
          <div className="space-y-6">
            <div>TOKENS FLIPPED: {stats?.tokensFlipped || 0}</div>
            <div>WIN RATE: {stats?.winRate || 0}%</div>
            <div>
              TOTAL PROFIT: {stats?.totalProfit || 0}{" "}
              {chainId && BaseToken[chainId]}
            </div>
          </div>
        ) : (
          <div>
            {leaderboard.map((item, idx) => (
              <div
                key={idx}
                className="flex justify-between leading-5 md:leading-normal text-base lg:text-2xl lg:px-10"
              >
                <div className="w-8">{idx + 1}</div>
                <div className="flex-1 ml-[23%]">{item.address}</div>
                <div>{item.prize}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-between absolute bottom-7 md:bottom-10 lg:bottom-12 w-[90%] md:w-[87%] lg:w-[75%] h-[2.1rem] lg:h-[3.7rem]">
        <button
          onClick={onClose}
          className="relative w-[24rem] h-full cursor-pointer"
        >
          <Image
            src="/ok_btn.png"
            alt="ok button"
            fill
            priority
            className="object-contain"
          />
          <div className="absolute top-0 w-full h-full flex justify-center items-center">
            OK
          </div>
        </button>
        <button
          onClick={handleDisconnect}
          className="relative w-[15rem] h-full cursor-pointer"
        >
          <Image
            src="/bet_btn.png"
            alt="disconnect button"
            fill
            priority
            className="object-contain"
          />
          <div className="relative h-[75%] mx-auto">
            <Image
              src="/wallet_dc.svg"
              alt="disconnect icon"
              fill
              priority
              className="object-contain"
            />
          </div>
        </button>
      </div>
    </div>
  );
}
