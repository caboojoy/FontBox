// scripts/*.ts 전용 (Node CLI · GitHub Actions). 앱 번들에는 들어가지 않는다.
// 앱의 server-only 모듈(lib/supabase-server.ts)은 Next 밖에서 import 하면 예외를 던지므로
// 같은 이름 호환을 여기 따로 둔다 — 서버 키: SUPABASE_SERVICE_ROLE_KEY, 없으면 SUPABASE_SECRET_KEY.
// dotenv.config() 뒤에 불러야 .env.local 값이 보인다 (함수라 부르는 시점에 읽는다).
export const SCRIPT_KEY_NAMES = 'NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (또는 SUPABASE_SECRET_KEY)'

export function scriptSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
}

export function scriptServerKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || ''
}
