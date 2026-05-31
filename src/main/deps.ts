import type { ListMembersUseCase } from '../application/members/ListMembers.usecase';
import type { GetMemberByTelegramIdUseCase } from '../application/members/GetMemberByTelegramId.usecase';
import type { GetMemberByIdUseCase } from '../application/members/GetMemberById.usecase';
import type { CreateMemberUseCase } from '../application/members/CreateMember.usecase';
import type { UpdateMyProfileUseCase } from '../application/members/UpdateMyProfile.usecase';
import type { UpdateMemberStatusUseCase } from '../application/members/UpdateMemberStatus.usecase';
import type { MemberCountUseCase } from '../application/members/MemberCount.usecase';
import type { LinkTelegramByContactUseCase } from '../application/auth/LinkTelegramByContact.usecase';
import type { RequestOtpUseCase } from '../application/auth/RequestOtp.usecase';
import type { VerifyOtpUseCase } from '../application/auth/VerifyOtp.usecase';
import type { AdminLoginUseCase } from '../application/auth/AdminLogin.usecase';
import type { CreateMeetingUseCase } from '../application/meetings/CreateMeeting.usecase';
import type { ListMeetingsUseCase } from '../application/meetings/ListMeetings.usecase';
import type { GetMeetingDetailsUseCase } from '../application/meetings/GetMeetingDetails.usecase';
import type { CastVoteUseCase } from '../application/meetings/CastVote.usecase';
import type { CreateIssueUseCase } from '../application/issues/CreateIssue.usecase';
import type { ListIssuesUseCase } from '../application/issues/ListIssues.usecase';
import type { UpvoteIssueUseCase } from '../application/issues/UpvoteIssue.usecase';
import type { UpdateIssueUseCase } from '../application/issues/UpdateIssue.usecase';
import type { GenerateDuesForYearUseCase } from '../application/dues/GenerateDuesForYear.usecase';
import type { ListMyDuesUseCase } from '../application/dues/ListMyDues.usecase';
import type { ListAllDuesUseCase } from '../application/dues/ListAllDues.usecase';
import type { MarkDuePaidUseCase } from '../application/dues/MarkDuePaid.usecase';
import type { InitiatePaymentUseCase } from '../application/dues/InitiatePayment.usecase';
import type { CompletePaymentUseCase } from '../application/dues/CompletePayment.usecase';
import type { CreateCertificationUseCase } from '../application/certifications/CreateCertification.usecase';
import type { ListCertificationsUseCase } from '../application/certifications/ListCertifications.usecase';
import type { UpdateCertificationUseCase } from '../application/certifications/UpdateCertification.usecase';
import type { NotifyExpiringCertificationsUseCase } from '../application/certifications/NotifyExpiringCertifications.usecase';
import type { CreateProcurementUseCase } from '../application/procurement/CreateProcurement.usecase';
import type { ListProcurementsUseCase } from '../application/procurement/ListProcurements.usecase';
import type { GetProcurementDetailUseCase } from '../application/procurement/GetProcurementDetail.usecase';
import type { JoinProcurementUseCase } from '../application/procurement/JoinProcurement.usecase';
import type { AddSupplierOfferUseCase } from '../application/procurement/AddSupplierOffer.usecase';
import type { SelectSupplierOfferUseCase } from '../application/procurement/SelectSupplierOffer.usecase';
import type { UpdateProcurementStatusUseCase } from '../application/procurement/UpdateProcurementStatus.usecase';
import type { CreateMegaProjectUseCase } from '../application/projects/CreateMegaProject.usecase';
import type { ListMegaProjectsUseCase } from '../application/projects/ListMegaProjects.usecase';
import type { GetMegaProjectDetailUseCase } from '../application/projects/GetMegaProjectDetail.usecase';
import type { JoinMegaProjectUseCase } from '../application/projects/JoinMegaProject.usecase';
import type {
  CreateProductUseCase,
  ListProductsUseCase,
  UpdateProductUseCase,
  DeleteProductUseCase,
} from '../application/products/ProductUseCases';
import type {
  CreateCampaignUseCase,
  ListCampaignsUseCase,
  UpdateCampaignStatusUseCase,
} from '../application/marketing/MarketingUseCases';
import type {
  CreateExportOrderUseCase,
  ListExportOrdersUseCase,
  GetExportDetailUseCase,
  JoinExportOrderUseCase,
  UpdateExportStatusUseCase,
} from '../application/export/ExportUseCases';
import type { CreateExpenseUseCase, ListExpensesUseCase, ExpenseSummaryUseCase } from '../application/expenses/ExpenseUseCases';
import type {
  CreateTrainingUseCase,
  ListTrainingsUseCase,
  EnrollTrainingUseCase,
  ListEnrollmentsUseCase,
  MarkTrainingCompletedUseCase,
} from '../application/trainings/TrainingUseCases';
import type {
  CreateServiceUseCase,
  UpdateServiceUseCase,
  ListServicesUseCase,
  RequestServiceUseCase,
  ListServiceRequestsUseCase,
  UpdateServiceRequestStatusUseCase,
  CancelMyServiceRequestUseCase,
} from '../application/services/ServiceUseCases';
import type { ITokenService } from '../application/ports/ITokenService';

