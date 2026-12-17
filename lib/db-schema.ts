// FontBox 가 쓰는 Supabase 스키마 이름 — 이 상수 하나만 바꾼다.
// caboo-core-prod 의 font 스키마 (옛 공용 DB 에서는 fonts 였다).
// 환경변수(NEXT_PUBLIC_SUPABASE_URL·키)와 반드시 함께 움직인다: 하나만 바뀌면 모든 DB 호출이 실패한다.
// 브라우저(공개 키)·서버 액션·scripts/*.ts 가 모두 이 값을 쓴다.
export const DB_SCHEMA = 'font'
