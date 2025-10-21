import 'dotenv/config'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { DailyEntry } from '../src/types/daily'

interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface DeepSeekChoice {
  index: number
  message: {
    role: 'assistant'
    content: string
  }
  finish_reason?: string
}

interface DeepSeekUsage {
  prompt_tokens?: number
  completion_tokens?: number
  total_tokens?: number
}

interface DeepSeekResponse {
  id?: string
  choices: DeepSeekChoice[]
  usage?: DeepSeekUsage
}

const SUPABASE_URL =
  process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY
const DEEPSEEK_API_URL =
  process.env.DEEPSEEK_API_URL ?? 'https://api.deepseek.com/v1/chat/completions'
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL ?? 'deepseek-chat'

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('缺少 Supabase 服务端凭证，请在环境变量中配置 SUPABASE_URL 与 SUPABASE_SERVICE_ROLE_KEY。')
  process.exit(1)
}

if (!DEEPSEEK_API_KEY) {
  console.error('缺少 DeepSeek API Key，请在环境变量中配置 DEEPSEEK_API_KEY。')
  process.exit(1)
}

const DEFAULT_FETCH_TIMEOUT = Number.parseInt(process.env.FETCH_TIMEOUT_MS ?? '120000', 10)
const DEEPSEEK_TIMEOUT = Number.parseInt(process.env.DEEPSEEK_TIMEOUT_MS ?? '120000', 10)

const originalFetch = globalThis.fetch

const supportsAbortSignalAny = typeof (AbortSignal as unknown as { any?: unknown }).any === 'function'
const supportsAbortSignalTimeout =
  typeof (AbortSignal as unknown as { timeout?: unknown }).timeout === 'function'

const createTimeoutSignal = (timeoutMs: number) => {
  if (supportsAbortSignalTimeout) {
    return (AbortSignal as unknown as { timeout: (ms: number) => AbortSignal }).timeout(timeoutMs)
  }
  const controller = new AbortController()
  setTimeout(() => controller.abort(), timeoutMs)
  return controller.signal
}

const combineSignals = (external?: AbortSignal, timeoutMs?: number) => {
  if (!timeoutMs || timeoutMs <= 0) {
    return external
  }

  const timeoutSignal = createTimeoutSignal(timeoutMs)
  if (!external) {
    return timeoutSignal
  }

  if (supportsAbortSignalAny) {
    return (AbortSignal as unknown as { any: (signals: AbortSignal[]) => AbortSignal }).any([
      external,
      timeoutSignal,
    ])
  }

  const controller = new AbortController()
  const forward = () => controller.abort()
  external.addEventListener('abort', forward)
  timeoutSignal.addEventListener('abort', forward)
  return controller.signal
}

const fetchWithTimeout: typeof fetch = async (input, init) => {
  const initWithTimeout = (init ?? {}) as RequestInit & { timeout?: number }
  const { timeout, signal, ...rest } = initWithTimeout
  const timeoutMs = typeof timeout === 'number' ? timeout : DEFAULT_FETCH_TIMEOUT
  const finalInit: RequestInit = {
    ...rest,
    signal: combineSignals(signal, timeoutMs),
  }

  try {
    return await originalFetch(input, finalInit)
  } catch (error) {
    if ((error as Error).name === 'TimeoutError' || (error as Error).name === 'AbortError') {
      throw new Error('请求超时，请稍后重试。')
    }
    throw error
  }
}

const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  global: {
    fetch: fetchWithTimeout,
  },
})

const formatDateLocal = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getTargetDate = () => {
  const input = process.argv[2]
  if (input) {
    const parsed = new Date(input)
    if (Number.isNaN(parsed.getTime())) {
      console.warn(`无法解析传入的日期 ${input}，将使用当天日期。`)
    } else {
      parsed.setHours(0, 0, 0, 0)
      return parsed
    }
  }
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

const buildPrompt = (entries: DailyEntry[], summaryDate: string) => {
  const formatted = entries
    .map((entry, index) => {
      const time = new Date(entry.occurredAt).toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
      })
      const mood =
        entry.mood === 'positive'
          ? '（情绪：积极）'
          : entry.mood === 'negative'
            ? '（情绪：低落）'
            : ''
      const tags = entry.tags?.length ? ` 标签：${entry.tags.join(', ')}` : ''
      return `${index + 1}. [${time}] ${entry.title}${mood}${tags}\n   ${entry.details}`
    })
    .join('\n')

  return `请你根据 ${summaryDate} 的个人事件，生成一篇结构化的中文 AI 日报。日报需包含：\n- 今日亮点总结\n- 问题与挑战\n- 待处理或跟进事项\n- 整体情绪与建议\n\n具体事件列表如下：\n${formatted}`
}

