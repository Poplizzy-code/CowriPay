export function getPeriodBounds(period) {
  const now = new Date();

  if (period === "week") {
    const day = now.getDay();
    const diffToMonday = day === 0 ? 6 : day - 1;
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    start.setDate(now.getDate() - diffToMonday);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    return { start, end };
  }

  if (period === "month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return { start, end };
  }

  if (period === "lastMonth") {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth(), 1);
    return { start, end };
  }

  return { start: null, end: null };
}

export function getDailyBuckets(transactions, userId, period) {
  const { start, end } = getPeriodBounds(period);
  const groupBy = period === "allTime" ? "month" : "day";

  const debits = transactions.filter((t) => {
    if (t.userId !== userId || t.type !== "debit") return false;
    const d = new Date(t.date);
    if (start && d < start) return false;
    if (end && d >= end) return false;
    return true;
  });

  const buckets = [];
  const indexByKey = new Map();

  if (groupBy === "day") {
    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      const key = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
      indexByKey.set(key, buckets.length);
      buckets.push({ key, label, amount: 0 });
    }
  } else if (debits.length === 0) {
    const now = new Date();
    const key = `${now.getFullYear()}-${now.getMonth()}`;
    indexByKey.set(key, 0);
    buckets.push({ key, label: now.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }), amount: 0 });
  } else {
    const now = new Date();
    const dates = debits.map((t) => new Date(t.date).getTime());
    const minDate = new Date(Math.min(...dates));
    const cursor = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
    const endCursor = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    while (cursor < endCursor) {
      const key = `${cursor.getFullYear()}-${cursor.getMonth()}`;
      const label = cursor.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
      indexByKey.set(key, buckets.length);
      buckets.push({ key, label, amount: 0 });
      cursor.setMonth(cursor.getMonth() + 1);
    }
  }

  debits.forEach((t) => {
    const d = new Date(t.date);
    const key = groupBy === "day" ? d.toISOString().split("T")[0] : `${d.getFullYear()}-${d.getMonth()}`;
    const idx = indexByKey.get(key);
    if (idx !== undefined) {
      buckets[idx].amount += Number(t.amount || 0);
    }
  });

  return buckets;
}
