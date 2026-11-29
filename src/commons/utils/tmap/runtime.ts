import type { TmapV3API } from '@/commons/utils/tmap/types';

export function getTmapv3Runtime(): TmapV3API | undefined {
  return window.Tmapv3;
}
