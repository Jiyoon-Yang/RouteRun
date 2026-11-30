// 브라우저에서 좋아요 여부를 읽는 쿼리(home.repository처럼 브라우저 클라이언트를 쓴다). 좋아요 변경은 track.repository(서버)
import { createClient } from '@/lib/supabase/client';

export async function getLikedTrackIds(
  userId: string,
  trackIds: string[],
): Promise<{ data: string[]; error: Error | null }> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('track_likes')
    .select('track_id')
    .eq('user_id', userId)
    .in('track_id', trackIds)
    .returns<{ track_id: string }[]>();

  if (error) return { data: [], error: new Error(error.message) };
  return { data: (data ?? []).map((row) => row.track_id), error: null };
}
