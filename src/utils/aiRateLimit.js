const STORAGE_KEY = "cowripay_ai_message_log";
export const DAILY_MESSAGE_LIMIT = 40;

function todayKey() {
  return new Date().toISOString().split("T")[0];
}

function readLog() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function writeLog(log) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(log));
}

export function getMessagesUsedToday(userId) {
  const log = readLog();
  const entry = log[userId];
  return entry?.date === todayKey() ? entry.count : 0;
}

export function canSendAiMessage(userId) {
  return getMessagesUsedToday(userId) < DAILY_MESSAGE_LIMIT;
}

export function recordAiMessage(userId) {
  const log = readLog();
  const today = todayKey();
  const current = log[userId]?.date === today ? log[userId].count : 0;
  log[userId] = { date: today, count: current + 1 };
  writeLog(log);
}
