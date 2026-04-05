/* eslint-disable @typescript-eslint/no-explicit-any */
import { createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { currentChain } from "@/chain";
import { NextResponse } from "next/server";
import GameABI from "@/abi/GameABI";
import { Chain, CONTRACTS } from "@/constants";
import { Redis } from "@upstash/redis";

// Initialize Redis
const redis = new Redis({
  url: process.env.TOSS_KV_REST_API_URL || "",
  token: process.env.TOSS_KV_REST_API_TOKEN || "",
});

// Update user's betting history
async function updateUserBetHistory(address: string, choice: string) {
  const key = `bet_history:${address}`;
  const history = (await redis.get<string[]>(key)) || [];

  // Add new bet record
  history.push(choice);

  // If more than 5 records, remove the oldest
  if (history.length > 5) {
    history.shift();
  }

  // Update Redis
  await redis.set(key, history);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      user,
      token,
      tokenAmount,
      tokenPrice,
      nonce,
      deadline,
      tossResult,
      v,
      r,
      s,
      chainId,
    } = body;

    // validate parameters
    if (
      !user ||
      !token ||
      !tokenAmount ||
      !tokenPrice ||
      !nonce ||
      !deadline ||
      tossResult === undefined ||
      !v ||
      !r ||
      !s ||
      !chainId
    ) {
      return NextResponse.json(
        { error: "Missing required params" },
        { status: 400 }
      );
    }

    // Check deadline
    if (Date.now() > Number(deadline) * 1000) {
      return NextResponse.json({ error: "Signature expired" }, { status: 400 });
    }

    const privateKey = `0x${process.env.OPERATOR_PRIVATE_KEY}`;
    const account = privateKeyToAccount(privateKey as `0x${string}`);

    const walletClient = createWalletClient({
      account,
      chain: currentChain[chainId as keyof typeof currentChain],
      transport: http(),
    });

    // Send transaction
    const transactionParams: any = {
      address: CONTRACTS.GAME[chainId].address,
      abi: GameABI,
      functionName: "tossCoinWithSignature",
      args: [
        {
          user,
          token,
          tokenAmount: BigInt(tokenAmount),
          tokenPrice: BigInt(tokenPrice),
          nonce: BigInt(nonce),
          deadline,
          tossResult,
          v,
          r,
          s,
        },
      ],
    };

    if (chainId !== Chain.HOLESKY) {
      transactionParams.maxPriorityFeePerGas = BigInt(10);
    }

    const hash = await walletClient.writeContract(transactionParams);

    // Update user's betting history
    await updateUserBetHistory(user, tossResult ? "heads" : "tails");

    return NextResponse.json({
      success: true,
      hash: hash.toString(),
    });
  } catch (error: any) {
    console.error("Flip failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
