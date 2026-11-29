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
  const isClickListenerBoundRef = useRef(false);
  const lastClickSignatureRef = useRef<string | null>(null);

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

        const clickSignature = `${nextCoordinate.lat.toFixed(7)}:${nextCoordinate.lng.toFixed(7)}`;
        if (lastClickSignatureRef.current === clickSignature) return;
        lastClickSignatureRef.current = clickSignature;
        window.setTimeout(() => {
          if (lastClickSignatureRef.current === clickSignature) {
            lastClickSignatureRef.current = null;
          }
        }, 0);

        setErrorMessage(null);
        setPoints((prev) => {
          if (prev.length >= MAX_POINT_LENGTH) return prev;
          const nextPoints = [...prev, nextCoordinate];
          drawPointMarkers(nextPoints);
          return nextPoints;
        });
      };

      const bindClickListener = () => {
        if (isClickListenerBoundRef.current) return;

        if (typeof map.on === 'function' || typeof map.addListener === 'function') {
          bindMapEvents(map, ['click', 'Click'], clickListener);
          isClickListenerBoundRef.current = true;
          return;
        }

        if (Tmapv3.Event?.addListener) {
          Tmapv3.Event.addListener(map, 'click', clickListener);
          Tmapv3.Event.addListener(map, 'Click', clickListener);
          isClickListenerBoundRef.current = true;
        }
      };

      if (typeof map.on === 'function' || typeof map.addListener === 'function') {
        bindMapEvents(map, ['load'], bindClickListener);
      }

      bindClickListener();
    },
    [drawPointMarkers, setErrorMessage, setMapInstance, setPoints],
  );

  return {
    initializeMap,
  };
}
