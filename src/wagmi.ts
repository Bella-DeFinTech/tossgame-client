import {
  cookieStorage,
  createConfig,
  createStorage,
  fallback,
  http,
  webSocket,
} from "wagmi";
import { chains, op } from "./chain";
import { injected, metaMask } from "wagmi/connectors";
import { b3, holesky } from "viem/chains";

export const config = createConfig({
  chains,
  connectors: [injected(), metaMask()],
  ssr: true,
  storage: createStorage({
    storage: cookieStorage,
  }),
  transports: {
    [b3.id]: http(),
    [op.id]: http(),
    [holesky.id]: fallback([
      webSocket(
        process.env.NEXT_PUBLIC_HOLESKY_WSS_RPC_URL || "",
        {
          retryCount: 5,
          reconnect: true,
          retryDelay: 1000,
          timeout: 60_000,
        }
      ),
      http(
        process.env.NEXT_PUBLIC_HOLESKY_RPC_URL || ""
      ),
    ]),
  },
});
