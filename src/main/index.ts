import 'dotenv/config';
import { webhookCallback } from 'grammy';
import { env } from '../infrastructure/config/env';
import { logger } from '../shared/logger';
import { prisma } from '../infrastructure/db/prisma';
import { PrismaMemberRepository } from '../infrastructure/db/PrismaMemberRepository';
import { ListMembersUseCase } from '../application/members/ListMembers.usecase';
import { GetMemberByTelegramIdUseCase } from '../application/members/GetMemberByTelegramId.usecase';
import { GetMemberByIdUseCase } from '../application/members/GetMemberById.usecase';
import { CreateMemberUseCase } from '../application/members/CreateMember.usecase';
import { UpdateMyProfileUseCase } from '../application/members/UpdateMyProfile.usecase';
import { UpdateMemberStatusUseCase } from '../application/members/UpdateMemberStatus.usecase';
import { MemberCountUseCase } from '../application/members/MemberCount.usecase';
import { LinkTelegramByContactUseCase } from '../application/auth/LinkTelegramByContact.usecase';
import { RequestOtpUseCase } from '../application/auth/RequestOtp.usecase';
import { VerifyOtpUseCase } from '../application/auth/VerifyOtp.usecase';
import { AdminLoginUseCase } from '../application/auth/AdminLogin.usecase';
import { PrismaMeetingRepository } from '../infrastructure/db/PrismaMeetingRepository';
import { CreateMeetingUseCase } from '../application/meetings/CreateMeeting.usecase';
import { ListMeetingsUseCase } from '../application/meetings/ListMeetings.usecase';
import { GetMeetingDetailsUseCase } from '../application/meetings/GetMeetingDetails.usecase';
import { CastVoteUseCase } from '../application/meetings/CastVote.usecase';
import { PrismaIssueRepository } from '../infrastructure/db/PrismaIssueRepository';
import { CreateIssueUseCase } from '../application/issues/CreateIssue.usecase';
import { ListIssuesUseCase } from '../application/issues/ListIssues.usecase';
import { UpvoteIssueUseCase } from '../application/issues/UpvoteIssue.usecase';
import { UpdateIssueUseCase } from '../application/issues/UpdateIssue.usecase';
import { PrismaDueRepository } from '../infrastructure/db/PrismaDueRepository';
import { PrismaPaymentRepository } from '../infrastructure/db/PrismaPaymentRepository';
import { DevPaymentGateway } from '../infrastructure/payments/DevPaymentGateway';
import { GenerateDuesForYearUseCase } from '../application/dues/GenerateDuesForYear.usecase';
import { ListMyDuesUseCase } from '../application/dues/ListMyDues.usecase';
import { ListAllDuesUseCase } from '../application/dues/ListAllDues.usecase';
import { MarkDuePaidUseCase } from '../application/dues/MarkDuePaid.usecase';
import { InitiatePaymentUseCase } from '../application/dues/InitiatePayment.usecase';
import { CompletePaymentUseCase } from '../application/dues/CompletePayment.usecase';
import { PrismaCertificationRepository } from '../infrastructure/db/PrismaCertificationRepository';
import { TelegramNotifier } from '../infrastructure/notify/TelegramNotifier';
import { CreateCertificationUseCase } from '../application/certifications/CreateCertification.usecase';
import { ListCertificationsUseCase } from '../application/certifications/ListCertifications.usecase';
import { UpdateCertificationUseCase } from '../application/certifications/UpdateCertification.usecase';
import { NotifyExpiringCertificationsUseCase } from '../application/certifications/NotifyExpiringCertifications.usecase';
import { PrismaProcurementRepository } from '../infrastructure/db/PrismaProcurementRepository';
import { PrismaMegaProjectRepository } from '../infrastructure/db/PrismaMegaProjectRepository';
import { CreateProcurementUseCase } from '../application/procurement/CreateProcurement.usecase';
import { ListProcurementsUseCase } from '../application/procurement/ListProcurements.usecase';
import { GetProcurementDetailUseCase } from '../application/procurement/GetProcurementDetail.usecase';
import { JoinProcurementUseCase } from '../application/procurement/JoinProcurement.usecase';
import { AddSupplierOfferUseCase } from '../application/procurement/AddSupplierOffer.usecase';
import { SelectSupplierOfferUseCase } from '../application/procurement/SelectSupplierOffer.usecase';
import { UpdateProcurementStatusUseCase } from '../application/procurement/UpdateProcurementStatus.usecase';
import { CreateMegaProjectUseCase } from '../application/projects/CreateMegaProject.usecase';
import { ListMegaProjectsUseCase } from '../application/projects/ListMegaProjects.usecase';
import { GetMegaProjectDetailUseCase } from '../application/projects/GetMegaProjectDetail.usecase';
import { JoinMegaProjectUseCase } from '../application/projects/JoinMegaProject.usecase';
import { PrismaProductRepository } from '../infrastructure/db/PrismaProductRepository';
import { PrismaMarketingRepository } from '../infrastructure/db/PrismaMarketingRepository';
import { PrismaExportRepository } from '../infrastructure/db/PrismaExportRepository';
import { CreateProductUseCase, ListProductsUseCase, UpdateProductUseCase, DeleteProductUseCase } from '../application/products/ProductUseCases';
import { CreateCampaignUseCase, ListCampaignsUseCase, UpdateCampaignStatusUseCase } from '../application/marketing/MarketingUseCases';
import { CreateExportOrderUseCase, ListExportOrdersUseCase, GetExportDetailUseCase, JoinExportOrderUseCase, UpdateExportStatusUseCase } from '../application/export/ExportUseCases';
import { PrismaExpenseRepository } from '../infrastructure/db/PrismaExpenseRepository';
import { PrismaTrainingRepository } from '../infrastructure/db/PrismaTrainingRepository';
import { CreateExpenseUseCase, ListExpensesUseCase, ExpenseSummaryUseCase } from '../application/expenses/ExpenseUseCases';
import { CreateTrainingUseCase, ListTrainingsUseCase, EnrollTrainingUseCase, ListEnrollmentsUseCase, MarkTrainingCompletedUseCase } from '../application/trainings/TrainingUseCases';
import { PrismaServiceRepository, PrismaServiceRequestRepository } from '../infrastructure/db/PrismaServiceRepository';
import { CreateServiceUseCase, UpdateServiceUseCase, ListServicesUseCase, RequestServiceUseCase, ListServiceRequestsUseCase, UpdateServiceRequestStatusUseCase, CancelMyServiceRequestUseCase } from '../application/services/ServiceUseCases';
import { InMemoryOtpStore } from '../infrastructure/auth/InMemoryOtpStore';
import { JwtTokenService } from '../infrastructure/auth/JwtTokenService';
import type { AppDeps } from './deps';
import { createHttpApp } from '../interfaces/http/server';
import { createBot } from '../interfaces/bot/bot';

