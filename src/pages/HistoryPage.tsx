import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useEntriesByDate, useSummaryList } from '../hooks/useHistoryData'
import type { DailySummary } from '../types/daily'

type SummaryStatusFilter = DailySummary['status'] | 'all'

const statusOptions: { value: SummaryStatusFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'done', label: '已完成' },
  { value: 'pending', label: '等待生成' },
  { value: 'failed', label: '失败' },
]

const statusBadgeStyles: Record<DailySummary['status'], string> = {
  done: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
  pending: 'bg-amber-50 text-amber-600 border border-amber-100',
  failed: 'bg-rose-50 text-rose-600 border border-rose-100',
}

const HistoryPage = () => {
  const pageSize = 8
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<SummaryStatusFilter>('all')
  const [searchInput, setSearchInput] = useState('')
  const [keyword, setKeyword] = useState<string>()
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedSummary, setSelectedSummary] = useState<DailySummary | null>(null)

  const queryParams = useMemo(
    () => ({
      page,
      pageSize,
      status,
      keyword,
    }),
    [page, pageSize, status, keyword],
  )

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
  } = useSummaryList(queryParams)

  const summaries = data?.summaries ?? []
  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  useEffect(() => {
    if (!summaries.length) {
      setSelectedDate(null)
      setSelectedSummary(null)
      return
    }

    const current = summaries.find((item) => item.summaryDate === selectedDate)

    if (current) {
      setSelectedSummary(current)
    } else {
      const first = summaries[0]
      setSelectedDate(first.summaryDate)
      setSelectedSummary(first)
    }
  }, [summaries, selectedDate])

  const entriesQuery = useEntriesByDate(selectedDate ?? undefined)

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = searchInput.trim()
    setPage(1)
    setKeyword(trimmed ? trimmed : undefined)
  }

  const handleStatusChange = (value: SummaryStatusFilter) => {
    setStatus(value)
    setPage(1)
  }

  const handleSelectSummary = (summary: DailySummary) => {
    setSelectedDate(summary.summaryDate)
    setSelectedSummary(summary)
  }

  const goPrevPage = () => {
    setPage((prev) => Math.max(1, prev - 1))
  }

  const goNextPage = () => {
    setPage((prev) => Math.min(totalPages, prev + 1))
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-slate-900">历史总结</h1>
        <p className="text-sm text-slate-500">
          查看往期 AI 日报，并快速回顾当天的原始事件。
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[2fr,3fr]">
        <section className="flex flex-col gap-4">
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-700">关键词检索</label>
              <div className="flex gap-2">
                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="按总结内容或关键词搜索"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="submit"
                  className="inline-flex items-center rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-primary/90"
                >
                  搜索
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleStatusChange(option.value)}
                  className={[
                    'rounded-full border px-3 py-1 text-xs font-medium transition',
                    status === option.value
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200',
                  ].join(' ')}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-xs text-slate-500">
              <span>
                共 {total} 条记录
                {keyword ? ` · 搜索：“${keyword}”` : ''}
              </span>
              {isFetching && <span className="animate-pulse text-primary">同步中…</span>}
            </div>

            {isLoading ? (
              <div className="space-y-3 p-4">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="h-4 w-1/3 rounded bg-slate-200" />
                    <div className="mt-3 h-3 w-full rounded bg-slate-100" />
                    <div className="mt-2 h-3 w-2/3 rounded bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : isError ? (
              <div className="p-6 text-sm text-rose-600">
                加载历史总结失败：{error instanceof Error ? error.message : '请稍后重试'}
              </div>
            ) : summaries.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                暂无历史总结，先去记录今天的事件吧。
              </div>
            ) : (
              <ul className="flex flex-col divide-y divide-slate-200">
                {summaries.map((summary) => {
                  const isActive = summary.summaryDate === selectedDate
                  const badgeStyle = statusBadgeStyles[summary.status]
                  const preview =
                    summary.summaryText.length > 120
                      ? `${summary.summaryText.slice(0, 120)}…`
                      : summary.summaryText || '暂无总结内容'

                  return (
                    <li key={summary.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectSummary(summary)}
                        className={[
                          'flex w-full flex-col items-start gap-2 px-4 py-4 text-left transition',
                          isActive ? 'bg-primary/5' : 'hover:bg-slate-50',
                        ].join(' ')}
                      >
                        <div className="flex w-full items-center justify-between gap-3">
                          <div className="text-sm font-semibold text-slate-900">
                            {new Date(summary.summaryDate).toLocaleDateString('zh-CN', {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                            })}
                          </div>
                          <span className={`rounded-full px-2 py-1 text-xs font-semibold ${badgeStyle}`}>
                            {summary.status === 'done'
                              ? '已完成'
                              : summary.status === 'pending'
                                ? '等待生成'
                                : '失败'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{preview}</p>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}

            {summaries.length > 0 && (
              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={goPrevPage}
                  disabled={page === 1}
                  className="rounded-lg px-3 py-1 font-medium disabled:cursor-not-allowed disabled:text-slate-300"
                >
                  上一页
                </button>
                <span>
                  第 {page}/{totalPages} 页
                </span>
                <button
                  type="button"
                  onClick={goNextPage}
                  disabled={page >= totalPages}
                  className="rounded-lg px-3 py-1 font-medium disabled:cursor-not-allowed disabled:text-slate-300"
                >
                  下一页
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          {selectedSummary ? (
            <>
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">
                      {new Date(selectedSummary.summaryDate).toLocaleDateString('zh-CN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {selectedSummary.generatedAt
                        ? `生成时间：${new Date(selectedSummary.generatedAt).toLocaleString()}`
                        : '生成时间：暂无'}
                    </p>
                  </div>
                  <span
                    className={`self-start rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeStyles[selectedSummary.status]}`}
                  >
                    {selectedSummary.status === 'done'
                      ? '已完成'
                      : selectedSummary.status === 'pending'
                        ? '等待生成'
                        : '失败'}
                  </span>
                </div>

                <div className="mt-5 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {selectedSummary.summaryText || '暂无总结内容'}
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 text-xs text-slate-500 sm:grid-cols-3">
                  <div>
                    <span className="font-semibold text-slate-600">模型</span>
                    <p>{selectedSummary.model ?? 'DeepSeek'}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600">Tokens</span>
                    <p>{selectedSummary.tokensUsed ?? '—'}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600">重试次数</span>
                    <p>{selectedSummary.retryCount ?? 0}</p>
                  </div>
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-base font-semibold text-slate-900">当天事件详情</h3>

                {entriesQuery.isLoading ? (
                  <div className="mt-4 space-y-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div
                        key={index}
                        className="animate-pulse rounded-xl border border-slate-200 bg-slate-50 p-4"
                      >
                        <div className="h-4 w-2/5 rounded bg-slate-200" />
                        <div className="mt-2 h-3 w-full rounded bg-slate-100" />
                      </div>
                    ))}
                  </div>
                ) : entriesQuery.isError ? (
                  <p className="mt-4 text-sm text-rose-600">
                    加载事件失败：{' '}
                    {entriesQuery.error instanceof Error
                      ? entriesQuery.error.message
                      : '请稍后重试'}
                  </p>
                ) : !entriesQuery.data?.length ? (
                  <p className="mt-4 text-sm text-slate-500">当日没有记录事件。</p>
                ) : (
                  <ul className="mt-4 space-y-4">
                    {entriesQuery.data.map((entry) => (
                      <li
                        key={entry.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h4 className="text-sm font-semibold text-slate-900">{entry.title}</h4>
                          <span className="text-xs text-slate-500">
                            {new Date(entry.occurredAt).toLocaleTimeString('zh-CN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{entry.details}</p>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                          {entry.mood && (
                            <span className="rounded-full bg-slate-200 px-2 py-1">
                              情绪：
                              {entry.mood === 'positive'
                                ? '积极'
                                : entry.mood === 'neutral'
                                  ? '平稳'
                                  : '低落'}
                            </span>
                          )}
                          {entry.tags?.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-slate-200 px-2 py-1 text-slate-600"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              暂无可展示的总结，请先在左侧筛选或生成新的 AI 日报。
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default HistoryPage
