import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../../../main/deps';
import { DomainError, NotFoundError } from '../../../domain/errors/DomainError';
import { authMiddleware, requireRole } from '../middleware/auth';

const createBody = z.object({
  inn: z.string(),
  companyName: z.string(),
  type: z.enum(['A', 'B', 'V', 'K', 'O']),
  district: z.string(),
  phone: z.string(),
  directorName: z.string().optional().nullable(),
  products: z.array(z.string()).default([]),
});

const statusBody = z.object({
  status: z.enum(['ACTIVE', 'PENDING', 'SUSPENDED', 'EXPELLED', 'WITHDRAWN']),
});

// CSV qator/maydon ichidagi nuqta-vergul va qator uzilishlarini ekranlash
function csvEscape(s: string): string {
  const needQuote = /[;\n"\r]/.test(s);
  const escaped = s.replace(/"/g, '""');
  return needQuote ? `"${escaped}"` : escaped;
}

export function adminRouter(deps: AppDeps): Router {
  const r = Router();

  // Barcha admin endpoint'lar — ADMIN roli talab qiladi
  r.use(authMiddleware(deps.tokens), requireRole('ADMIN'));

  // CSV eksport — a'zolar
  r.get('/members.csv', async (_req, res, next) => {
    try {
      const members = await deps.listMembers.execute();
      const header = "INN;Korxona;Toifa;Holat;Tuman;Telefon;Rahbar;Mahsulot\n";
      const rows = members.map((m) => [
        m.inn, csvEscape(m.companyName), m.type, m.status, csvEscape(m.district),
        m.phone, csvEscape(m.directorName ?? ''), csvEscape(m.products.join(', ')),
      ].join(';')).join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="azolar.csv"');
      res.send('﻿' + header + rows);
    } catch (err) { next(err); }
  });

  // CSV eksport — badallar
  r.get('/dues.csv', async (req, res, next) => {
    try {
      const year = req.query.year ? parseInt(String(req.query.year)) : undefined;
      const dues = await deps.listAllDues.execute({ year });
      const header = "Korxona;INN;Tuman;Yil;Summa;Holat;Muddat;To'langan\n";
      const rows = dues.map((d) => [
        csvEscape(d.memberName ?? ''), d.memberInn ?? '', csvEscape(d.memberDistrict ?? ''),
        d.year, d.amount.toString(), d.status,
        d.dueDate.toISOString().slice(0, 10),
        d.paidAt ? d.paidAt.toISOString().slice(0, 10) : '',
      ].join(';')).join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="badallar${year ? '-' + year : ''}.csv"`);
      res.send('﻿' + header + rows);
    } catch (err) { next(err); }
  });

  // GET /api/admin/members?district=&product=&q=
  r.get('/members', async (req, res, next) => {
    try {
      const { district, product, q } = req.query as Record<string, string | undefined>;
      const members = await deps.listMembers.execute({ district, product, q });
      res.json({ count: members.length, items: members });
    } catch (err) {
      next(err);
    }
  });

  // POST /api/admin/members — yangi a'zo qo'shish
  r.post('/members', async (req, res, next) => {
    try {
      const input = createBody.parse(req.body);
      const member = await deps.createMember.execute(input);
      res.status(201).json({ member });
    } catch (err) {
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // PATCH /api/admin/members/:id/status — holatni o'zgartirish
  r.patch('/members/:id/status', async (req, res, next) => {
    try {
      const { status } = statusBody.parse(req.body);
      const member = await deps.updateMemberStatus.execute(req.params.id, status);
      res.json({ member });
    } catch (err) {
      if (err instanceof NotFoundError) return void res.status(404).json({ error: err.message });
      if (err instanceof DomainError) return void res.status(400).json({ error: err.message });
      next(err);
    }
  });

  // GET /api/admin/stats — umumiy dashboard statistikasi
  r.get('/stats', async (_req, res, next) => {
    try {
      const [members, allDues, allIssues, activeMeetings, expSummary, activeProcs] = await Promise.all([
        deps.listMembers.execute(),
        deps.listAllDues.execute(),
        deps.listIssues.execute({}),
        deps.listMeetings.execute(true),
        deps.expenseSummary.execute(),
        deps.listProcurements.execute({ activeOnly: true }),
      ]);

      const memberByStatus = members.reduce<Record<string, number>>((a, m) => {
        a[m.status] = (a[m.status] ?? 0) + 1;
        return a;
      }, {});
      const memberByType = members.reduce<Record<string, number>>((a, m) => {
        a[m.type] = (a[m.type] ?? 0) + 1;
        return a;
      }, {});
      const memberByDistrict = members.reduce<Record<string, number>>((a, m) => {
        a[m.district] = (a[m.district] ?? 0) + 1;
        return a;
      }, {});

      const duesPaid = allDues.filter((d) => d.status === 'PAID').length;
      const duesPending = allDues.filter((d) => d.status === 'PENDING').length;
      const duesOverdue = allDues.filter((d) => d.status === 'OVERDUE').length;
      const totalPaidAmount = allDues
        .filter((d) => d.status === 'PAID')
        .reduce((s, d) => s + d.amount, 0n);

      const openIssues = allIssues.filter((i) => i.status === 'OPEN').length;
      const escalatedIssues = allIssues.filter((i) => i.status === 'ESCALATED').length;

      res.json({
        members: {
          total: members.length,
          byStatus: memberByStatus,
          byType: memberByType,
          byDistrict: memberByDistrict,
        },
        dues: {
          total: allDues.length,
          paid: duesPaid,
          pending: duesPending,
          overdue: duesOverdue,
          totalPaidAmount: totalPaidAmount.toString(),
        },
        issues: { total: allIssues.length, open: openIssues, escalated: escalatedIssues },
        meetings: { active: activeMeetings.length },
        procurements: { active: activeProcs.length },
        finance: {
          totalIncome: expSummary.totalIncome.toString(),
          totalOutcome: expSummary.totalOutcome.toString(),
          balance: expSummary.balance.toString(),
        },
      });
    } catch (err) {
      next(err);
    }
  });

  return r;
}
