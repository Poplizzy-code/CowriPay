import jsPDF from "jspdf";
import { formatCurrency, formatFullDateTime } from "./format.js";
import { getTransactionMeta, getTransactionTypeBadge } from "./transactionMeta.js";
import { getTransactionParties } from "./transactionParties.js";

const PAGE_W = 340;
const PAGE_H = 640;
const CENTER_X = PAGE_W / 2;
const MARGIN_X = 32;

// jsPDF's standard Helvetica font has no glyph for ₦ (U+20A6) — it renders as a
// broken bar. Use a plain "N" prefix in the PDF only; on-screen UI keeps the real symbol.
function pdfCurrency(amount) {
  return formatCurrency(amount).replace("₦", "N");
}

function drawWatermark(doc) {
  doc.saveGraphicsState();
  doc.setGState(new doc.GState({ opacity: 0.06 }));
  doc.setTextColor(120, 120, 120);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(46);
  doc.text("DEMO RECEIPT", CENTER_X, PAGE_H / 2, { align: "center", angle: 35 });
  doc.restoreGraphicsState();
}

export function generateReceiptPdf(tx, user) {
  const doc = new jsPDF({ unit: "pt", format: [PAGE_W, PAGE_H] });

  drawWatermark(doc);

  const isCredit = tx.type === "credit";
  const isSuccessful = tx.status === "successful";
  const meta = getTransactionMeta(tx.category);
  const badge = getTransactionTypeBadge(tx);
  const { from, to } = getTransactionParties(tx, user);

  let y = 44;

  doc.setTextColor(13, 43, 85);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("CowriPay", CENTER_X, y, { align: "center" });

  y += 16;
  doc.setDrawColor(201, 146, 43);
  doc.setLineWidth(1.2);
  doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);

  y += 26;
  doc.setTextColor(31, 41, 55);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("TRANSACTION RECEIPT", CENTER_X, y, { align: "center" });

  y += 22;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(107, 114, 128);
  doc.text(`Reference: ${tx.id}`, CENTER_X, y, { align: "center" });
  y += 14;
  doc.text(`Date: ${formatFullDateTime(tx.date)}`, CENTER_X, y, { align: "center" });

  y += 20;
  const barColor = isSuccessful ? [16, 185, 129] : [220, 38, 38];
  doc.setFillColor(...barColor);
  doc.roundedRect(MARGIN_X, y, PAGE_W - MARGIN_X * 2, 24, 6, 6, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(isSuccessful ? "✓ SUCCESSFUL" : "✕ FAILED", CENTER_X, y + 16, { align: "center" });

  y += 46;
  doc.setTextColor(isCredit ? 16 : 31, isCredit ? 150 : 41, isCredit ? 100 : 55);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text(`${isCredit ? "+" : "-"}${pdfCurrency(tx.amount)}`, CENTER_X, y, { align: "center" });

  y += 28;
  const rows = [
    ["Transaction Type", badge],
    ["Description", tx.description],
    ["Budget Category", tx.budgetCategory || meta.label],
    ["From", `${from.name} · ${from.account}`],
    ["To", `${to.name} · ${to.account}`],
    ["Fee", pdfCurrency(tx.fee || 0)],
  ];
  if (tx.balanceAfter !== undefined) rows.push(["Balance After", pdfCurrency(tx.balanceAfter)]);
  rows.push(["Status", isSuccessful ? "Successful" : "Failed"]);

  const tableTop = y;
  const rowHeight = 26;
  const tableWidth = PAGE_W - MARGIN_X * 2;

  rows.forEach(([label, value], i) => {
    const rowY = tableTop + i * rowHeight;
    if (i % 2 === 0) {
      doc.setFillColor(244, 246, 250);
      doc.rect(MARGIN_X, rowY, tableWidth, rowHeight, "F");
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128);
    doc.text(label, MARGIN_X + 10, rowY + rowHeight / 2 + 3);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(31, 41, 55);
    doc.text(String(value), PAGE_W - MARGIN_X - 10, rowY + rowHeight / 2 + 3, {
      align: "right",
      maxWidth: tableWidth * 0.55,
    });
  });

  y = tableTop + rows.length * rowHeight + 20;
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.6);
  doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);

  y += 22;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(140, 140, 140);
  doc.text("This receipt is proof of transaction on the CowriPay demo platform.", CENTER_X, y, {
    align: "center",
    maxWidth: tableWidth,
  });

  y += 18;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(13, 43, 85);
  doc.text("CowriPay — Your money. Your wealth. Your Nigeria.", CENTER_X, y, { align: "center" });

  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(160, 160, 160);
  doc.text("Pending CBN Mobile Money Operator Licensing · cowripay.ng", CENTER_X, y, { align: "center" });

  doc.save(`CowriPay-Receipt-${tx.id}.pdf`);
}