// Composition root tomonidan yig'iladigan bog'liqliklar konteyneri.
export interface AppDeps {
  listMembers: ListMembersUseCase;
  getMemberByTelegramId: GetMemberByTelegramIdUseCase;
  getMemberById: GetMemberByIdUseCase;
  createMember: CreateMemberUseCase;
  updateMyProfile: UpdateMyProfileUseCase;
  updateMemberStatus: UpdateMemberStatusUseCase;
  memberCount: MemberCountUseCase;
  linkTelegramByContact: LinkTelegramByContactUseCase;
  requestOtp: RequestOtpUseCase;
  verifyOtp: VerifyOtpUseCase;
  adminLogin: AdminLoginUseCase;
  createMeeting: CreateMeetingUseCase;
  listMeetings: ListMeetingsUseCase;
  getMeetingDetails: GetMeetingDetailsUseCase;
  castVote: CastVoteUseCase;
  createIssue: CreateIssueUseCase;
  listIssues: ListIssuesUseCase;
  upvoteIssue: UpvoteIssueUseCase;
  updateIssue: UpdateIssueUseCase;
  generateDuesForYear: GenerateDuesForYearUseCase;
  listMyDues: ListMyDuesUseCase;
  listAllDues: ListAllDuesUseCase;
  markDuePaid: MarkDuePaidUseCase;
  initiatePayment: InitiatePaymentUseCase;
  completePayment: CompletePaymentUseCase;
  createCertification: CreateCertificationUseCase;
  listCertifications: ListCertificationsUseCase;
  updateCertification: UpdateCertificationUseCase;
  notifyExpiringCertifications: NotifyExpiringCertificationsUseCase;
  createProcurement: CreateProcurementUseCase;
  listProcurements: ListProcurementsUseCase;
  getProcurementDetail: GetProcurementDetailUseCase;
  joinProcurement: JoinProcurementUseCase;
  addSupplierOffer: AddSupplierOfferUseCase;
  selectSupplierOffer: SelectSupplierOfferUseCase;
  updateProcurementStatus: UpdateProcurementStatusUseCase;
  createMegaProject: CreateMegaProjectUseCase;
  listMegaProjects: ListMegaProjectsUseCase;
  getMegaProjectDetail: GetMegaProjectDetailUseCase;
  joinMegaProject: JoinMegaProjectUseCase;
  createProduct: CreateProductUseCase;
  listProducts: ListProductsUseCase;
  updateProduct: UpdateProductUseCase;
  deleteProduct: DeleteProductUseCase;
  createCampaign: CreateCampaignUseCase;
  listCampaigns: ListCampaignsUseCase;
  updateCampaignStatus: UpdateCampaignStatusUseCase;
  createExportOrder: CreateExportOrderUseCase;
  listExportOrders: ListExportOrdersUseCase;
  getExportDetail: GetExportDetailUseCase;
  joinExportOrder: JoinExportOrderUseCase;
  updateExportStatus: UpdateExportStatusUseCase;
  createExpense: CreateExpenseUseCase;
  listExpenses: ListExpensesUseCase;
  expenseSummary: ExpenseSummaryUseCase;
  createTraining: CreateTrainingUseCase;
  listTrainings: ListTrainingsUseCase;
  enrollTraining: EnrollTrainingUseCase;
  listEnrollments: ListEnrollmentsUseCase;
  markTrainingCompleted: MarkTrainingCompletedUseCase;
  createService: CreateServiceUseCase;
  updateService: UpdateServiceUseCase;
  listServices: ListServicesUseCase;
  requestService: RequestServiceUseCase;
  listServiceRequests: ListServiceRequestsUseCase;
  updateServiceRequestStatus: UpdateServiceRequestStatusUseCase;
  cancelMyServiceRequest: CancelMyServiceRequestUseCase;
  tokens: ITokenService;
}
