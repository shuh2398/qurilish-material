import { CastVoteUseCase } from '../application/meetings/CastVote.usecase';
import type { IMeetingRepository } from '../domain/repositories/IMeetingRepository';
import type { IMemberRepository } from '../domain/repositories/IMemberRepository';
import type { Member } from '../domain/entities/Member';
import { DomainError, NotFoundError } from '../domain/errors/DomainError';

function makeMember(id: string, overrides: Partial<Member> = {}): Member {
  return {
    id, inn: '123456789', companyName: `M-${id}`, type: 'A', status: 'ACTIVE',
    district: 'Kitob', phone: '+998900000001', products: [],
    ...overrides,
  };
}

function makeMeetingRepo() {
  return {
    findById: jest.fn(),
    list: jest.fn(),
    listActive: jest.fn(),
    updateStatus: jest.fn(),
    create: jest.fn(),
    saveProtocol: jest.fn(),
    listResolutions: jest.fn(),
    castVote: jest.fn(),
    findVote: jest.fn(),
    listVotes: jest.fn(),
  } as unknown as jest.Mocked<IMeetingRepository>;
}

function makeMemberRepo() {
  return {
    findById: jest.fn(),
    findByInn: jest.fn(),
    findByTelegramId: jest.fn(),
    findByPhone: jest.fn(),
    list: jest.fn(),
    linkTelegram: jest.fn(),
    create: jest.fn(),
    updateProfile: jest.fn(),
    updateStatus: jest.fn(),
    count: jest.fn(),
  } as unknown as jest.Mocked<IMemberRepository>;
}

describe('CastVoteUseCase — ustav qoidalari', () => {
  it("muvaffaqiyatli ovoz beradi (faol a'zo, faol yig'ilish, takror emas)", async () => {
    const mtg = makeMeetingRepo();
    const mem = makeMemberRepo();
    mem.findById.mockResolvedValue(makeMember('m-1'));
    (mtg.findById as jest.Mock).mockResolvedValue({ id: 'mt-1', status: 'ACTIVE' });
    (mtg.findVote as jest.Mock).mockResolvedValue(null);
    mem.count.mockResolvedValue(77);
    (mtg.castVote as jest.Mock).mockResolvedValue({ id: 'v-1', meetingId: 'mt-1', resolutionId: 'r-1', memberId: 'm-1', choice: 'FOR' });

    const uc = new CastVoteUseCase(mtg, mem);
    const v = await uc.execute({ meetingId: 'mt-1', resolutionId: 'r-1', memberId: 'm-1', choice: 'FOR' });
    expect(v.choice).toBe('FOR');
  });

  it("topilmagan yig'ilish — NotFoundError", async () => {
    const mtg = makeMeetingRepo();
    const mem = makeMemberRepo();
    (mtg.findById as jest.Mock).mockResolvedValue(null);

    const uc = new CastVoteUseCase(mtg, mem);
    await expect(uc.execute({ meetingId: 'mt-x', resolutionId: 'r-1', memberId: 'm-1', choice: 'FOR' }))
      .rejects.toThrow(NotFoundError);
  });

  it("yakunlangan yig'ilishga ovoz berib bo'lmaydi", async () => {
    const mtg = makeMeetingRepo();
    const mem = makeMemberRepo();
    (mtg.findById as jest.Mock).mockResolvedValue({ id: 'mt-1', status: 'COMPLETED' });

    const uc = new CastVoteUseCase(mtg, mem);
    await expect(uc.execute({ meetingId: 'mt-1', resolutionId: 'r-1', memberId: 'm-1', choice: 'FOR' }))
      .rejects.toThrow(DomainError);
  });

  it("faol bo'lmagan a'zo ovoz bera olmaydi", async () => {
    const mtg = makeMeetingRepo();
    const mem = makeMemberRepo();
    (mtg.findById as jest.Mock).mockResolvedValue({ id: 'mt-1', status: 'ACTIVE' });
    mem.findById.mockResolvedValue(makeMember('m-1', { status: 'SUSPENDED' }));

    const uc = new CastVoteUseCase(mtg, mem);
    await expect(uc.execute({ meetingId: 'mt-1', resolutionId: 'r-1', memberId: 'm-1', choice: 'FOR' }))
      .rejects.toThrow(DomainError);
  });

  it("takror ovoz berish rad etiladi", async () => {
    const mtg = makeMeetingRepo();
    const mem = makeMemberRepo();
    (mtg.findById as jest.Mock).mockResolvedValue({ id: 'mt-1', status: 'ACTIVE' });
    mem.findById.mockResolvedValue(makeMember('m-1'));
    (mtg.findVote as jest.Mock).mockResolvedValue({ id: 'v-old' });

    const uc = new CastVoteUseCase(mtg, mem);
    await expect(uc.execute({ meetingId: 'mt-1', resolutionId: 'r-1', memberId: 'm-1', choice: 'FOR' }))
      .rejects.toThrow(DomainError);
  });
});
