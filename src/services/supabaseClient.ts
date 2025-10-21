import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

let client: SupabaseClient | null = null

if (isSupabaseConfigured) {
  client = createClient(supabaseUrl!, supabaseAnonKey!, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
    },
  })
} else {
  console.warn(
    'Supabase 配置缺失，请在 .env 文件中提供 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY',
  )
}

export const supabaseClient = client

export const ensureSupabaseClient = () => {
  if (!supabaseClient) {
    throw new Error(
      'Supabase 未初始化，请在环境变量中配置 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY',
    )
  }
  return supabaseClient
}
