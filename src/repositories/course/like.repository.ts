// 브라우저에서 좋아요 여부를 읽는 쿼리(home.repository처럼 브라우저 클라이언트를 쓴다). 좋아요 변경은 course.repository(서버)
import { createClient } from '@/lib/supabase/client';

export async function getLikedRouteIds(
  userId: string,
  routeIds: string[],
): Promise<{ data: string[]; error: Error | null }> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('route_likes')
    .select('route_id')
    .eq('user_id', userId)
    .in('route_id', routeIds)
    .returns<{ route_id: string }[]>();

  if (error) return { data: [], error: new Error(error.message) };
  return { data: (data ?? []).map((row) => row.route_id), error: null };
}
