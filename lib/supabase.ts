import { createClient, SupabaseClient } from '@supabase/supabase-js'
import 'server-only'
import { DB_SCHEMA } from '@/lib/db-schema'
import { supabasePublicKey, supabaseUrl } from '@/lib/supabase-keys'
import { supabaseServerKey } from '@/lib/supabase-server'


const url  = supabaseUrl()
const anon = supabasePublicKey()
const svc  = supabaseServerKey() || anon

// 환경변수 누락 시 명확한 에러
if (!url || !anon) {
  throw new Error(`Supabase 환경변수 누락: URL=${url}, ANON=${anon ? '있음' : '없음'}`)
}

export const fontsDb: SupabaseClient = createClient(url, anon, {
  db: { schema: DB_SCHEMA },
})

export const createServerClient = (): SupabaseClient =>
  createClient(url, svc!, {
    db: { schema: DB_SCHEMA },
  })

export const authClient: SupabaseClient = createClient(url, anon)
export const supabase = fontsDb