// ─── Composition root: bog'liqliklarni yig'amiz (DI) ──────────────────────────
const memberRepo = new PrismaMemberRepository(prisma);
const meetingRepo = new PrismaMeetingRepository(prisma);
const issueRepo = new PrismaIssueRepository(prisma);
const dueRepo = new PrismaDueRepository(prisma);
const paymentRepo = new PrismaPaymentRepository(prisma);
const certRepo = new PrismaCertificationRepository(prisma);
const procurementRepo = new PrismaProcurementRepository(prisma);
const projectRepo = new PrismaMegaProjectRepository(prisma);
const productRepo = new PrismaProductRepository(prisma);
const marketingRepo = new PrismaMarketingRepository(prisma);
const exportRepo = new PrismaExportRepository(prisma);
const expenseRepo = new PrismaExpenseRepository(prisma);
const trainingRepo = new PrismaTrainingRepository(prisma);
const serviceRepo = new PrismaServiceRepository(prisma);
const serviceRequestRepo = new PrismaServiceRequestRepository(prisma);
const publicBase = `http://localhost:${env.PORT}/api/payments`;
const paymentGateway = new DevPaymentGateway(publicBase);
const dueAmounts = { A: env.DUE_TYPE_A, B: env.DUE_TYPE_B, V: env.DUE_TYPE_V };
const otpStore = new InMemoryOtpStore();
const tokens = new JwtTokenService(env.JWT_SECRET);
const isProd = env.NODE_ENV === 'production';

