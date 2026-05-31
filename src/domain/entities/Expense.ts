export type ExpenseDir = 'INCOME' | 'OUTCOME';

export interface Expense {
  id: string;
  category: string;
  title: string;
  amount: bigint;
  direction: ExpenseDir;
  source?: string | null;
  documentUrl?: string | null;
  approvedBy?: string | null;
  spentAt: Date;
  createdAt: Date;
}

export interface ExpenseSummary {
  totalIncome: bigint;
  totalOutcome: bigint;
  balance: bigint;
  byCategory: { category: string; direction: ExpenseDir; amount: bigint }[];
}
