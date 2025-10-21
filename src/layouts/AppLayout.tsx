import { NavLink, Outlet } from 'react-router-dom'

const navigationItems = [
  { to: '/', label: '今日概览' },
  { to: '/history', label: '历史记录' },
  { to: '/settings', label: '设置' },
]

const AppLayout = () => {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <aside className="hidden w-64 border-r border-slate-200 bg-white p-6 shadow-sm md:flex md:flex-col">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            AI 日报
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">
            日程与总结中心
          </h1>
        </div>
        <nav className="flex flex-1 flex-col gap-2">
          {navigationItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                [
                  'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-4 text-xs text-slate-400">
          晚上 24 点将自动生成总结
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="border-b border-slate-200 bg-white px-4 py-3 shadow-sm md:hidden">
          <div className="text-lg font-semibold text-slate-900">AI 日报</div>
        </header>
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
