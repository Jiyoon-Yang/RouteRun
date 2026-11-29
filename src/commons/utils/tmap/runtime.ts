import type { TmapV3API } from '@/commons/utils/tmap/types';

export function getTmapv3Runtime(): TmapV3API | undefined {
  return window.Tmapv3;
}

const TMAP_READY_POLL_MS = 120;

/**
 * SDK 전역과 지도 컨테이너가 모두 생기면 onReady를 한 번 부른다. 반환값은 대기 취소 함수(effect cleanup에서 부른다).
 * shortcut: (with-map)/layout.tsx 로더가 준비 신호를 보내지 않아 고정 간격으로 확인한다. 로더가 이벤트를 보내게 되면 이벤트 대기로 바꾼다
 */
export function waitForTmap(containerId: string, onReady: (Tmapv3: TmapV3API) => void): () => void {
  let timer: number | undefined;
  const check = () => {
    const Tmapv3 = getTmapv3Runtime();
    if (Tmapv3 && document.getElementById(containerId)) onReady(Tmapv3);
    else timer = window.setTimeout(check, TMAP_READY_POLL_MS);
  };
  check();
  return () => window.clearTimeout(timer);
}
