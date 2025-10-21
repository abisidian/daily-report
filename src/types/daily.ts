export interface DailyEntry {
  id: string
  occurredAt: string
  title: string
  details: string
  mood?: 'positive' | 'neutral' | 'negative'
  tags?: string[]
  createdAt: string
  updatedAt: string
}

export interface DailySummary {
  id: string
  summaryDate: string
  summaryText: string
  generatedAt: string
  status: 'pending' | 'done' | 'failed'
  model?: string
  tokensUsed?: number
  retryCount?: number
}

export interface DraftEntry {
  title: string
  details: string
  mood?: 'positive' | 'neutral' | 'negative'
  tags: string[]
}

export interface SummaryQueryParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: DailySummary['status'] | 'all'
  from?: string
  to?: string
}

export interface SummaryQueryResult {
  summaries: DailySummary[]
  total: number
}
