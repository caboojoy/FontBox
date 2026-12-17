import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { DB_SCHEMA } from '@/lib/db-schema'
import { supabaseUrl } from '@/lib/supabase-keys'

// 서버 전용 키: 예전 이름 SUPABASE_SERVICE_ROLE_KEY 가 있으면 그것, 없으면 새 이름 SUPABASE_SECRET_KEY (sb_secret_…).
// 서버 키는 이 파일에서만 읽는다 (server-only: 브라우저 번들에 들어가면 빌드가 실패한다).
export function supabaseServerKey(): string | undefined {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || undefined
}

export const SERVER_KEY_NAMES = 'SUPABASE_SERVICE_ROLE_KEY (또는 SUPABASE_SECRET_KEY)'

export const createServerClient = () =>
  createClient(supabaseUrl()!, supabaseServerKey()!, {
    db: { schema: DB_SCHEMA },
  })
