export function appendDigit(raw, digit) {
  if (raw === "0") return digit;

  const dotIndex = raw.indexOf(".");
  if (dotIndex !== -1 && raw.length - dotIndex - 1 >= 2) return raw;
  if (raw.replace(".", "").length >= 12) return raw;

  return raw + digit;
}

export function appendDecimal(raw) {
  if (raw.includes(".")) return raw;
  return raw + ".";
}

export function backspace(raw) {
  if (raw.length <= 1) return "0";
  const next = raw.slice(0, -1);
  return next === "" ? "0" : next;
}

export function addChipAmount(raw, chipValue) {
  const current = parseFloat(raw) || 0;
  const next = Math.round((current + chipValue) * 100) / 100;
  return String(next);
}

export function formatAmountDisplay(raw) {
  const [intPart, decPart] = raw.split(".");
  const formattedInt = Number(intPart || "0").toLocaleString("en-NG");
  return decPart === undefined ? formattedInt : `${formattedInt}.${decPart}`;
}

export function parseAmount(raw) {
  return Number(raw) || 0;
}
