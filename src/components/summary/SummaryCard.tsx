import { useDailyStore } from '../../features/daily/store'

interface SummaryCardProps {
  isLoading: boolean
  isError: boolean
  errorMessage?: string
}

const SummaryCard = ({ isLoading, isError, errorMessage }: SummaryCardProps) => {
  const latestSummary = useDailyStore((state) => state.latestSummary)

  return (
    <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 text-slate-100 shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-slate-400">AI 总结</p>
          <h2 className="mt-2 text-2xl font-semibold">今日回顾</h2>
        </div>
        <span className="rounded-full bg-slate-700/60 px-3 py-1 text-xs font-semibold">
          每晚 00:00 自动生成
        </span>
      </div>

      {isLoading ? (
        <div className="mt-6 space-y-3">
          <div className="h-3 w-2/3 animate-pulse rounded bg-slate-700/80" />
          <div className="h-3 w-3/4 animate-pulse rounded bg-slate-700/60" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-slate-700/40" />
        </div>
      ) : isError ? (
        <div className="mt-5 rounded-xl border border-rose-400/40 bg-rose-500/10 p-4 text-sm text-rose-100">
          总结加载失败：{errorMessage ?? '请稍后重试'}
        </div>
      ) : latestSummary ? (
        <div className="mt-5 space-y-4 text-sm leading-6">
          <p className="whitespace-pre-line">{latestSummary.summaryText}</p>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              状态：
              {latestSummary.status === 'done'
                ? '已完成'
                : latestSummary.status === 'pending'
                  ? '等待生成'
                  : '失败'}
            </span>
            <span>{new Date(latestSummary.generatedAt).toLocaleString()}</span>
          </div>
        </div>
      ) : (
        <div className="mt-5 text-sm leading-6 text-slate-300">
          <p>尚未生成总结，晚上 24 点系统会自动汇总今日事件。</p>
          <p className="mt-3 text-xs text-slate-400">
            也可以后续补充 Supabase Edge Function 或按钮触发即时生成。
          </p>
        </div>
      )}
    </section>
  )
}

export default SummaryCard
