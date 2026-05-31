import type { PrismaClient, Expense as PrismaExpense, ExpenseDir as PrismaExpenseDir } from '@prisma/client';
import type { IExpenseRepository, ExpenseFilter, CreateExpenseInput } from '../../domain/repositories/IExpenseRepository';
import type { Expense, ExpenseDir, ExpenseSummary } from '../../domain/entities/Expense';

function toDomain(e: PrismaExpense): Expense {
  return {
    id: e.id,
    category: e.category,
    title: e.title,
    amount: e.amount,
    direction: e.direction as ExpenseDir,
    source: e.source,
    documentUrl: e.documentUrl,
    approvedBy: e.approvedBy,
    spentAt: e.spentAt,
    createdAt: e.createdAt,
  };
}

export class PrismaExpenseRepository implements IExpenseRepository {
  constructor(private readonly db: PrismaClient) {}

  async list(filter: ExpenseFilter = {}): Promise<Expense[]> {
    const rows = await this.db.expense.findMany({
      where: {
        category: filter.category,
        direction: filter.direction as PrismaExpenseDir | undefined,
        spentAt: {
          gte: filter.fromDate,
          lte: filter.toDate,
        },
      },
      orderBy: { spentAt: 'desc' },
      take: 500,
    });
    return rows.map(toDomain);
  }

  async create(input: CreateExpenseInput): Promise<Expense> {
    const e = await this.db.expense.create({
      data: {
        category: input.category,
        title: input.title,
        amount: input.amount,
        direction: input.direction as PrismaExpenseDir,
        source: input.source,
        documentUrl: input.documentUrl,
        approvedBy: input.approvedBy,
        spentAt: input.spentAt,
      },
    });
    return toDomain(e);
  }

  async summary(filter: ExpenseFilter = {}): Promise<ExpenseSummary> {
    const rows = await this.db.expense.findMany({
      where: {
        category: filter.category,
        spentAt: { gte: filter.fromDate, lte: filter.toDate },
      },
      select: { category: true, direction: true, amount: true },
    });
    let totalIncome = 0n;
    let totalOutcome = 0n;
    const map = new Map<string, bigint>();
    for (const r of rows) {
      if (r.direction === 'INCOME') totalIncome += r.amount;
      else totalOutcome += r.amount;
      const k = `${r.category}|${r.direction}`;
      map.set(k, (map.get(k) ?? 0n) + r.amount);
    }
    const byCategory = Array.from(map.entries()).map(([k, amount]) => {
      const [category, direction] = k.split('|');
      return { category, direction: direction as ExpenseDir, amount };
    });
    return {
      totalIncome,
      totalOutcome,
      balance: totalIncome - totalOutcome,
      byCategory,
    };
  }
}
