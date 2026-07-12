import jsPDF from "jspdf";
import { formatCurrency, formatShortDate } from "./format.js";

export function generatePayslipPdf(payrollRun, entry) {
  const doc = new jsPDF({ unit: "pt", format: [320, 520] });
  const centerX = 160;

  doc.setFillColor(13, 43, 85);
  doc.rect(0, 0, 320, 70, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("CowriPay Payroll", centerX, 32, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(payrollRun.businessName, centerX, 50, { align: "center" });

  let y = 100;
  doc.setTextColor(31, 41, 55);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(entry.name, centerX, y, { align: "center" });
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text(entry.role || "Staff", centerX, y, { align: "center" });
  y += 14;
  doc.text(`Period: ${formatShortDate(payrollRun.date)}`, centerX, y, { align: "center" });

  y += 25;
  doc.setDrawColor(225, 224, 217);
  doc.line(30, y, 290, y);
  y += 22;

  const rows = [["Gross Salary", formatCurrency(entry.gross)]];
  Object.entries(entry.deductions || {}).forEach(([key, value]) => {
    if (Number(value) > 0) {
      rows.push([`Deduction — ${key.charAt(0).toUpperCase()}${key.slice(1)}`, `-${formatCurrency(value)}`]);
    }
  });

  doc.setFontSize(9);
  rows.forEach(([label, value]) => {
    doc.setTextColor(137, 135, 129);
    doc.text(label, 30, y);
    doc.setTextColor(31, 41, 55);
    doc.text(String(value), 290, y, { align: "right" });
    y += 20;
  });

  y += 8;
  doc.setDrawColor(225, 224, 217);
  doc.line(30, y, 290, y);
  y += 24;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(16, 150, 100);
  doc.text("Net Pay", 30, y);
  doc.text(formatCurrency(entry.net), 290, y, { align: "right" });

  y += 40;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(220, 38, 38);
  doc.text("DEMO PAYSLIP", centerX, y, { align: "center", angle: 15 });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(160, 160, 160);
  doc.text("CowriPay Demo — Pending CBN Licensing", centerX, 495, { align: "center" });

  doc.save(`CowriPay-Payslip-${payrollRun.id}.pdf`);
}
