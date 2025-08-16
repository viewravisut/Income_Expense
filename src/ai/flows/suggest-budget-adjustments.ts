// This is a server-side file.
'use server';

/**
 * @fileOverview AI-powered budget adjustment suggestions.
 *
 * This file defines a Genkit flow that analyzes user income and expenses and provides
 * suggestions for budget adjustments.
 *
 * @module src/ai/flows/suggest-budget-adjustments
 *
 * @exported
 * - `suggestBudgetAdjustments` - A function that takes income and expenses as input and returns budget adjustment suggestions.
 * - `SuggestBudgetAdjustmentsInput` - The input type for the `suggestBudgetAdjustments` function.
 * - `SuggestBudgetAdjustmentsOutput` - The output type for the `suggestBudgetAdjustments` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

/**
 * Input schema for the budget adjustment suggestions.
 */
const SuggestBudgetAdjustmentsInputSchema = z.object({
  income: z.number().describe('The total monthly income.'),
  expenses: z.array(
    z.object({
      category: z.string().describe('The category of the expense.'),
      amount: z.number().describe('The amount spent on the expense.'),
    })
  ).describe('A list of expenses with their categories and amounts.'),
});

/**
 * Type for the input of the budget adjustment suggestions.
 */
export type SuggestBudgetAdjustmentsInput = z.infer<typeof SuggestBudgetAdjustmentsInputSchema>;

/**
 * Output schema for the budget adjustment suggestions.
 */
const SuggestBudgetAdjustmentsOutputSchema = z.object({
  suggestions: z.string().describe('AI-powered suggestions for budget adjustments.'),
});

/**
 * Type for the output of the budget adjustment suggestions.
 */
export type SuggestBudgetAdjustmentsOutput = z.infer<typeof SuggestBudgetAdjustmentsOutputSchema>;

/**
 * Function to generate budget adjustment suggestions.
 * @param input - The input containing income and expenses.
 * @returns A promise that resolves to the budget adjustment suggestions.
 */
export async function suggestBudgetAdjustments(input: SuggestBudgetAdjustmentsInput): Promise<SuggestBudgetAdjustmentsOutput> {
  return suggestBudgetAdjustmentsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestBudgetAdjustmentsPrompt',
  input: {schema: SuggestBudgetAdjustmentsInputSchema},
  output: {schema: SuggestBudgetAdjustmentsOutputSchema},
  prompt: `You are a personal finance advisor. Analyze the user's income and expenses and provide personalized budget adjustment suggestions.

  Income: {{income}}
  Expenses:
  {{#each expenses}}
    - {{category}}: {{amount}}
  {{/each}}

  Based on this information, what specific, actionable steps can the user take to improve their budget?  Be specific and provide justification for your suggestions.
  `,
});

const suggestBudgetAdjustmentsFlow = ai.defineFlow(
  {
    name: 'suggestBudgetAdjustmentsFlow',
    inputSchema: SuggestBudgetAdjustmentsInputSchema,
    outputSchema: SuggestBudgetAdjustmentsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
