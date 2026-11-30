import { useCallback, useRef } from 'react';

import { bindMapEvents } from '@/commons/utils/tmap/events';
import { getTmapv3Runtime } from '@/commons/utils/tmap/runtime';
import type { TmapMap, TmapMarker } from '@/commons/utils/tmap/types';
import {
  extractLatLngFromVectorEvent,
  toCoordinate,
} from '@/components/tmap/courses-submit/utils/courseMap';

import type { Dispatch, MutableRefObject, SetStateAction } from 'react';

const TRACK_MARKER_ICON = '/assets/icons/courses-marker/marker_gray.png';

type UseTrackMapInitializationParams = {
  setMapInstance: (map: TmapMap) => void;
  setTrackPoint: Dispatch<SetStateAction<{ lat: number; lng: number } | null>>;
  markerRef: MutableRefObject<TmapMarker | null>;
};

export function useTrackMapInitialization({
  setMapInstance,
  setTrackPoint,
  markerRef,
}: UseTrackMapInitializationParams) {
  const isMapInitializedRef = useRef(false);
  const mapInstanceRef = useRef<TmapMap | null>(null);

  const initializeMap = useCallback(
    (mapElementId: string, center: { lat: number; lng: number }) => {
      if (isMapInitializedRef.current) return;
      const Tmapv3 = getTmapv3Runtime();
      const mapElement = document.getElementById(mapElementId);
      if (!Tmapv3 || !mapElement) return;

      const map = new Tmapv3.Map(mapElementId, {
        center: new Tmapv3.LatLng(center.lat, center.lng),
        width: '100%',
        height: '100%',
        zoom: 15,
        scrollwheel: true,
        zoomControl: false,
        minZoom: 8,
      });
      setMapInstance(map);
      mapInstanceRef.current = map;
      isMapInitializedRef.current = true;

      const clickListener = (event?: unknown) => {
        const rawLatLng = extractLatLngFromVectorEvent(event);
        const coord = rawLatLng ? toCoordinate(rawLatLng) : null;
        if (!coord) return;

        // 기존 마커 제거 후 새 위치에 gray 마커 생성
        if (markerRef.current) {
          markerRef.current.setMap(null);
          markerRef.current = null;
        }

        const marker = new Tmapv3.Marker({
          position: new Tmapv3.LatLng(coord.lat, coord.lng),
          icon: TRACK_MARKER_ICON,
          map,
        });
        markerRef.current = marker;
        setTrackPoint({ lat: coord.lat, lng: coord.lng });
      };

      // TMap v3는 지도 클릭을 'Click'으로 한 번만 보낸다(2026-11-30 계측. 'click'·'load'는 오지 않는다)
      bindMapEvents(map, ['Click'], clickListener);
    },
    [markerRef, setMapInstance, setTrackPoint],
  );

  return { initializeMap };
}
