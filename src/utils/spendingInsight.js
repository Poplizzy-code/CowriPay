import { generateText } from "../services/geminiService.js";
import { formatCurrency } from "./format.js";

export async function generateSpendingInsight(periodLabel, categoryBreakdown, totalSpent) {
  const prompt = `You are CowriPay's AI financial analyst. Based on this user's spending data for ${periodLabel}, write EXACTLY ONE short sentence of insight or advice. Be specific, reference the actual numbers given, and be encouraging or gently cautionary where relevant. Do not use more than one sentence. Do not add greetings, sign-offs, or markdown.

Total spent: ${formatCurrency(totalSpent)}
Breakdown: ${JSON.stringify(categoryBreakdown)}

Give me one sentence of insight on my spending.`;

  const reply = await generateText(prompt);
  return reply.trim();
}
