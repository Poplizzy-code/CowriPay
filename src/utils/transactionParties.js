const TRANSFER_PREFIX = /^Transfer (to|from) /i;

function deriveCounterpartyName(tx) {
  if (tx.counterpartyName) return tx.counterpartyName;
  if (TRANSFER_PREFIX.test(tx.description)) {
    return tx.description.replace(TRANSFER_PREFIX, "");
  }
  return tx.description;
}

export function getTransactionParties(tx, currentUser) {
  const self = { name: currentUser?.fullName || "You", account: currentUser?.accountNumber || "—" };
  const counterparty = { name: deriveCounterpartyName(tx), account: tx.counterpartyAccountNumber || "CowriPay" };

  if (tx.type === "credit") {
    return { from: counterparty, to: self };
  }
  return { from: self, to: counterparty };
}
