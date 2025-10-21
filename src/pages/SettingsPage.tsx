const SettingsPage = () => {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">系统设置</h1>
        <p className="mt-1 text-sm text-slate-500">
          这里将提供 DeepSeek 模型、定时任务与提醒配置。
        </p>
      </header>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">
          前端设置面板已经预留，后续可以通过 Supabase 表（例如 user_preferences）持久化。
        </p>
        <div className="rounded-xl bg-slate-100 p-4 text-xs text-slate-500">
          <p className="font-semibold text-slate-700">建议存储字段：</p>
          <ul className="mt-2 space-y-1">
            <li>· DeepSeek 接口地址与模型名称</li>
            <li>· 定时任务时间（默认 00:00）</li>
            <li>· 是否开启每日提醒或邮件推送</li>
          </ul>
        </div>
      </section>
    </div>
  )
}

export default SettingsPage
