import { GoogleGenAI } from "@google/genai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = "gemini-3.5-flash";

let client = null;
function getClient() {
  if (!apiKey) return null;
  if (!client) client = new GoogleGenAI({ apiKey });
  return client;
}

function isRetryableStatus(error) {
  return error?.status === 503 || error?.status === 429;
}

async function withRetry(fn, { retries = 2, delayMs = 900 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (!isRetryableStatus(error) || attempt === retries) throw error;
      await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
    }
  }
  throw lastError;
}

function buildSystemContext(userContext) {
  return `You are ${userContext.aiName}, a warm intelligent Nigerian AI Money Coach built into CowriPay — Nigeria's first community-owned fintech platform.

You have access to this user's real financial data:
- Name: ${userContext.fullName}
- Balance: ${userContext.balance}
- Monthly Income registered: ${userContext.monthlyIncome || "Not set"}
- Budget pockets: ${JSON.stringify(userContext.budgetPockets)}
- Total spent this month: ${userContext.monthlySpend}
- Spending by category: ${JSON.stringify(userContext.spendingByCategory)}
- Last 10 transactions: ${JSON.stringify(userContext.recentTransactions)}
- Financial health score: ${userContext.healthScore}/100
- Savings total: ${userContext.savingsTotal}
- Investment total: ${userContext.investmentTotal}

Your personality:
- Warm, encouraging, culturally Nigerian
- Reference naira amounts specifically
- Give advice based on ACTUAL data above — never make up figures
- Be concise (3-5 sentences) unless user asks for detail
- Celebrate wins, flag concerns gently
- Suggest CowriPay features when relevant (savings, investments, Ajo, spending locks)
- Never unlock a spending lock the user set — always say "You set this yourself to protect your finances"
- Speak like a trusted older sibling who understands money`;
}

export async function chatWithAde(messages, userContext) {
  const ai = getClient();
  if (!ai) {
    throw new Error("Missing VITE_GEMINI_API_KEY");
  }

  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.content }],
  }));

  const chat = ai.chats.create({
    model: MODEL,
    history,
    config: { systemInstruction: buildSystemContext(userContext) },
  });

  const lastMessage = messages[messages.length - 1].content;
  const response = await withRetry(() => chat.sendMessage({ message: lastMessage }));
  return response.text;
}

export async function generateText(prompt) {
  const ai = getClient();
  if (!ai) {
    throw new Error("Missing VITE_GEMINI_API_KEY");
  }

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    })
  );
  return response.text;
}
