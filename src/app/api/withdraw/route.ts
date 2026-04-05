/* eslint-disable @typescript-eslint/no-explicit-any */
import { createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { currentChain } from "@/chain";
import { NextResponse } from "next/server";
import GameABI from "@/abi/GameABI";
import { Chain, CONTRACTS } from "@/constants";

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
      functionName: "withdrawTokenWithSignature",
      args: [
        {
          user,
          token,
          tokenAmount: BigInt(tokenAmount),
          tokenPrice: BigInt(tokenPrice),
          deadline,
          nonce: BigInt(nonce),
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

    return NextResponse.json({
      success: true,
      hash: hash.toString(),
    });
  } catch (error: any) {
    console.error("Withdraw failed: ", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
