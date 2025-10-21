import { useMemo } from 'react'
import type { FormEvent } from 'react'
import { useCreateEntry } from '../../hooks/useDailyData'
import { useDailyStore } from '../../features/daily/store'

const moodOptions = [
  { value: 'positive', label: '积极' },
  { value: 'neutral', label: '平稳' },
  { value: 'negative', label: '低落' },
]

const DailyEntryForm = () => {
  const draft = useDailyStore((state) => state.draft)
  const updateDraft = useDailyStore((state) => state.updateDraft)
  const mutation = useCreateEntry()

  const isSubmitDisabled = useMemo(() => {
    return !draft.title.trim() || !draft.details.trim() || mutation.isPending
  }, [draft.title, draft.details, mutation.isPending])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitDisabled) return
    mutation.mutate({
      title: draft.title.trim(),
      details: draft.details.trim(),
      mood: draft.mood,
      tags: draft.tags,
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="space-y-1.5">
        <h2 className="text-lg font-semibold text-slate-900">今天发生了什么？</h2>
        <p className="text-sm text-slate-500">
          记录关键事件，AI 将在午夜为你自动生成总结。
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">标题</span>
          <input
            required
            maxLength={60}
            value={draft.title}
            onChange={(event) => updateDraft({ title: event.target.value })}
            placeholder="例如：完成前端架构方案"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-700">心情</span>
          <select
            value={draft.mood}
            onChange={(event) =>
              updateDraft({ mood: event.target.value as typeof draft.mood })
            }
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            {moodOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-slate-700">详细描述</span>
        <textarea
          required
          rows={4}
          value={draft.details}
          onChange={(event) => updateDraft({ details: event.target.value })}
          placeholder="记录关键过程、结果或感受..."
          className="resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-slate-700">标签（用逗号分隔）</span>
        <input
          value={draft.tags.join(', ')}
          onChange={(event) =>
            updateDraft({
              tags: event.target.value
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean),
            })
          }
          placeholder="产品设计, 客户反馈"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </label>

      <div className="flex items-center justify-end gap-3">
        {mutation.isError && (
          <span className="text-sm text-red-500">
            保存失败：{mutation.error?.message ?? '请稍后重试'}
          </span>
        )}

        <button
          type="submit"
          disabled={isSubmitDisabled}
          className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {mutation.isPending ? '保存中…' : '保存事件'}
        </button>
      </div>
    </form>
  )
}

export default DailyEntryForm
