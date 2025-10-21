# AI 日报系统前端

基于 React + TypeScript + Vite 搭建的个人 AI 日报系统前端。支持记录每日事件、查看最新 AI 总结，并预留与 Supabase / DeepSeek 的集成接口。

## 功能概览
- 仪表盘：快速录入当天事件，查看实时列表与 AI 总结。
- 历史页：预留按日归档展示，后续接入 Supabase 查询即可。
- 设置页：预留 DeepSeek 模型、定时任务等配置入口。
- 数据层：封装 Supabase 读写逻辑，使用 React Query + Zustand 管理状态。

## 开发环境
1. 确保已安装 Node.js ≥ 20（推荐使用 `nvm use 22`）。
2. 安装依赖：
   ```bash
   npm install
   ```
3. 启动本地开发：
   ```bash
   npm run dev
   ```

## 环境变量
复制 `.env.example` 为 `.env` 并填写实际信息：

| 变量 | 说明 | 是否前端可见 |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Supabase 项目地址 | ✅ |
| `VITE_SUPABASE_ANON_KEY` | Supabase 匿名 Key | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase 服务 Key（仅脚本） | ❌ |
| `DEEPSEEK_API_KEY` | DeepSeek API Key（仅脚本） | ❌ |
| `DEEPSEEK_API_URL` | DeepSeek 接口地址，默认 `https://api.deepseek.com/v1/chat/completions` | ❌ |
| `DEEPSEEK_MODEL` | 深度求索模型名称，默认 `deepseek-chat` | ❌ |

> 带 `VITE_` 前缀的变量会被注入到浏览器端，其余变量只用于 Node 脚本，请勿泄露服务端凭证。

## Supabase 表结构示例
在 Supabase SQL Editor 或迁移脚本中执行：
```sql
create table if not exists daily_entries (
  id uuid primary key default gen_random_uuid(),
  occurred_at timestamptz not null,
  title text not null,
  details text not null,
  mood text check (mood in ('positive', 'neutral', 'negative')),
  tags text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists daily_summary (
  id uuid primary key default gen_random_uuid(),
  summary_date date not null,
  summary_text text,
  status text default 'pending',
  model text,
  tokens_used integer,
  retry_count integer default 0,
  generated_at timestamptz default now()
);
```

> 如需启用行级安全（RLS），可根据后续多用户需求制定策略。匿名 Key 仅用于前端写入 `daily_entries`，AI 总结通过服务端脚本写入 `daily_summary`。

## AI 总结脚本
项目内置 `scripts/dailySummarizer.ts`，用于汇总当日事件并调用 DeepSeek 生成总结。可手动执行或配置 cron/pm2 定时运行。

```bash
# 生成当天总结
npm run summarize

# 生成指定日期总结（格式 YYYY-MM-DD）
npm run summarize -- 2025-02-07
```

脚本流程：
1. 使用 `SUPABASE_SERVICE_ROLE_KEY` 读取指定日期的 `daily_entries`。
2. 构建 Prompt 调用 DeepSeek Chat Completion，生成结构化日报。
3. 通过 `summary_date` upsert 到 `daily_summary`，记录 tokens / model 信息。
4. 如果当天无事件，将写入提示文本；如调用失败会将状态标记为 `failed`。

- 可使用系统 `cron` 或 pm2 计划任务在每日 00:00 执行 `npm run summarize`，实现自动总结。

## 后续工作
- 在历史页实现筛选、按日期分页等查询能力。
- 设置页可与 `user_preferences` 表打通，允许自定义 DeepSeek 模型、提醒时间等。
