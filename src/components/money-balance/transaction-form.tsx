"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  category: z
    .string()
    .min(1, { message: "Please select or enter a category." }),
  customCategory: z.string().optional(),
  amount: z.coerce
    .number({ invalid_type_error: "Please enter a valid amount." })
    .positive({ message: "Amount must be a positive number." }),
  type: z.enum(["income", "expense"], {
    required_error: "Please select a transaction type.",
  }),
}).refine(data => {
    if (data.type === 'expense' && data.category === 'other' && !data.customCategory) {
        return false;
    }
    return true;
}, {
    message: "Please specify the category",
    path: ["customCategory"],
});


type TransactionFormValues = z.infer<typeof formSchema>;

interface TransactionFormProps {
  onSubmit: (data: Omit<TransactionFormValues, 'customCategory'>) => void;
}

const categories = [
    { value: "food", label: "🍔 Food" },
    { value: "transport", label: "🚌 Transport" },
    { value: "transfer", label: "💸 Transfer" },
    { value: "shopping", label: "🛍️ Shopping" },
    { value: "entertainment", label: "🎭 Entertainment" },
    { value: "bills", label: "🧾 Bills" },
    { value: "other", label: "✍️ Other" },
  ];

export function TransactionForm({ onSubmit }: TransactionFormProps) {
  const { toast } = useToast();
  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: "",
      amount: undefined,
      type: "expense",
      customCategory: "",
    },
  });

  const transactionType = form.watch("type");
  const selectedCategory = form.watch("category");

  useEffect(() => {
    if (transactionType === 'income') {
      form.setValue('category', 'income');
    } else {
      if (form.getValues('category') === 'income') {
        form.setValue('category', '');
      }
    }
  }, [transactionType, form]);

  const handleSubmit = (data: TransactionFormValues) => {
    const finalCategory = data.type === 'income' 
      ? 'Income' 
      : data.category === 'other' 
      ? data.customCategory! 
      : data.category;
      
    onSubmit({
        type: data.type,
        category: finalCategory,
        amount: data.amount,
    });
    form.reset();
    toast({
      title: "Transaction Added",
      description: "Your transaction has been successfully recorded.",
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a transaction type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select 
                onValueChange={field.onChange} 
                value={field.value}
                disabled={transactionType === 'income'}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {transactionType === 'income' ? (
                         <SelectItem value="income">💰 Income</SelectItem>
                    ) : (
                        categories.map((cat) => (
                            <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                            </SelectItem>
                        ))
                    )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        {transactionType === 'expense' && selectedCategory === 'other' && (
            <FormField
            control={form.control}
            name="customCategory"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Specify Category</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Groceries, Utilities" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount</FormLabel>
              <FormControl>
                <Input type="number" placeholder="0.00" {...field} step="0.01" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full">
          Add Transaction
        </Button>
      </form>
    </Form>
  );
}