const deps: AppDeps = {
  listMembers: new ListMembersUseCase(memberRepo),
  getMemberByTelegramId: new GetMemberByTelegramIdUseCase(memberRepo),
  getMemberById: new GetMemberByIdUseCase(memberRepo),
  createMember: new CreateMemberUseCase(memberRepo),
  updateMyProfile: new UpdateMyProfileUseCase(memberRepo),
  updateMemberStatus: new UpdateMemberStatusUseCase(memberRepo),
  memberCount: new MemberCountUseCase(memberRepo),
  linkTelegramByContact: new LinkTelegramByContactUseCase(memberRepo),
  requestOtp: new RequestOtpUseCase(memberRepo, otpStore, isProd),
  verifyOtp: new VerifyOtpUseCase(memberRepo, otpStore, tokens),
  adminLogin: new AdminLoginUseCase(tokens, env.ADMIN_USERNAME, env.ADMIN_PASSWORD),
  createMeeting: new CreateMeetingUseCase(meetingRepo),
  listMeetings: new ListMeetingsUseCase(meetingRepo),
  getMeetingDetails: new GetMeetingDetailsUseCase(meetingRepo),
  castVote: new CastVoteUseCase(meetingRepo, memberRepo),
  createIssue: new CreateIssueUseCase(issueRepo),
  listIssues: new ListIssuesUseCase(issueRepo),
  upvoteIssue: new UpvoteIssueUseCase(issueRepo),
  updateIssue: new UpdateIssueUseCase(issueRepo),
  generateDuesForYear: new GenerateDuesForYearUseCase(memberRepo, dueRepo, dueAmounts),
  listMyDues: new ListMyDuesUseCase(dueRepo),
  listAllDues: new ListAllDuesUseCase(dueRepo),
  markDuePaid: new MarkDuePaidUseCase(dueRepo, paymentRepo),
  initiatePayment: new InitiatePaymentUseCase(dueRepo, paymentRepo, paymentGateway),
  completePayment: new CompletePaymentUseCase(paymentRepo, dueRepo),
  createCertification: new CreateCertificationUseCase(certRepo),
  listCertifications: new ListCertificationsUseCase(certRepo),
  updateCertification: new UpdateCertificationUseCase(certRepo),
  // Notifier uchun bot.api kerak — quyida tayinlaymiz
  notifyExpiringCertifications: undefined as unknown as NotifyExpiringCertificationsUseCase,
  createProcurement: new CreateProcurementUseCase(procurementRepo),
  listProcurements: new ListProcurementsUseCase(procurementRepo),
  getProcurementDetail: new GetProcurementDetailUseCase(procurementRepo),
  joinProcurement: new JoinProcurementUseCase(procurementRepo),
  addSupplierOffer: new AddSupplierOfferUseCase(procurementRepo),
  selectSupplierOffer: new SelectSupplierOfferUseCase(procurementRepo),
  updateProcurementStatus: new UpdateProcurementStatusUseCase(procurementRepo),
  createMegaProject: new CreateMegaProjectUseCase(projectRepo),
  listMegaProjects: new ListMegaProjectsUseCase(projectRepo),
  getMegaProjectDetail: new GetMegaProjectDetailUseCase(projectRepo),
  joinMegaProject: new JoinMegaProjectUseCase(projectRepo),
  createProduct: new CreateProductUseCase(productRepo),
  listProducts: new ListProductsUseCase(productRepo),
  updateProduct: new UpdateProductUseCase(productRepo),
  deleteProduct: new DeleteProductUseCase(productRepo),
  createCampaign: new CreateCampaignUseCase(marketingRepo),
  listCampaigns: new ListCampaignsUseCase(marketingRepo),
  updateCampaignStatus: new UpdateCampaignStatusUseCase(marketingRepo),
  createExportOrder: new CreateExportOrderUseCase(exportRepo),
  listExportOrders: new ListExportOrdersUseCase(exportRepo),
  getExportDetail: new GetExportDetailUseCase(exportRepo),
  joinExportOrder: new JoinExportOrderUseCase(exportRepo),
  updateExportStatus: new UpdateExportStatusUseCase(exportRepo),
  createExpense: new CreateExpenseUseCase(expenseRepo),
  listExpenses: new ListExpensesUseCase(expenseRepo),
  expenseSummary: new ExpenseSummaryUseCase(expenseRepo),
  createTraining: new CreateTrainingUseCase(trainingRepo),
  listTrainings: new ListTrainingsUseCase(trainingRepo),
  enrollTraining: new EnrollTrainingUseCase(trainingRepo),
  listEnrollments: new ListEnrollmentsUseCase(trainingRepo),
  markTrainingCompleted: new MarkTrainingCompletedUseCase(trainingRepo),
  createService: new CreateServiceUseCase(serviceRepo),
  updateService: new UpdateServiceUseCase(serviceRepo),
  listServices: new ListServicesUseCase(serviceRepo),
  requestService: new RequestServiceUseCase(serviceRepo, serviceRequestRepo),
  listServiceRequests: new ListServiceRequestsUseCase(serviceRequestRepo),
  updateServiceRequestStatus: new UpdateServiceRequestStatusUseCase(serviceRequestRepo),
  cancelMyServiceRequest: new CancelMyServiceRequestUseCase(serviceRequestRepo),
  tokens,
};

const bot = createBot(deps);
// Endi bot.api mavjud — notifier va cron-use-case'ni ulaymiz
const notifier = new TelegramNotifier(bot.api, memberRepo);
const CERT_ALERT_DAYS = 30;
deps.notifyExpiringCertifications = new NotifyExpiringCertificationsUseCase(
  certRepo,
  notifier,
  CERT_ALERT_DAYS
);

const app = createHttpApp(deps);

// ─── Cron: kunlik sertifikat muddati tekshiruvi ──────────────────────────────
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
setInterval(async () => {
  try {
    const r = await deps.notifyExpiringCertifications.execute();
    if (r.scanned > 0) logger.info(`[cron] cert expiry: scanned=${r.scanned}, notified=${r.notified}`);
  } catch (err) {
    logger.error(`[cron] cert expiry xato: ${err}`);
  }
}, ONE_DAY_MS);

async function startBot(): Promise<void> {
  if (env.NODE_ENV === 'production' && env.WEBHOOK_URL) {
    const webhookPath = '/bot';
    await bot.api.setWebhook(`${env.WEBHOOK_URL}${webhookPath}`, {
      secret_token: env.WEBHOOK_SECRET,
    });
    app.use(webhookPath, webhookCallback(bot, 'express'));
    logger.info('Bot webhook rejimida ishga tushdi');
  } else {
    void bot.start();
    logger.info('Bot polling rejimida ishga tushdi');
  }
}

app.listen(env.PORT, async () => {
  logger.info(`QQMIQ server ${env.PORT}-portda ishga tushdi (${env.NODE_ENV})`);
  await startBot();
});
