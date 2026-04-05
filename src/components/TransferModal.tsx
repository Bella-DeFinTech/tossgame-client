"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { Signature } from "ethers";
import { useBalances } from "@/hooks/useBalances";
import { useBetStash } from "@/hooks/useBetStash";
import { useContracts } from "@/hooks/useContracts";
import {
  useAccount,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { parseEther, parseUnits } from "viem";
import { getAccount, signTypedData } from "wagmi/actions";
import { BaseDecimal, BaseToken, Chain } from "@/constants";
import { config } from "@/wagmi";
import Spinner from "./Spinner";
import GameABI from "@/abi/GameABI";

const DEPOSIT_TYPE = {
  Permit: [
    { name: "owner", type: "address" },
    { name: "spender", type: "address" },
    { name: "value", type: "uint256" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ],
};

const WITHDRAW_TYPE = {
  Withdraw: [
    { name: "user", type: "address" },
    { name: "token", type: "address" },
    { name: "tokenAmount", type: "uint256" },
    { name: "tokenPrice", type: "uint256" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ],
};

interface TransferModalProps {
  onClose: () => void;
  onCancel: () => void;
  type: "deposit" | "withdraw";
}

export default function TransferModal({
  onClose,
  type,
  onCancel,
}: TransferModalProps) {
  const [amount, setAmount] = useState<string>("");
  const [error, setError] = useState<string>("");
  const betStash = useBetStash();
  const { tokenBalance } = useBalances();
  const { tokenContract, gameContract } = useContracts();
  const { address, chainId } = useAccount();
  const { connector } = getAccount(config);
  const [hash, setHash] = useState<string>("");
  const [success, setSuccess] = useState<"deposit" | "withdraw" | null>(null);
  const [isPending, setIsPending] = useState<boolean>(false);
  const { data: depositHash, writeContract } = useWriteContract();

  const { data: receipt } = useWaitForTransactionReceipt({
    hash: hash as `0x${string}`,
    chainId,
  });

  const deadline = Math.floor(Date.now() / 1000) + 3600;

  useEffect(() => {
    if (receipt) {
      // console.log("receipt", receipt.status);
      setIsPending(false);
      setSuccess(type);
      betStash.refetch?.();
    }
  }, [receipt, type, betStash]);

  useEffect(() => {
    if (depositHash) {
      // console.log("depositHash", depositHash);
      setHash(depositHash);
    }
  }, [depositHash]);

  const handleWithdraw = useCallback(async () => {
    if (!chainId || !address || !amount) return;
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
          types: WITHDRAW_TYPE,
          primaryType: "Withdraw",
          connector,
          message: {
            user: address,
            token: tokenContract.address,
            tokenAmount: parseUnits(amount, BaseDecimal[chainId]),
            tokenPrice:
              chainId !== Chain.B3
                ? parseUnits(priceData.price.toString(), 30)
                : parseUnits("1", 18),
            nonce,
            deadline,
          },
        });
        const sig = Signature.from(result);
        // console.log("sig", sig);
        // Call withdraw API
        const withdrawResponse = await fetch("/api/withdraw", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user: address,
            token: tokenContract.address,
            tokenAmount: parseUnits(amount, BaseDecimal[chainId]).toString(),
            tokenPrice:
              chainId !== Chain.B3
                ? parseUnits(priceData.price.toString(), 30).toString()
                : parseUnits("1", 18).toString(),
            nonce: nonce.toString(),
            deadline,
            v: sig.v,
            r: sig.r,
            s: sig.s,
            chainId,
          }),
        });
        const withdrawData = await withdrawResponse.json();
        if (!withdrawData.success) {
          throw new Error(withdrawData.error);
        }
        // console.log("Withdraw data:", withdrawData);
        setHash(withdrawData.hash);
      } catch (error) {
        setIsPending(false);
        console.error(error);
        setError("Withdraw failed");
      }
    }
  }, [chainId, address, amount, gameContract, tokenContract, connector, deadline]);

  const handleDeposit = useCallback(async () => {
    if (!chainId || !address || !amount) return;
    if (tokenContract && address && gameContract) {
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

        const nonce = await tokenContract.read.nonces([address]);
        const permitDomain = {
          name: await tokenContract.read.name(),
          version: chainId === Chain.OP ? "2" : "1",
          chainId: chainId,
          verifyingContract: tokenContract.address,
        };
        
        const result = await signTypedData(config, {
          domain: permitDomain,
          types: DEPOSIT_TYPE,
          primaryType: "Permit",
          connector,
          message: {
            owner: address,
            spender: gameContract.address,
            value: parseUnits(amount, BaseDecimal[chainId]),
            nonce,
            deadline: deadline,
          },
        });
        const sig = Signature.from(result);
        // console.log("sig", sig);

        // Call deposit API
        const depositResponse = await fetch("/api/deposit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user: address,
            token: tokenContract.address,
            tokenAmount: parseUnits(amount, BaseDecimal[chainId]).toString(),
            tokenPrice:
              chainId !== Chain.B3
                ? parseUnits(priceData.price.toString(), 30).toString()
                : parseUnits("1", 18).toString(),
            deadline,
            v: sig.v,
            r: sig.r,
            s: sig.s,
            chainId,
          }),
        });

        const depositData = await depositResponse.json();
        if (!depositData.success) {
          throw new Error(depositData.error);
        }
        // console.log("Deposit data:", depositData);
        setHash(depositData.hash);
      } catch (error) {
        setIsPending(false);
        console.error(error);
        setError("Deposit failed");
      }
    }
  }, [chainId, address, amount, tokenContract, gameContract, deadline, connector]);

  const handleDepositEth = useCallback(async () => {
    if (!chainId || !address || !amount || !gameContract) return;
    // console.log("handleDepositEth");
    setIsPending(true);
    writeContract(
      {
        address: gameContract.address,
        abi: GameABI,
        functionName: "deposit",
        gas: BigInt(80000),
        maxPriorityFeePerGas: BigInt(10),
        value: parseEther(amount),
      },
      {
        onError: (error) => {
          console.error("deposit error", error);
          setIsPending(false);
          setError("Deposit failed");
        },
      }
    );
  }, [chainId, address, amount, gameContract, writeContract]);

  const handleConfirm = useCallback(async () => {
    setError("");
    if (!chainId) return;
    if (
      !amount ||
      amount === "" ||
      Number(amount) <= 0 ||
      isNaN(Number(amount))
    ) {
      setError("Please enter a valid amount");
      return;
    }

    const amountValue = parseUnits(amount, BaseDecimal[chainId]);

    if (type === "deposit") {
      const balance = tokenBalance.value;
      // console.log("amountValue", amountValue);
      // console.log("tokenBalance", balance);
      if (amountValue > balance) {
        setError("Not enough funds in your wallet");
        return;
      }
      if (chainId === Chain.B3) {
        await handleDepositEth();
      } else {
        await handleDeposit();
      }
    } else {
      const stashBalance = betStash.value;
      // console.log("amountValue", amountValue);
      // console.log("stashBalance", stashBalance);
      if (amountValue > stashBalance) {
        setError("Not enough funds in BET STASH");
        return;
      }
      await handleWithdraw();
    }
  }, [
    chainId,
    amount,
    type,
    tokenBalance.value,
    handleDeposit,
    handleDepositEth,
    betStash.value,
    handleWithdraw,
  ]);

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (error) setError("");
      setAmount(e.target.value);
    },
    [error]
  );

  return (
    <div className="flex flex-col items-center text-center justify-between h-full lg:py-8 md:text-2xl lg:text-3xl">
      {success ? (
        <div className="flex justify-center items-end h-2/5">
          {type === "deposit" ? "deposit" : "withdrawal"} successful!
        </div>
      ) : (
        <div>
          <h2 className="mb-10">
            you have{" "}
            {type === "deposit" ? tokenBalance.formatted : betStash.formatted}{" "}
            {chainId && BaseToken[chainId]} in{" "}
            {type === "deposit" ? "your wallet" : "BET STASH"}
          </h2>
          <h2 className=" mb-16 text-center">
            how much {chainId && BaseToken[chainId]} do you want to{" "}
            {type === "deposit" ? "Deposit" : "Withdraw"}?
          </h2>
          <div className="w-full px-8">
            <div className="flex gap-5 justify-around">
              <div className="pt-2">
                <input
                  type="number"
                  value={amount}
                  onChange={handleInput}
                  min="0"
                  step="0.1"
                  className="bg-[#F5EED5] text-black text-gl lg:text-xl px-4 h-[90%] outline-none focus:outline-none appearance-none"
                  placeholder="Enter amount"
                />
              </div>
              <button
                onClick={handleConfirm}
                className="relative w-[10rem] h-[3rem] lg:w-[14rem] lg:h-[3.7rem] cursor-pointer"
              >
                <Image
                  src="/bet_btn.png"
                  alt="confirm button"
                  fill
                  priority
                  className="object-contain"
                />
                <div className="absolute top-0 w-full h-full flex justify-center items-center">
                  <div>{type === "deposit" ? "DEPOSIT" : "WITHDRAW"}</div>
                  {isPending && (
                    <div className="ml-2 mb-1">
                      <Spinner />
                    </div>
                  )}
                </div>
              </button>
            </div>
            {error && (
              <div className="text-red-400 text-xs mt-1 lg:ml-3 md:text-base text-left">
                {error}
              </div>
            )}
          </div>
        </div>
      )}

      <button
        onClick={success ? onClose : onCancel}
        className="relative w-[10rem] h-[3rem] lg:w-[14rem] lg:h-[3.7rem] cursor-pointer"
      >
        <Image
          src="/bet_btn.png"
          alt="cancel button"
          fill
          priority
          className="object-contain"
        />
        <div className="absolute top-0 w-full h-full flex justify-center items-center">
          {success ? "OK" : "CANCEL"}
        </div>
      </button>
    </div>
  );
}
