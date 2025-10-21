import { useQuery } from '@tanstack/react-query'
import { dailyApi } from '../features/daily/api'
import type { DailyEntry, SummaryQueryParams, SummaryQueryResult } from '../types/daily'

export const useSummaryList = (params: SummaryQueryParams) => {
  return useQuery<SummaryQueryResult>({
    queryKey: ['daily', 'history', 'summaries', params],
    queryFn: () => dailyApi.fetchSummaries(params),
    placeholderData: (previousData) => previousData,
  })
}

export const useEntriesByDate = (date?: string) => {
  return useQuery<DailyEntry[]>({
    queryKey: ['daily', 'entries', 'by-date', date],
    queryFn: () => dailyApi.fetchEntriesByDate(date!),
    enabled: Boolean(date),
  })
}
