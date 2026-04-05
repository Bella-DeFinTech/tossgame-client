export const maxDuration = 200;

import { NextResponse } from "next/server";
import { createPublicClient, http, decodeEventLog } from "viem";
import { holesky, op } from "@/chain";
import GameABI from "@/abi/GameABI";
import { CONTRACTS } from "@/constants";

// Estimated block time (seconds)
const BLOCK_TIME_SECONDS = {
  10: 2, // OP chain: approximately 2 seconds per block
  17000: 12, // Holesky: approximately 12 seconds per block
};

interface TossStats {
  heads: {
    bets: number;
    results: number;
    winRate: number;
  };
  tails: {
    bets: number;
    results: number;
    winRate: number;
  };
  totalBets: number;
  totalResults: number;
}

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("Authorization");

    if (!authHeader || !authHeader.startsWith("Basic ")) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        {
          status: 401,
          headers: {
            "WWW-Authenticate": 'Basic realm="Stats API"',
          },
        },
      );
    }

    // Decode Basic Auth
    const base64Credentials = authHeader.split(" ")[1];
    const credentials = Buffer.from(base64Credentials, "base64").toString(
      "ascii",
    );
    const [username, password] = credentials.split(":");

    const expectedUsername = process.env.STATS_USERNAME;
    const expectedPassword = process.env.STATS_PASSWORD;

    if (username !== expectedUsername || password !== expectedPassword) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 },
      );
    }

    const url = new URL(request.url);
    const chainId = parseInt(url.searchParams.get("chainId") || "10");
    const days = Math.min(parseInt(url.searchParams.get("days") || "7"), 7); // Maximum 7 days
    if (days !== 1 && days !== 3 && days !== 7) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid days parameter. Must be 1, 3, or 7.",
        },
        { status: 400 },
      );
    }
    const chain = chainId === 17000 ? holesky : op;
    const gameContractAddress =
      CONTRACTS.GAME[chainId as keyof typeof CONTRACTS.GAME].address;

    if (!gameContractAddress) {
      return NextResponse.json(
        {
          success: false,
          error: "Game contract address not configured for this chain",
        },
        { status: 400 },
      );
    }

    const publicClient = createPublicClient({
      chain,
      transport: http(),
    });

    // Get current block number
    const currentBlock = await publicClient.getBlockNumber();

    // Calculate start block number (days ago)
    const blockTime =
      BLOCK_TIME_SECONDS[chainId as keyof typeof BLOCK_TIME_SECONDS] || 2;
    const blocksPerDay = Math.floor((24 * 60 * 60) / blockTime);
    const startBlock = currentBlock - BigInt(blocksPerDay * days);

    // console.log(
    //   `Fetching events from block ${startBlock} to ${currentBlock} (${days} days)`,
    // );

    const stats: TossStats = {
      heads: { bets: 0, results: 0, winRate: 0 },
      tails: { bets: 0, results: 0, winRate: 0 },
      totalBets: 0,
      totalResults: 0,
    };

    // Paginated event query (10000 blocks per query)
    const BLOCKS_PER_PAGE = BigInt(10000);

    for (
      let fromBlock = startBlock;
      fromBlock <= currentBlock;
      fromBlock += BLOCKS_PER_PAGE
    ) {
      const toBlock =
        fromBlock + BLOCKS_PER_PAGE - BigInt(1) > currentBlock
          ? currentBlock
          : fromBlock + BLOCKS_PER_PAGE - BigInt(1);

      // console.log(`Querying blocks ${fromBlock} to ${toBlock}`);

      try {
        // Query CoinTossRequest events
        const requestLogs = await publicClient.getLogs({
          address: gameContractAddress,
          fromBlock,
          toBlock,
        });

        // Query CoinTossResult events
        const resultLogs = await publicClient.getLogs({
          address: gameContractAddress,
          fromBlock,
          toBlock,
        });

        // Count CoinTossRequest events (betting data)
        for (const log of requestLogs) {
          try {
            const decoded = decodeEventLog({
              abi: GameABI,
              data: log.data,
              topics: log.topics,
            });

            if (decoded.eventName === "CoinTossRequest") {
              const { tossResult } = decoded.args;
              stats.totalBets++;

              if (tossResult) {
                stats.heads.bets++;
              } else {
                stats.tails.bets++;
              }
            }
          } catch (error) {
            console.warn("Failed to decode CoinTossRequest log:", error);
          }
        }

        // Count CoinTossResult events (result data)
        const requestResultMap = new Map<
          string,
          { requestBet: boolean; resultWon: boolean }
        >();

        // First collect all request betting choices
        for (const log of requestLogs) {
          try {
            const decoded = decodeEventLog({
              abi: GameABI,
              data: log.data,
              topics: log.topics,
            });

            if (decoded.eventName === "CoinTossRequest") {
              const { requestId, tossResult } = decoded.args;
              requestResultMap.set(requestId, {
                requestBet: tossResult,
                resultWon: false,
              });
            }
          } catch (error) {
            console.warn(
              "Failed to decode CoinTossRequest for mapping:",
              error,
            );
          }
        }

        // Then process result events
        for (const log of resultLogs) {
          try {
            const decoded = decodeEventLog({
              abi: GameABI,
              data: log.data,
              topics: log.topics,
            });

            if (decoded.eventName === "CoinTossResult") {
              const { requestId, tossResult, isWon } = decoded.args;
              stats.totalResults++;

              // Count actual result distribution
              if (tossResult) {
                stats.heads.results++;
              } else {
                stats.tails.results++;
              }

              // Calculate win rate - based on user's betting choice and whether they won
              const requestData = requestResultMap.get(requestId);
              if (requestData) {
                const userBetHeads = requestData.requestBet;
                if (isWon) {
                  // User won, meaning their betting choice was correct
                  if (userBetHeads) {
                    // User bet heads and won
                    stats.heads.winRate++;
                  } else {
                    // User bet tails and won
                    stats.tails.winRate++;
                  }
                }
              }
            }
          } catch (error) {
            console.warn("Failed to decode CoinTossResult log:", error);
          }
        }
      } catch (error) {
        console.warn(
          `Failed to query blocks ${fromBlock} to ${toBlock}:`,
          error,
        );
      }
    }

    // Calculate ratios and win rates
    const headsRatio =
      stats.totalBets > 0 ? stats.heads.bets / stats.totalBets : 0;
    const tailsRatio =
      stats.totalBets > 0 ? stats.tails.bets / stats.totalBets : 0;

    const headsResultRatio =
      stats.totalResults > 0 ? stats.heads.results / stats.totalResults : 0;
    const tailsResultRatio =
      stats.totalResults > 0 ? stats.tails.results / stats.totalResults : 0;

    const headsWinRate =
      stats.heads.bets > 0 ? stats.heads.winRate / stats.heads.bets : 0;
    const tailsWinRate =
      stats.tails.bets > 0 ? stats.tails.winRate / stats.tails.bets : 0;

    return NextResponse.json({
      success: true,
      data: {
        period: `${days} days`,
        chainId,
        totalBets: stats.totalBets,
        totalResults: stats.totalResults,
        // 1. heads and tails betting ratio
        betRatio: {
          heads: Number(headsRatio.toFixed(2)),
          tails: Number(tailsRatio.toFixed(2)),
        },
        // 2. heads and tails result ratio
        resultRatio: {
          heads: Number(headsResultRatio.toFixed(2)),
          tails: Number(tailsResultRatio.toFixed(2)),
        },
        // 3. heads and tails betting win rate
        winRate: {
          heads: Number(headsWinRate.toFixed(2)),
          tails: Number(tailsWinRate.toFixed(2)),
        },
        // Raw data
        raw: {
          headsBets: stats.heads.bets,
          tailsBets: stats.tails.bets,
          headsResults: stats.heads.results,
          tailsResults: stats.tails.results,
          headsWins: stats.heads.winRate,
          tailsWins: stats.tails.winRate,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
