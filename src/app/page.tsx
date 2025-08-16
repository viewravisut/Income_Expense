"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { PiggyBank, Calendar, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";

import { TransactionForm } from "@/components/money-balance/transaction-form";
import { TransactionTable } from "@/components/money-balance/transaction-table";
import { AIBudgetTool } from "@/components/money-balance/ai-budget-tool";
import { ProfileSwitcher } from "@/components/money-balance/profile-switcher";
import { DownloadPDFButton } from "@/components/money-balance/download-pdf-button";
import type { Transaction, Profile } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { OverviewChart } from "@/components/money-balance/overview-chart";
import { CategorySummary } from "@/components/money-balance/category-summary";

export default function Home() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentProfileId, setCurrentProfileId] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [today, setToday] = useState<Date | null>(null);
  const { setTheme, theme } = useTheme();
  const monthlyOverviewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsClient(true);
    setToday(new Date());

    const storedProfiles = localStorage.getItem("profiles");
    if (storedProfiles) {
      const initialProfiles = JSON.parse(storedProfiles);
      setProfiles(initialProfiles);

      const storedProfileId = localStorage.getItem("currentProfileId");
      if (storedProfileId) {
        const parsedProfileId = JSON.parse(storedProfileId);
        if (initialProfiles.some((p: Profile) => p.id === parsedProfileId)) {
          setCurrentProfileId(parsedProfileId);
        } else if (initialProfiles.length > 0) {
          setCurrentProfileId(initialProfiles[0].id);
        }
      } else if (initialProfiles.length > 0) {
        setCurrentProfileId(initialProfiles[0].id);
      }
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      if (profiles.length > 0) {
        localStorage.setItem("profiles", JSON.stringify(profiles));
      } else {
        localStorage.removeItem("profiles");
      }
    }
  }, [profiles, isClient]);

  useEffect(() => {
    if (isClient && currentProfileId) {
      localStorage.setItem("currentProfileId", JSON.stringify(currentProfileId));
      const storedTransactions = localStorage.getItem(
        `transactions_${currentProfileId}`
      );
      setTransactions(storedTransactions ? JSON.parse(storedTransactions) : []);
    } else if (isClient) {
      setTransactions([]);
      localStorage.removeItem("currentProfileId");
    }
  }, [currentProfileId, isClient]);

  useEffect(() => {
    if (isClient && currentProfileId) {
      localStorage.setItem(
        `transactions_${currentProfileId}`,
        JSON.stringify(transactions)
      );
    }
  }, [transactions, currentProfileId, isClient]);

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

  const createProfile = (name: string) => {
    const newProfile: Profile = { id: crypto.randomUUID(), name };
    setProfiles((prev) => [...prev, newProfile]);
    setCurrentProfileId(newProfile.id);
  };

  const selectProfile = (id: string) => {
    setCurrentProfileId(id);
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

  const dailyAllowance = useMemo(() => {
    if (!today) return 0;
    const lastDayOfMonth = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0
    ).getDate();
    const remainingDays = lastDayOfMonth - today.getDate() + 1;
    if (balance <= 0 || remainingDays <= 0) {
      return 0;
    }
    return balance / remainingDays;
  }, [balance, today]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
    }).format(amount);
  };

  if (!isClient) {
    return null; // Render nothing on the server
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="py-6 px-4 md:px-8">
        <div className="container mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PiggyBank className="h-10 w-10 text-primary" />
            <h1 className="text-3xl md:text-4xl font-headline font-bold">
              MoneyBalance
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <ProfileSwitcher
              profiles={profiles}
              currentProfileId={currentProfileId}
              onCreate={createProfile}
              onSelect={selectProfile}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-grow container mx-auto px-4 md:px-8 py-8">
        {!currentProfileId ? (
          <Card className="text-center p-8">
            <CardTitle className="font-headline text-2xl mb-4">
              Welcome to MoneyBalance
            </CardTitle>
            <CardContent>
              <p>Create a profile to start tracking your finances.</p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline text-xl">
                    Total Income
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-positive">
                    {formatCurrency(income)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline text-xl">
                    Total Expenses
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-negative">
                    {formatCurrency(expense)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline text-xl">
                    Balance
                  </CardTitle>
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
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="font-headline text-xl">
                    Daily Allowance
                  </CardTitle>
                  <Sun className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">
                    {formatCurrency(dailyAllowance)}
                  </p>
                  {today && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 pt-1">
                      <Calendar className="h-3 w-3" />
                      {today.toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-1">
                <Card className="sticky top-8">
                  <CardHeader>
                    <CardTitle className="font-headline text-2xl">
                      Add Transaction
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <TransactionForm onSubmit={addTransaction} />
                  </CardContent>
                </Card>
              </div>
              <div className="lg:col-span-2">
                <Card ref={monthlyOverviewRef}>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="font-headline text-2xl">
                      Monthly Overview
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <AIBudgetTool transactions={transactions} />
                      <DownloadPDFButton elementRef={monthlyOverviewRef} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <TransactionTable
                      transactions={transactions}
                      onDelete={deleteTransaction}
                    />
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <OverviewChart transactions={transactions} />
                <CategorySummary transactions={transactions} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
