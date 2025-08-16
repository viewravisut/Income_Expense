"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { getAISuggestions } from "@/lib/actions";
import type { Transaction } from "@/lib/types";
import { Skeleton } from "../ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

interface AIBudgetToolProps {
  transactions: Transaction[];
}

export function AIBudgetTool({ transactions }: AIBudgetToolProps) {
  const [suggestions, setSuggestions] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGetSuggestions = async () => {
    setIsLoading(true);
    setError(null);
    setSuggestions("");
    try {
      const result = await getAISuggestions(transactions);
      setSuggestions(result);
    } catch (e) {
      setError("Failed to get suggestions. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button onClick={handleGetSuggestions} variant="outline">
          <Sparkles className="mr-2 h-4 w-4" />
          AI Budgeting Tool
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-headline text-2xl">
            AI Budgeting Suggestions
          </SheetTitle>
          <SheetDescription>
            Here are some AI-powered suggestions to help you manage your budget
            more effectively.
          </SheetDescription>
        </SheetHeader>
        <div className="py-4 space-y-4">
          {isLoading && (
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          )}
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {suggestions && (
            <div className="prose prose-sm dark:prose-invert max-w-none text-foreground whitespace-pre-wrap font-body">
              {suggestions}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