const fetchEntries = async (date: Date) => {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)
  const end = new Date(date)
  end.setHours(23, 59, 59, 999)

  const { data, error } = await supabase
    .from('daily_entries')
    .select('*')
    .gte('occurred_at', start.toISOString())
    .lte('occurred_at', end.toISOString())
    .order('occurred_at', { ascending: true })

  if (error) {
    throw error
  }

  return (data ?? []).map((record: any) => ({
    id: record.id,
    occurredAt: record.occurred_at,
    title: record.title,
    details: record.details,
    mood: record.mood ?? undefined,
    tags: record.tags ?? [],
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  })) as DailyEntry[]
}

const callDeepSeek = async (prompt: string) => {
  const messages: DeepSeekMessage[] = [
    {
      role: 'system',
      content:
        '你是一名高效的个人日报助手，请用中文输出精炼且结构清晰的日报内容，必要时使用 Markdown 列表。',
    },
    {
      role: 'user',
      content: prompt,
    },
  ]

  const response = await fetchWithTimeout(DEEPSEEK_API_URL!, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: DEEPSEEK_MODEL,
      messages,
      max_tokens: 800,
      temperature: 0.3,
    }),
    timeout: DEEPSEEK_TIMEOUT,
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`DeepSeek 调用失败：${response.status} ${response.statusText} - ${errorText}`)
  }

  const payload = (await response.json()) as DeepSeekResponse
  const content = payload.choices?.[0]?.message?.content?.trim()

  if (!content) {
    throw new Error('DeepSeek 返回内容为空，无法生成总结。')
  }

  return {
    text: content,
    usage: payload.usage,
  }
}

const saveSummaryRecord = async (
  summaryDate: string,
  payload: Record<string, unknown>,
) => {
  const { data: existing, error: fetchError } = await supabase
    .from('daily_summary')
    .select('id')
    .eq('summary_date', summaryDate)
    .maybeSingle()

  if (fetchError) {
    throw fetchError
  }

  if (existing?.id) {
    const { error } = await supabase
      .from('daily_summary')
      .update(payload)
      .eq('id', existing.id)

    if (error) {
      throw error
    }
  } else {
    const { error } = await supabase.from('daily_summary').insert({
      summary_date: summaryDate,
      ...payload,
    })

    if (error) {
      throw error
    }
  }
}

const upsertSummary = async (summaryDate: string, summaryText: string, usage?: DeepSeekUsage) => {
  await saveSummaryRecord(summaryDate, {
    summary_text: summaryText,
    status: 'done',
    model: DEEPSEEK_MODEL,
    tokens_used: usage?.total_tokens ?? null,
    generated_at: new Date().toISOString(),
  })
}

const markFailedSummary = async (summaryDate: string, reason: string) => {
  await saveSummaryRecord(summaryDate, {
    status: 'failed',
    summary_text: reason,
    generated_at: new Date().toISOString(),
  })
}

const main = async () => {
  const targetDate = getTargetDate()
  const summaryDate = formatDateLocal(targetDate)

  console.log(`开始生成 ${summaryDate} 的 AI 日报...`)

  const entries = await fetchEntries(targetDate)

  if (!entries.length) {
    console.warn('当日没有事件记录，将写入默认总结。')
    await upsertSummary(summaryDate, '今日未记录事件。请补充事件后重新生成总结。')
    console.log('已写入默认总结。')
    return
  }

  try {
    const prompt = buildPrompt(entries, summaryDate)
    const { text, usage } = await callDeepSeek(prompt)
    await upsertSummary(summaryDate, text, usage)
    console.log('AI 日报生成成功。')
  } catch (error) {
    console.error(error)
    await markFailedSummary(summaryDate, error instanceof Error ? error.message : '生成失败')
    process.exitCode = 1
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
