import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import type { AppDeps } from '../../main/deps';
import { env } from '../../infrastructure/config/env';
import { membersRouter } from './routes/members.routes';
import { authRouter } from './routes/auth.routes';
import { adminRouter } from './routes/admin.routes';
import { meetingsRouter } from './routes/meetings.routes';
import { issuesRouter, adminIssuesRouter } from './routes/issues.routes';
import { duesRouter, adminDuesRouter, paymentsRouter } from './routes/dues.routes';
import { certificationsRouter, adminCertificationsRouter } from './routes/certifications.routes';
import { procurementRouter, adminProcurementRouter } from './routes/procurement.routes';
import { projectsRouter, adminProjectsRouter } from './routes/projects.routes';
import { catalogRouter } from './routes/catalog.routes';
import { marketingRouter } from './routes/marketing.routes';
import { exportRouter, adminExportRouter } from './routes/export.routes';
import { publicFinanceRouter, adminFinanceRouter } from './routes/finance.routes';
import { trainingsRouter, adminTrainingsRouter } from './routes/trainings.routes';
import { servicesRouter, adminServicesRouter } from './routes/services.routes';

export function createHttpApp(deps: AppDeps): Express {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(morgan('combined'));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', env: env.NODE_ENV, timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRouter(deps));
  app.use('/api/members', membersRouter(deps));
  app.use('/api/admin', adminRouter(deps));
  app.use('/api/meetings', meetingsRouter(deps));
  app.use('/api/issues', issuesRouter(deps));
  app.use('/api/admin/issues', adminIssuesRouter(deps));
  app.use('/api/dues', duesRouter(deps));
  app.use('/api/admin/dues', adminDuesRouter(deps));
  app.use('/api/payments', paymentsRouter(deps));
  app.use('/api/certifications', certificationsRouter(deps));
  app.use('/api/admin/certifications', adminCertificationsRouter(deps));
  app.use('/api/procurement', procurementRouter(deps));
  app.use('/api/admin/procurement', adminProcurementRouter(deps));
  app.use('/api/projects', projectsRouter(deps));
  app.use('/api/admin/projects', adminProjectsRouter(deps));
  app.use('/api/products', catalogRouter(deps));
  app.use('/api/admin/marketing', marketingRouter(deps));
  app.use('/api/export', exportRouter(deps));
  app.use('/api/admin/export', adminExportRouter(deps));
  app.use('/api/finance', publicFinanceRouter(deps));
  app.use('/api/admin/finance', adminFinanceRouter(deps));
  app.use('/api/trainings', trainingsRouter(deps));
  app.use('/api/admin/trainings', adminTrainingsRouter(deps));
  app.use('/api/services', servicesRouter(deps));
  app.use('/api/admin/services', adminServicesRouter(deps));

  // Markazlashgan xatolik handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Ichki xato';
    res.status(500).json({ error: message });
  });

  return app;
}
