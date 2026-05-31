// Bot orqali xarid miqdorini kiritish konversatsiyasi uchun vaqtinchalik sessiya
export interface ProcDraft {
  step: 'AWAIT_QUANTITY';
  requestId: string;
  startedAt: number;
}

const TTL_MS = 10 * 60 * 1000;
const drafts = new Map<number, ProcDraft>();

export const procDraftStore = {
  get(chatId: number): ProcDraft | undefined {
    const d = drafts.get(chatId);
    if (!d) return undefined;
    if (Date.now() - d.startedAt > TTL_MS) {
      drafts.delete(chatId);
      return undefined;
    }
    return d;
  },
  set(chatId: number, draft: ProcDraft): void {
    drafts.set(chatId, draft);
  },
  clear(chatId: number): void {
    drafts.delete(chatId);
  },
};
