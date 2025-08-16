"use client";

import { forwardRef } from "react";
import { Trash2, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import type { Transaction } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { ScrollArea } from "../ui/scroll-area";

interface TransactionTableProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

const categoryEmojis: Record<string, string> = {
    "food": "🍔",
    "transport": "🚌",
    "transfer": "💸",
    "shopping": "🛍️",
    "entertainment": "🎭",
    "bills": "🧾",
    "income": "💰",
    "other": "✍️",
};

export const TransactionTable = forwardRef<HTMLDivElement, TransactionTableProps>(
  ({ transactions, onDelete }, ref) => {

    const handleDelete = (id: string) => {
      onDelete(id);
    };

    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat("th-TH", {
        style: "currency",
        currency: "THB",
      }).format(amount);
    };

    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    };

    const getCategoryDisplay = (category: string) => {
        const lowerCaseCategory = category.toLowerCase();
        const emoji = categoryEmojis[lowerCaseCategory] || categoryEmojis['other'];
        return `${emoji} ${category}`;
    }

    const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
      <div ref={ref}>
        {transactions.length === 0 ? (
          <div className="text-center text-muted-foreground h-96 flex flex-col justify-center items-center">
            <p className="font-headline text-xl">No transactions for this month.</p>
            <p>Add a new transaction or select a different month.</p>
          </div>
        ) : (
          <ScrollArea className="h-96">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Type</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      {transaction.type === "income" ? (
                        <ArrowUpCircle className="h-5 w-5 text-positive" />
                      ) : (
                        <ArrowDownCircle className="h-5 w-5 text-negative" />
                      )}
                    </TableCell>
                    <TableCell className="font-medium capitalize">{getCategoryDisplay(transaction.category)}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(transaction.date)}</TableCell>
                    <TableCell
                      className={cn(
                        "text-right font-semibold",
                        transaction.type === "income"
                          ? "text-positive"
                          : "text-negative"
                      )}
                    >
                      {formatCurrency(transaction.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle className="font-headline">Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete this transaction.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(transaction.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        )}
      </div>
    );
  }
);

TransactionTable.displayName = 'TransactionTable';
