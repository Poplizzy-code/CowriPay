export function parseVoiceCommand(transcript, { allUsers, currentUserId }) {
  const text = transcript.toLowerCase().trim();

  const sendMatch = text.match(/send\s*(?:₦|naira|n)?\s*([\d,.]+)\s*(?:naira)?\s*to\s+(.+)/i);
  if (sendMatch) {
    const amount = Number(sendMatch[1].replace(/,/g, ""));
    const name = sendMatch[2].trim();
    const recipient = allUsers.find(
      (u) => u.id !== currentUserId && u.fullName.toLowerCase().includes(name)
    );
    return { type: "send_money", amount, name, recipient };
  }

  if (/balance/i.test(text)) {
    return { type: "check_balance" };
  }

  if (/(spent|spend).*week|week.*(spent|spend)/i.test(text)) {
    return { type: "weekly_spend" };
  }

  if (/lock.*spending|spending.*lock/i.test(text)) {
    return { type: "lock_spending" };
  }

  return { type: "chat", text: transcript };
}
