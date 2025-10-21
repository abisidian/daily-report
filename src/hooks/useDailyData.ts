import {
  useQuery,
  useMutation,
  type UseMutationOptions,
  useQueryClient,
} from '@tanstack/react-query'
import { useEffect } from 'react'
import { dailyApi } from '../features/daily/api'
import { useDailyStore } from '../features/daily/store'
import type { DailyEntry, DraftEntry, DailySummary } from '../types/daily'

const DAILY_ENTRIES_KEY = ['daily', 'entries', 'today']
const DAILY_SUMMARY_KEY = ['daily', 'summary', 'today']

export const useDailyEntries = () => {
  const setEntries = useDailyStore((state) => state.setEntries)

  const query = useQuery<DailyEntry[]>({
    queryKey: DAILY_ENTRIES_KEY,
    queryFn: () => dailyApi.fetchTodayEntries(),
  })

  useEffect(() => {
    if (query.isSuccess) {
      setEntries(query.data)
    }
  }, [query.data, query.isSuccess, setEntries])

  return query
}

export const useTodaySummary = () => {
  const setLatestSummary = useDailyStore((state) => state.setLatestSummary)

  const query = useQuery<DailySummary | undefined>({
    queryKey: DAILY_SUMMARY_KEY,
    queryFn: () => dailyApi.fetchTodaySummary(),
  })

  useEffect(() => {
    if (query.isSuccess) {
      setLatestSummary(query.data)
    }
  }, [query.data, query.isSuccess, setLatestSummary])

  return query
}

export const useCreateEntry = (
  options?: UseMutationOptions<DailyEntry, Error, DraftEntry>,
) => {
  const queryClient = useQueryClient()
  const upsertEntry = useDailyStore((state) => state.upsertEntry)
  const resetDraft = useDailyStore((state) => state.resetDraft)

  return useMutation({
    mutationFn: (draft) => dailyApi.createEntry(draft),
    onSuccess: (newEntry) => {
      upsertEntry(newEntry)
      resetDraft()
      queryClient.invalidateQueries({ queryKey: DAILY_ENTRIES_KEY })
    },
    ...(options ?? {}),
  })
}

export const dailyQueryKeys = {
  entries: DAILY_ENTRIES_KEY,
  summary: DAILY_SUMMARY_KEY,
}
