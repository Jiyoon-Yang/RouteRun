/**
 * Course Like Service — 코스 좋아요 상태 조회를 담당한다(변경은 toggleCourseLikeAction).
 */
import { getLikedRouteIds } from '@/repositories/course/like.repository';

export async function fetchLikedCourseIds(
  userId: string,
  courseIds: string[],
): Promise<{ data: Set<string>; error: Error | null }> {
  if (courseIds.length === 0) {
    return { data: new Set(), error: null };
  }

  const { data, error } = await getLikedRouteIds(userId, courseIds);
  return { data: new Set(data), error };
}
