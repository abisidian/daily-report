import { useDailyStore } from '../../features/daily/store'

const moodColorMap: Record<string, string> = {
  positive: 'bg-emerald-50 text-emerald-600',
  neutral: 'bg-slate-100 text-slate-600',
  negative: 'bg-rose-50 text-rose-600',
}

interface DailyEntryListProps {
  isLoading: boolean
  isError: boolean
  errorMessage?: string
}

const DailyEntryList = ({ isLoading, isError, errorMessage }: DailyEntryListProps) => {
  const entries = useDailyStore((state) => state.entries)

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="h-5 w-1/3 rounded bg-slate-200" />
            <div className="mt-3 h-4 w-full rounded bg-slate-100" />
            <div className="mt-2 h-4 w-2/3 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-600">
        加载事件列表失败：{errorMessage ?? '请稍后重试'}
      </div>
    )
  }

  if (!entries.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        暂时没有事件记录，先写下今天的第一个事件吧。
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {entries.map((entry) => (
        <article
          key={entry.id}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-slate-900">{entry.title}</h3>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>
                {new Date(entry.occurredAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              {entry.tags?.length ? <span>·</span> : null}
              {entry.tags?.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-600">{entry.details}</p>
          {entry.mood && (
            <span
              className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${moodColorMap[entry.mood]}`}
            >
              情绪：
              {entry.mood === 'positive'
                ? '积极'
                : entry.mood === 'neutral'
                  ? '平稳'
                  : '低落'}
            </span>
          )}
        </article>
      ))}
    </div>
  )
}

export default DailyEntryList
