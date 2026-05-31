import type { Expense, ExpenseDir, ExpenseSummary } from '../entities/Expense';

export interface ExpenseFilter {
  category?: string;
  direction?: ExpenseDir;
  fromDate?: Date;
  toDate?: Date;
}

export interface CreateExpenseInput {
  category: string;
  title: string;
  amount: bigint;
  direction: ExpenseDir;
  source?: string | null;
  documentUrl?: string | null;
  approvedBy?: string | null;
  spentAt: Date;
}

export interface IExpenseRepository {
  list(filter?: ExpenseFilter): Promise<Expense[]>;
  create(input: CreateExpenseInput): Promise<Expense>;
  summary(filter?: ExpenseFilter): Promise<ExpenseSummary>;
}
