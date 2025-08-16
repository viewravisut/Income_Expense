"use client";

import { useState, useMemo, useEffect } from "react";
import { PiggyBank } from "lucide-react";

import { TransactionForm } from "@/components/money-balance/transaction-form";
import { TransactionTable } from "@/components/money-balance/transaction-table";
import { AIBudgetTool } from "@/components/money-balance/ai-budget-tool";
import type { Transaction } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const storedTransactions = localStorage.getItem("transactions");
    if (storedTransactions) {
      setTransactions(JSON.parse(storedTransactions));
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem("transactions", JSON.stringify(transactions));
    }
  }, [transactions, isClient]);

  const addTransaction = (transaction: Omit<Transaction, "id" | "date">) => {
    setTransactions((prev) => [
      ...prev,
      {
        ...transaction,
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
      },
    ]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const { income, expense, balance } = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + t.amount, 0);
    const balance = income - expense;
    return { income, expense, balance };
  }, [transactions]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
    }).format(amount);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="py-6 px-4 md:px-8">
        <div className="container mx-auto flex items-center gap-4">
          <PiggyBank className="h-10 w-10 text-primary" />
          <h1 className="text-3xl md:text-4xl font-headline font-bold">
            MoneyBalance
          </h1>
        </div>
      </header>
      <main className="flex-grow container mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-xl">Total Income</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-positive">{formatCurrency(income)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-xl">Total Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-negative">{formatCurrency(expense)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-xl">Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <p
                className={cn(
                  "text-3xl font-bold",
                  balance >= 0 ? "text-positive" : "text-negative"
                )}
              >
                {formatCurrency(balance)}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="font-headline text-2xl">Add Transaction</CardTitle>
              </CardHeader>
              <CardContent>
                <TransactionForm onSubmit={addTransaction} />
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-headline text-2xl">
                  Monthly Overview
                </CardTitle>
                <AIBudgetTool transactions={transactions} />
              </CardHeader>
              <CardContent>
                {isClient && (
                  <TransactionTable
                    transactions={transactions}
                    onDelete={deleteTransaction}
                  />
                )}
                {!isClient && <p>Loading transactions...</p>}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
