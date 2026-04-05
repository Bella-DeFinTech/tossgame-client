/* eslint-disable @typescript-eslint/no-explicit-any */
import { Chain } from "@/constants";
import Anthropic from "@anthropic-ai/sdk";
import { Redis } from "@upstash/redis";

// Initialize Redis client
const redis = new Redis({
  url: process.env.TOSS_KV_REST_API_URL || "",
  token: process.env.TOSS_KV_REST_API_TOKEN || "",
});

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// "AI Tips"
export async function generateAITips(userData: any) {
  const recentBets =
    (await redis.get<string[]>(`bet_history:${userData.address}`)) || [];

  // console.log("ai-tips realData: ", userData, recentBets);
  const systemPrompt = `"You are an AI assistant in a blockchain coin-flip game."    
    "Your job is to help the player win by suggesting the next winning bet, based solely on statistical patterns in their historical game data."
    "Never explain your reasoning"
    "Always provide a short suggestion — max 8 words."`;
  const userPrompt = `player historical game data:

- Total games: ${userData.stats.tokensFlipped}
- Heads bets: ${userData.stats.headsBet}
- Tails bets: ${userData.stats.tailsBet}
- Win rate: ${userData.stats.winRate}%
- Recent bets: ${JSON.stringify(recentBets)}

Pick a side of the coin ("HEADS"/"TAILS") for me to win next round, plus a short witty sentence. 
Answer in format: 
SIDE - sentence`;

  const msg = await anthropic.messages.create({
    model: "claude-3-haiku-20240307",
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
    max_tokens: 70,
  });
  return msg.content;
}

// "Chat Popup"
export async function generateChatPopup(userData: any) {
  const recentBets =
    (await redis.get<string[]>(`bet_history:${userData.address}`)) || [];

  // console.log("chat-popup realData: ", userData, recentBets);
  const systemPrompt = `"You are an anime styled casino girl in a blockchain coin-flip game."
        "Your job is to chat with fun and witty words based on a player's historical game data."
        "Your response must be strictly under 15 words."
        "Tone should be friendly, light, sometimes teasing."
        "Praise the player's luck if the player has a winning history."
        "If the player bets mostly one side and wins a lot, praise their choice. Otherwhise tease their stubbornness."
        "If the player is a regular, say something makes the player feels remembered."
        "If the player is a high roller, say something makes the player feels important."`;
  const userPrompt = `player historical game data:
- Total games: ${userData.stats.tokensFlipped}
- Heads bets: ${userData.stats.headsBet}
- Tails bets: ${userData.stats.tailsBet}
- Win rate: ${userData.stats.winRate}%
- Net profit: ${userData.stats.totalProfit} ${
    userData.chainId !== Chain.B3 ? "USDC" : "ETH"
  }
- Recent bets: ${JSON.stringify(recentBets)}

Chat with me, but make sure your chat is strictly under 15 words. Never show word count or other info.`;

  const msg = await anthropic.messages.create({
    model: "claude-3-haiku-20240307",
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
    max_tokens: 80,
  });
  return msg.content;
}

// "Token Pick"
export async function generateTokenPick(userData: any) {
  const recentBets =
    (await redis.get<string[]>(`bet_history:${userData.address}`)) || [];

  // console.log("token-pick realData: ", userData, recentBets);
  const systemPrompt = `"You are an AI investment assistant in a blockchain coin-flip game."
        "Based on a player's historical game data, analyze their play style and recommend one token that best matches that style."
        "There are three styles in total: safe & steady, risk-taker, fun-seeker."
        "Play style should be sole reason for your recommendation."
        "Make your token recommendation random and varied - strictly avoid patterns and ensure equal distribution across all tokens."
        "Explain why but don't mention exact numbers"
        "Your response must be strictly under 20 words."`;
  const userPrompt = `my game data:

- Total games: ${userData.stats.tokensFlipped}
- Heads bets: ${userData.stats.headsBet}
- Tails bets: ${userData.stats.tailsBet}
- Win rate: ${userData.stats.winRate}%
- Net profit: ${userData.stats.totalProfit} ${
    userData.chainId !== Chain.B3 ? "USDC" : "ETH"
  }
- Recent bets: ${JSON.stringify(recentBets)}

Available tokens by style:
Safe & steady: $ARPA, $BEL, $IMX, $ARB, $OP, $CAKE
Risk-taker: $APT, $PEPE, $SHIB, $DOGE  
Fun-seeker:  $B3, $CUDIS, $WIF, $SONIC

Decide my play style and pick ONE token that fits me best. Your response must be strictly under 20 words.`;

  const msg = await anthropic.messages.create({
    model: "claude-3-haiku-20240307",
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
    max_tokens: 100,
  });
  return msg.content;
}
