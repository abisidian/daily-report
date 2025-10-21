import { ensureSupabaseClient } from '../../services/supabaseClient'
import type {
  DailyEntry,
  DraftEntry,
  DailySummary,
  SummaryQueryParams,
  SummaryQueryResult,
} from '../../types/daily'

const TABLE_ENTRIES = 'daily_entries'
const TABLE_SUMMARY = 'daily_summary'

const mapEntry = (record: any): DailyEntry => ({
  id: record.id,
  occurredAt: record.occurred_at,
  title: record.title ?? '',
  details: record.details ?? '',
  mood: record.mood ?? undefined,
  tags: record.tags ?? [],
  createdAt: record.created_at,
  updatedAt: record.updated_at,
})

const mapSummary = (record: any): DailySummary => ({
  id: record.id,
  summaryDate: record.summary_date,
  summaryText: record.summary_text ?? '',
  generatedAt: record.generated_at,
  status: record.status ?? 'pending',
  model: record.model ?? undefined,
  tokensUsed: record.tokens_used ?? undefined,
  retryCount: record.retry_count ?? undefined,
})

const formatDateLocal = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const resolveDateRange = (dateInput: string | Date) => {
  const baseDate =
    typeof dateInput === 'string' ? new Date(dateInput) : new Date(dateInput.getTime())

  if (Number.isNaN(baseDate.getTime())) {
    throw new Error(`无法解析的日期：${dateInput}`)
  }

  const start = new Date(baseDate)
  start.setHours(0, 0, 0, 0)

  const end = new Date(baseDate)
  end.setHours(23, 59, 59, 999)

  const dateString =
    typeof dateInput === 'string' && dateInput.length === 10
      ? dateInput
      : formatDateLocal(start)

  return {
    start: start.toISOString(),
    end: end.toISOString(),
    dateString,
  }
}

export const dailyApi = {
  async fetchTodayEntries() {
    return this.fetchEntriesByDate(new Date())
  },

  async fetchEntriesByDate(dateInput: string | Date) {
    const supabaseClient = ensureSupabaseClient()
    const { start, end } = resolveDateRange(dateInput)

    const { data, error } = await supabaseClient
      .from(TABLE_ENTRIES)
      .select('*')
      .gte('occurred_at', start)
      .lte('occurred_at', end)
      .order('occurred_at', { ascending: false })

    if (error) {
      throw error
    }

    return (data ?? []).map(mapEntry)
  },

  async createEntry(payload: DraftEntry) {
    const supabaseClient = ensureSupabaseClient()
    const insertPayload = {
      title: payload.title,
      details: payload.details,
      tags: payload.tags,
      mood: payload.mood,
      occurred_at: new Date().toISOString(),
    }

    const { data, error } = await supabaseClient
      .from(TABLE_ENTRIES)
      .insert(insertPayload)
      .select()
      .single()

    if (error) {
      throw error
    }

    return mapEntry(data)
  },

  async fetchTodaySummary() {
    return this.fetchSummaryByDate(new Date())
  },

  async fetchSummaryByDate(dateInput: string | Date) {
    const supabaseClient = ensureSupabaseClient()
    const { dateString } = resolveDateRange(dateInput)

    const { data, error } = await supabaseClient
      .from(TABLE_SUMMARY)
      .select('*')
      .eq('summary_date', dateString)
      .order('generated_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) {
      throw error
    }

    return data ? mapSummary(data) : undefined
  },

  async fetchSummaries(params: SummaryQueryParams = {}): Promise<SummaryQueryResult> {
    const {
      page = 1,
      pageSize = 10,
      keyword,
      status = 'all',
      from,
      to,
    } = params

    const supabaseClient = ensureSupabaseClient()
    const offset = (page - 1) * pageSize
    const rangeEnd = offset + pageSize - 1

    let query = supabaseClient
      .from(TABLE_SUMMARY)
      .select('*', { count: 'exact' })
      .order('summary_date', { ascending: false })
      .range(offset, rangeEnd)

    if (keyword) {
      query = query.ilike('summary_text', `%${keyword}%`)
    }

    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    if (from) {
      query = query.gte('summary_date', from)
    }

    if (to) {
      query = query.lte('summary_date', to)
    }

    const { data, error, count } = await query

    if (error) {
      throw error
    }

    return {
      summaries: (data ?? []).map(mapSummary),
      total: count ?? 0,
    }
  },
}
