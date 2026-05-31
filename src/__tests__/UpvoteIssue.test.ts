import { UpvoteIssueUseCase } from '../application/issues/UpvoteIssue.usecase';
import type { IIssueRepository } from '../domain/repositories/IIssueRepository';
import type { Issue } from '../domain/entities/Issue';
import { DomainError, NotFoundError } from '../domain/errors/DomainError';

function makeIssue(overrides: Partial<Issue> = {}): Issue {
  return {
    id: 'i-1',
    memberId: 'm-author',
    category: 'GAZ',
    title: 'Test',
    description: 'Test desc',
    priority: 'MEDIUM',
    status: 'OPEN',
    votesCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function makeRepo(): jest.Mocked<IIssueRepository> {
  return {
    findById: jest.fn(),
    list: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    upvote: jest.fn(),
  };
}

describe('UpvoteIssueUseCase', () => {
  it('muvaffaqiyatli upvote — boshqa a\'zo, birinchi marta', async () => {
    const repo = makeRepo();
    repo.findById.mockResolvedValue(makeIssue());
    repo.upvote.mockResolvedValue({ added: true, votesCount: 1 });

    const uc = new UpvoteIssueUseCase(repo);
    const r = await uc.execute('i-1', 'm-other');

    expect(r.votesCount).toBe(1);
    expect(repo.upvote).toHaveBeenCalledWith('i-1', 'm-other');
  });

  it("o'z muammosiga ovoz berishni rad etadi", async () => {
    const repo = makeRepo();
    repo.findById.mockResolvedValue(makeIssue({ memberId: 'm-author' }));

    const uc = new UpvoteIssueUseCase(repo);
    await expect(uc.execute('i-1', 'm-author')).rejects.toThrow(DomainError);
    expect(repo.upvote).not.toHaveBeenCalled();
  });

  it("takror ovoz berish rad etiladi (added=false)", async () => {
    const repo = makeRepo();
    repo.findById.mockResolvedValue(makeIssue());
    repo.upvote.mockResolvedValue({ added: false, votesCount: 1 });

    const uc = new UpvoteIssueUseCase(repo);
    await expect(uc.execute('i-1', 'm-other')).rejects.toThrow(DomainError);
  });

  it("topilmagan muammo uchun NotFoundError", async () => {
    const repo = makeRepo();
    repo.findById.mockResolvedValue(null);

    const uc = new UpvoteIssueUseCase(repo);
    await expect(uc.execute('i-x', 'm-other')).rejects.toThrow(NotFoundError);
  });
});
