// Bot orqali muammo yaratish konversatsiyasi uchun vaqtinchalik (xotira) sessiya
import type { IssueCategory, IssuePriority } from '../../../domain/entities/Issue';

export type DraftStep = 'AWAIT_CATEGORY' | 'AWAIT_TITLE' | 'AWAIT_DESCRIPTION';

export interface IssueDraft {
  step: DraftStep;
  category?: IssueCategory;
  priority?: IssuePriority;
  title?: string;
  startedAt: number;
}

const TTL_MS = 15 * 60 * 1000;
const drafts = new Map<number, IssueDraft>();

export const issueDraftStore = {
  get(chatId: number): IssueDraft | undefined {
    const d = drafts.get(chatId);
    if (!d) return undefined;
    if (Date.now() - d.startedAt > TTL_MS) {
      drafts.delete(chatId);
      return undefined;
    }
    return d;
  },
  set(chatId: number, draft: IssueDraft): void {
    drafts.set(chatId, draft);
  },
  clear(chatId: number): void {
    drafts.delete(chatId);
  },
};
