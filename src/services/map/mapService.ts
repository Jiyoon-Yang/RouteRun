// 홈/코스 작성 등 지도 화면에서 사용하는 지도 관련 비즈니스 로직
import type { ReverseGeocodeRegionParams } from '@/repositories/map.repository';
import { reverseGeocodeRegion } from '@/repositories/map.repository';

// 가공할 게 없어 그대로 내보낸다. 컴포넌트는 Repository 대신 여기서 가져간다
export { getPedestrianRoute, reverseGeocodeRegion } from '@/repositories/map.repository';

export async function reverseGeocodeRegionForHome(
  params: ReverseGeocodeRegionParams,
): Promise<string | null> {
  return reverseGeocodeRegion(params);
}
