export function generateAccountNumber() {
  let digits = "";
  for (let i = 0; i < 8; i++) {
    digits += Math.floor(Math.random() * 10);
  }
  return `80${digits}`;
}

export function generateBusinessAccountNumber() {
  let digits = "";
  for (let i = 0; i < 8; i++) {
    digits += Math.floor(Math.random() * 10);
  }
  return `90${digits}`;
}

export function generateTransactionId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  let random = "";
  for (let i = 0; i < 8; i++) {
    random += Math.floor(Math.random() * 10);
  }
  return `CPY${y}${m}${d}${random}`;
}
