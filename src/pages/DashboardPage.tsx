import DailyEntryForm from '../components/daily/DailyEntryForm'
import DailyEntryList from '../components/daily/DailyEntryList'
import SummaryCard from '../components/summary/SummaryCard'
import { useDailyEntries, useTodaySummary } from '../hooks/useDailyData'

const DashboardPage = () => {
  const {
    isLoading: entriesLoading,
    isError: entriesError,
    error: entriesErrorObject,
    isFetching,
  } = useDailyEntries()
  const {
    isLoading: summaryLoading,
    isError: summaryError,
    error: summaryErrorObject,
  } = useTodaySummary()

  return (
    <div className="flex flex-col gap-8 pb-12">
      <header className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">今日仪表盘</h1>
            <p className="text-sm text-slate-500">
              记录日常事件，自动生成高质量 AI 日报。
            </p>
          </div>
          <div className="flex gap-4 text-sm text-slate-500">
            <span>日期：{new Date().toLocaleDateString()}</span>
            {isFetching && <span className="animate-pulse text-primary">同步中…</span>}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
            <div className="text-xs text-slate-400">事件</div>
            <div className="mt-1 text-lg font-semibold text-slate-900">即时记录</div>
          </div>
          <div className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
            <div className="text-xs text-slate-400">AI</div>
            <div className="mt-1 text-lg font-semibold text-slate-900">午夜汇总</div>
          </div>
          <div className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
            <div className="text-xs text-slate-400">存储</div>
            <div className="mt-1 text-lg font-semibold text-slate-900">Supabase 持久化</div>
          </div>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[2fr,1fr]">
        <div className="flex flex-col gap-8">
          <DailyEntryForm />
          <DailyEntryList
            isLoading={entriesLoading}
            isError={entriesError}
            errorMessage={entriesErrorObject?.message}
          />
        </div>
        <div className="flex flex-col gap-6">
          <SummaryCard
            isLoading={summaryLoading}
            isError={summaryError}
            errorMessage={summaryErrorObject?.message}
          />
          <section className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
            <h3 className="text-base font-semibold text-slate-900">自动化状态</h3>
            <ul className="mt-4 space-y-3">
              <li>· Node.js 定时任务将在后端脚本中实现</li>
              <li>· DeepSeek 接口调用将在服务器端完成</li>
              <li>· 已接入 Supabase 前端 SDK，待配置真实凭据即可落地</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
