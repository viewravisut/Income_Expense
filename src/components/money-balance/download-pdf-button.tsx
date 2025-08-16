"use client";

import { useState } from "react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Transaction } from "@/lib/types";
import { format } from "date-fns";

// Extend jsPDF with autoTable
declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

interface DownloadPDFButtonProps {
  transactions: Transaction[];
  income: number;
  expense: number;
  month: string;
}

export function DownloadPDFButton({
  transactions,
  income,
  expense,
  month,
}: DownloadPDFButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const formatCurrencyForPDF = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "yyyy-MM-dd");
  };

  const handleDownload = async () => {
    setIsLoading(true);

    try {
      const doc = new jsPDF();
      
      // Title
      doc.setFontSize(18);
      doc.text(`Monthly Overview for ${month}`, 14, 22);

      // Summary
      doc.setFontSize(12);
      doc.text(`Total Income: ${formatCurrencyForPDF(income)}`, 14, 32);
      doc.text(`Total Expenses: ${formatCurrencyForPDF(expense)}`, 14, 40);
      doc.text(`Balance: ${formatCurrencyForPDF(income - expense)}`, 14, 48);

      // Table
      const tableColumn = ["Date", "Type", "Category", "Amount"];
      const tableRows: (string | number)[][] = [];

      transactions
        .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .forEach(transaction => {
            const transactionData = [
                formatDate(transaction.date),
                transaction.type,
                transaction.category,
                formatCurrencyForPDF(transaction.amount)
            ];
            tableRows.push(transactionData);
        });

      doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 60,
        headStyles: { fillColor: [34, 139, 230] }, // Soft Blue from theme
        theme: 'striped',
      });

      doc.save(`MoneyBalance-${month.replace(" ", "-")}.pdf`);

    } catch (error) {
      console.error("Failed to generate PDF", error);
      // You might want to show an error toast here
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button onClick={handleDownload} disabled={isLoading || transactions.length === 0} variant="outline">
      <Download className="mr-2 h-4 w-4" />
      {isLoading ? "Downloading..." : "Download PDF"}
    </Button>
  );
}
