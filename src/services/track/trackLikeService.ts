/**
 * Track Like Service — 트랙 좋아요 상태 조회를 담당한다(변경은 toggleTrackLikeAction).
 */
import { getLikedTrackIds } from '@/repositories/track/like.repository';

export async function fetchLikedTrackIds(
  userId: string,
  trackIds: string[],
): Promise<{ data: Set<string>; error: Error | null }> {
  if (trackIds.length === 0) {
    return { data: new Set(), error: null };
  }

  const { data, error } = await getLikedTrackIds(userId, trackIds);
  return { data: new Set(data), error };
}
