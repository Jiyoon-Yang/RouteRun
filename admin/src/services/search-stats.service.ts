import { unstable_cache } from "next/cache"

import {
  fetchActiveUsers,
  fetchSearchStats,
  fetchSignupSources,
} from "@/repositories/search-stats.repository"

// 구글 데이터는 하루 단위로 갱신되니 대시보드를 열 때마다 부르지 않는다.
const getCachedSearchStats = unstable_cache(
  fetchSearchStats,
  ["search-stats"],
  { revalidate: 6 * 60 * 60 }
)

/**
 * 대시보드 검색 유입 카드 데이터. 환경 변수가 없으면(로컬 등) null.
 * 설정 전 null이 캐시에 남지 않도록 환경 변수 확인은 캐시 밖에서 한다.
 */
export async function getSearchStats() {
  const siteUrl = process.env.GSC_SITE_URL
  const propertyId = process.env.GA4_PROPERTY_ID

  if (!process.env.GOOGLE_SERVICE_ACCOUNT_JSON || !siteUrl || !propertyId) {
    return null
  }

  return getCachedSearchStats(siteUrl, propertyId)
}

// 가입 수는 검색 지표보다 자주(1시간) 새로 받는다.
const getCachedSignupSources = unstable_cache(
  fetchSignupSources,
  ["signup-sources"],
  { revalidate: 60 * 60 }
)

/** 대시보드 가입 경로 카드 데이터. GA 환경 변수가 없으면 null. */
export async function getSignupSources() {
  const propertyId = process.env.GA4_PROPERTY_ID

  if (!process.env.GOOGLE_SERVICE_ACCOUNT_JSON || !propertyId) {
    return null
  }

  return getCachedSignupSources(propertyId)
}

const getCachedActiveUsers = unstable_cache(
  fetchActiveUsers,
  ["active-users"],
  { revalidate: 60 * 60 }
)

/** 대시보드 활성 사용자 카드 데이터. GA 환경 변수가 없으면 null. */
export async function getActiveUsers() {
  const propertyId = process.env.GA4_PROPERTY_ID

  if (!process.env.GOOGLE_SERVICE_ACCOUNT_JSON || !propertyId) {
    return null
  }

  return getCachedActiveUsers(propertyId)
}
