export type TransactionType = 'income' | 'expense';

export interface Transaction {
    id: string;
    label: string;
    amountCents: number;
    type: TransactionType;
    category: string;
    date: string;
}

export interface CategoryExpense {
    category: string;
    totalCents: number;
}

export interface BudgetSummary {
    month: string;
    budgetCents: number;
    incomeCents: number;
    expenseCents: number;
    balanceCents: number;
    remainingBudgetCents: number;
    isOverBudget: boolean;
    expensesByCategory: CategoryExpense[];
}