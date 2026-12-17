// Supabase 주소·공개 키 읽기 (브라우저·서버 공용) — jogak-nihongo·espan 과 같은 이름 호환.
//
// 공개 키: 예전 이름 NEXT_PUBLIC_SUPABASE_ANON_KEY 가 있으면 그것, 없으면 새 이름
//          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_…).
// NEXT_PUBLIC_ 값은 빌드 때 코드에 박히므로 반드시 process.env.이름 그대로 쓴다 (동적 접근 금지).
//
// 서버 전용 키(SERVICE_ROLE_KEY·SECRET_KEY)는 여기 두지 않는다 → lib/supabase-server.ts (server-only).
export function supabaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || undefined
}

export function supabasePublicKey(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || undefined
}
