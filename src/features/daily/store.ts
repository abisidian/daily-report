import { create } from 'zustand'
import { type DraftEntry, type DailyEntry, type DailySummary } from '../../types/daily'

interface DailyState {
  entries: DailyEntry[]
  latestSummary?: DailySummary
  draft: DraftEntry
  setEntries: (entries: DailyEntry[]) => void
  upsertEntry: (entry: DailyEntry) => void
  removeEntry: (id: string) => void
  setLatestSummary: (summary?: DailySummary) => void
  resetDraft: () => void
  updateDraft: (draft: Partial<DraftEntry>) => void
}

const emptyDraft: DraftEntry = {
  title: '',
  details: '',
  mood: 'neutral',
  tags: [],
}

export const useDailyStore = create<DailyState>((set) => ({
  entries: [],
  latestSummary: undefined,
  draft: emptyDraft,
  setEntries: (entries) => set({ entries }),
  upsertEntry: (entry) =>
    set((state) => {
      const exists = state.entries.some((item) => item.id === entry.id)
      return {
        entries: exists
          ? state.entries.map((item) => (item.id === entry.id ? entry : item))
          : [entry, ...state.entries],
      }
    }),
  removeEntry: (id) =>
    set((state) => ({ entries: state.entries.filter((item) => item.id !== id) })),
  setLatestSummary: (summary) => set({ latestSummary: summary }),
  resetDraft: () => set({ draft: emptyDraft }),
  updateDraft: (draft) =>
    set((state) => ({
      draft: { ...state.draft, ...draft },
    })),
}))
