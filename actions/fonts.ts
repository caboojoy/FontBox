'use server'

import { createServerClient, supabaseServerKey, SERVER_KEY_NAMES } from '@/lib/supabase-server'
import { DB_SCHEMA } from '@/lib/db-schema'
import { Font } from '@/types'
import { isValidSlug } from '@/lib/slug'
import { isAdmin } from '@/actions/admin-auth'

// 검색어의 ilike 특수문자 이스케이프 (%, _ 는 SQL 와일드카드)
function escapeLike(s: string): string {
  return s.replace(/[%_\\]/g, '\\$&')
}

export async function getFonts(filters: {
  language?: string
  category?: string
  license?: string
  search?: string
  sort?: string
} = {}): Promise<Font[]> {
  const db = createServerClient()
  let query = db.from('fonts').select('*')

  if (filters.language && filters.language !== 'all') {
    if (filters.language === 'korean')  query = query.eq('supports_korean', true)
    if (filters.language === 'english') query = query.eq('supports_latin', true).neq('language', 'korean')
    if (filters.language === 'both')    query = query.eq('language', 'both')
  }
  if (filters.category && filters.category !== 'all') {
    query = query.eq('category', filters.category)
  }
  if (filters.license && filters.license !== 'all') {
    query = query.eq('license', filters.license)
  }
  if (filters.search?.trim()) {
    // 특수문자 이스케이프 후 검색
    const q = escapeLike(filters.search.trim())
    query = query.or(
      `name.ilike.%${q}%,designer.ilike.%${q}%,foundry.ilike.%${q}%`
    )
  }

  switch (filters.sort) {
    case 'popular': query = query.order('download_count', { ascending: false }); break
    case 'newest':  query = query.order('created_at',     { ascending: false }); break
    case 'name':    query = query.order('name',           { ascending: true  }); break
    default:
      query = query
        .order('is_featured',    { ascending: false })
        .order('download_count', { ascending: false })
  }

  const { data, error } = await query
  if (error) { console.error('getFonts:', error); return [] }
  return (data as Font[]) || []
}

export async function getFontBySlug(slug: string): Promise<Font | null> {
  const db = createServerClient()
  const { data, error } = await db
    .from('fonts').select('*').eq('slug', slug).single()
  if (error) return null

  // 조회수 증가 — await 추가 (Vercel serverless에서 floating promise 방지)
  await db.from('fonts')
    .update({ download_count: (data.download_count || 0) + 1 })
    .eq('id', data.id)

  return data as Font
}

export async function getSimilarFonts(font: Font, limit = 4): Promise<Font[]> {
  const db = createServerClient()
  const { data } = await db
    .from('fonts').select('*')
    .eq('category', font.category)
    .eq('language', font.language)
    .neq('id', font.id)
    .limit(limit)
  return (data as Font[]) || []
}

type WriteResult = { success: boolean; error?: string }

// 쓰기 작업 공통 처리 — 관리자 키가 없거나 예외가 나도 던지지 않고 화면에 보여줄 오류 문구로 돌려준다
// (서버 액션이 예외를 던지면 운영 환경에서는 메시지가 가려져 원인을 알 수 없다)
async function write(run: (db: ReturnType<typeof createServerClient>) => Promise<WriteResult>): Promise<WriteResult> {
  // 서버 액션은 화면 밖에서도 직접 부를 수 있으므로 여기서 관리자 로그인을 다시 확인한다
  if (!(await isAdmin())) {
    return { success: false, error: '관리자 로그인이 필요합니다. 다시 로그인해 주세요.' }
  }
  if (!supabaseServerKey()) {
    return { success: false, error: `서버에 ${SERVER_KEY_NAMES} 가 설정되지 않아 저장·수정·삭제를 할 수 없습니다.` }
  }
  try {
    return await run(createServerClient())
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : String(e) }
  }
}

export async function addFont(
  font: Omit<Font, 'id' | 'created_at' | 'updated_at' | 'download_count'>
): Promise<WriteResult> {
  if (!isValidSlug(font.slug)) {
    return { success: false, error: `slug "${font.slug}" 가 올바르지 않습니다. 영문 소문자·숫자·하이픈(-)만 쓸 수 있습니다.` }
  }
  return write(async db => {
    const { error } = await db.from('fonts').insert({ ...font, download_count: 0 })
    if (error) return { success: false, error: error.message }
    return { success: true }
  })
}

export async function updateFont(id: string, updates: Partial<Font>): Promise<WriteResult> {
  return write(async db => {
    const { data, error } = await db.from('fonts').update(updates).eq('id', id).select('id')
    if (error) return { success: false, error: error.message }
    if (!data?.length) return { success: false, error: '수정할 폰트를 찾지 못했습니다. 이미 삭제됐을 수 있습니다.' }
    return { success: true }
  })
}

export async function deleteFont(id: string): Promise<WriteResult> {
  return write(async db => {
    const { data, error } = await db.from('fonts').delete().eq('id', id).select('id')
    if (error) return { success: false, error: error.message }
    if (!data?.length) return { success: false, error: '삭제할 폰트를 찾지 못했습니다. 이미 삭제됐을 수 있습니다.' }
    return { success: true }
  })
}

export async function getFontStats(): Promise<{
  total: number; korean: number; english: number; both: number; featured: number
}> {
  const db = createServerClient()
  const { data } = await db
    .from('fonts')
    .select('language, is_featured, supports_korean')

  if (!data) return { total: 0, korean: 0, english: 0, both: 0, featured: 0 }

  return {
    total:    data.length,
    korean:   data.filter(f => f.supports_korean).length,
    english:  data.filter(f => f.language === 'english').length,
    both:     data.filter(f => f.language === 'both').length,
    featured: data.filter(f => f.is_featured).length,
  }
}

export async function getAllFontSlugs(): Promise<string[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .schema(DB_SCHEMA)
    .from('fonts')
    .select('slug')

  if (error || !data) return []
  return data.map((row: { slug: string }) => row.slug)
}

