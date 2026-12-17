# supabase/ — 옛 공용 DB 시절의 기록

이 폴더의 SQL 은 옛 공용 Supabase(tzfalc…)의 `fonts` 스키마를 만들 때 쓴 것이다. **새 DB 에 실행하지 않는다.**

- 지금 DB: caboo-core-prod 의 `font` 스키마
- 표·권한·RLS: [caboo-core-db](https://github.com/caboojoy/caboo-core-db) `supabase/migrations/20261217100000_font_base.sql`
- 앱 코드의 스키마 이름: `lib/db-schema.ts` 의 `DB_SCHEMA` 한 곳

옛 정의(01_fonts_schema.sql)와 운영 DB 가 달랐던 점 — 2026-12-17 카탈로그 스냅샷으로 확인:
`webfont_css`·`source`(기본값 `'google'`) 컬럼이 표 끝에 있고, `cdn_url` 은 null 을 허용한다.
새 DB 의 `font.fonts` 는 운영 DB 쪽 정의를 그대로 따른다.
`favorites` 표는 새 DB 에 만들지 않았다 (즐겨찾기는 브라우저 localStorage 에만 저장).
