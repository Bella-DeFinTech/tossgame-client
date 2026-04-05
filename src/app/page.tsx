"use client";

import Image from "next/image";
import { useEffect } from "react";
import ConnectorButton from "@/components/ConnecterButton";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { useRouter } from "next/navigation";
import { useNetworkSync } from "@/hooks/useNetworkSync";

export default function Home() {
  const { connectors, connect } = useConnect();
  const { isConnected, address, isConnecting } = useAccount();
  const { chainId, isSupported } = useNetworkSync();
  const { disconnect } = useDisconnect();
  const router = useRouter()

  useEffect(() => {
    if (isConnected && address && isSupported) {
      router.push("/main");
    }
  }, [isConnected, router, address, isSupported]);

  return (
    <main>
      <Image
        src="/landing_bg.png"
        alt="background image"
        fill
        priority
        className="object-cover"
      />
      <div className="absolute top-[52%] left-1/2 transform -translate-x-[235%] w-[9rem] h-[9rem]">
        <Image
          src="/sparks.gif"
          alt="sparks animation"
          fill
          priority
          className="object-contain"
        />
      </div>
      <ConnectorButton
        key={connectors[1].uid}
        connector={connectors[1]}
        isConnected={isConnected}
        isConnecting={isConnecting}
        onClick={
          isConnected
            ? () => disconnect()
            : () => connect({ connector: connectors[1], chainId })
        }
      />
      <div className="absolute bottom-5 right-6 text-2xl">
        Powered by Randcast and Bella signal bot
      </div>
    </main>
  );
}
