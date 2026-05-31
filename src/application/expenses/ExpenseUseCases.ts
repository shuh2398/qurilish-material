import type { IExpenseRepository, CreateExpenseInput, ExpenseFilter } from '../../domain/repositories/IExpenseRepository';
import type { Expense, ExpenseSummary } from '../../domain/entities/Expense';
import { DomainError } from '../../domain/errors/DomainError';

export class CreateExpenseUseCase {
  constructor(private readonly repo: IExpenseRepository) {}
  async execute(input: CreateExpenseInput): Promise<Expense> {
    if (!input.title.trim() || !input.category.trim()) throw new DomainError("Sarlavha va kategoriya bo'sh bo'lmasligi kerak");
    if (input.amount <= 0n) throw new DomainError("Summa 0 dan katta bo'lishi kerak");
    return this.repo.create(input);
  }
}

export class ListExpensesUseCase {
  constructor(private readonly repo: IExpenseRepository) {}
  execute(filter?: ExpenseFilter): Promise<Expense[]> {
    return this.repo.list(filter);
  }
}

export class ExpenseSummaryUseCase {
  constructor(private readonly repo: IExpenseRepository) {}
  execute(filter?: ExpenseFilter): Promise<ExpenseSummary> {
    return this.repo.summary(filter);
  }
}
