import { createClient } from '@supabase/supabase-js'
import { DB_SCHEMA } from '@/lib/db-schema'
import { supabasePublicKey, supabaseUrl } from '@/lib/supabase-keys'

// 브라우저용 (공개 키). 공개 키 이름 호환은 lib/supabase-keys.ts
export const fontsDb = createClient(supabaseUrl()!, supabasePublicKey()!, {
  db: { schema: DB_SCHEMA },
})

export const supabase = fontsDb
