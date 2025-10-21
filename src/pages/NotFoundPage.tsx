import { Link } from 'react-router-dom'

const NotFoundPage = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-50 px-6 text-center text-slate-700">
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-slate-400">
          404
        </p>
        <h1 className="mt-4 text-3xl font-semibold text-slate-900">
          页面走丢了
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          你访问的链接不存在，返回仪表盘继续记录今天的事件吧。
        </p>
      </div>
      <Link
        to="/"
        className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-primary/90"
      >
        返回首页
      </Link>
    </div>
  )
}

export default NotFoundPage
