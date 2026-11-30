import { useCallback, useRef } from 'react';

import type { TmapCoordinate } from '@/commons/types/tmap';
import { bindMapEvents } from '@/commons/utils/tmap/events';
import { getTmapv3Runtime } from '@/commons/utils/tmap/runtime';
import type { TmapLatLng, TmapMap } from '@/commons/utils/tmap/types';

import { extractLatLngFromVectorEvent, MAX_POINT_LENGTH, toCoordinate } from '../utils/courseMap';

import type { Dispatch, SetStateAction } from 'react';

type UseTmapMapInitializationParams = {
  drawPointMarkers: (nextPoints: TmapCoordinate[]) => void;
  setErrorMessage: Dispatch<SetStateAction<string | null>>;
  setMapInstance: (map: TmapMap) => void;
  setPoints: Dispatch<SetStateAction<TmapCoordinate[]>>;
};

export function useTmapMapInitialization({
  drawPointMarkers,
  setErrorMessage,
  setMapInstance,
  setPoints,
}: UseTmapMapInitializationParams) {
  const isMapInitializedRef = useRef(false);

  const initializeMap = useCallback(
    (mapElementId: string, center: TmapCoordinate) => {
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
      isMapInitializedRef.current = true;

      const clickListener = (event?: {
        lngLat?: TmapLatLng;
        latLng?: TmapLatLng;
        _latLng?: TmapLatLng;
      }) => {
        const rawLatLng = extractLatLngFromVectorEvent(event);
        const nextCoordinate = rawLatLng ? toCoordinate(rawLatLng) : null;
        if (!nextCoordinate) return;

        setErrorMessage(null);
        setPoints((prev) => {
          if (prev.length >= MAX_POINT_LENGTH) return prev;
          const nextPoints = [...prev, nextCoordinate];
          drawPointMarkers(nextPoints);
          return nextPoints;
        });
      };

      // TMap v3는 지도 클릭을 'Click'으로 한 번만 보낸다(2026-11-30 계측. 'click'·'load'는 오지 않는다)
      bindMapEvents(map, ['Click'], clickListener);
    },
    [drawPointMarkers, setErrorMessage, setMapInstance, setPoints],
  );

  return {
    initializeMap,
  };
}
