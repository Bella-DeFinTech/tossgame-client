'use client';

import { useEffect, useState } from "react";
import { Connector } from "wagmi";
import Spinner from "./Spinner";
import Image from "next/image";

export default function ConnectorButton({
  connector,
  onClick,
  isConnected,
  isConnecting,
}: {
  connector: Connector;
  onClick: () => void;
  isConnected: boolean;
  isConnecting: boolean;
}) {
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    (async () => {
      const provider = await connector.getProvider();
      setReady(!!provider);
    })();
  }, [connector]);

  if (!mounted) {
    return null;
  }

  return (
    <button
      className="absolute bottom-1/6 right-1/3 cursor-pointer w-md h-30"
      disabled={!ready || isConnecting}
      onClick={onClick}
      type="button"
    >
      <Image
        src="/connect_btn.png"
        alt="connect button"
        fill
        priority
        className="object-contain"
      />
      <div className="absolute top-0 flex items-center justify-center text-4xl w-full h-full">
        <div>
          {isConnected ? "Disconnect" : "Connect Wallet"}
        </div>
        <div className="ml-2 mb-1">{isConnecting && <Spinner />}</div>
      </div>
    </button>
  );
}
