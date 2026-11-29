'use client';

import { useEffect, useMemo, useRef } from 'react';

import type { Track } from '@/commons/types/routerun';
import { sanitizeDomIdSegment } from '@/commons/utils/route/path-parser';
import { waitForTmap } from '@/commons/utils/tmap/runtime';
import type { TmapMap, TmapMarker } from '@/commons/utils/tmap/types';

import styles from './styles.module.css';

const TRACK_MARKER_ICON = '/assets/icons/courses-marker/marker_gray.png';

type TmapTrackDetailProps = {
  track: Track;
  mapLabel?: string;
};

export function TmapTrackDetail({ track, mapLabel }: TmapTrackDetailProps) {
  const mapContainerId = useMemo(
    () => `track-detail-map-${sanitizeDomIdSegment(track.id)}`,
    [track.id],
  );

  const mapRef = useRef<TmapMap | null>(null);
  const markerRef = useRef<TmapMarker | null>(null);

  useEffect(() => {
    const cancelWait = waitForTmap(mapContainerId, (Tmapv3) => {
      const mapInstance = new Tmapv3.Map(mapContainerId, {
        center: new Tmapv3.LatLng(track.start_lat, track.start_lng),
        width: '100%',
        height: '100%',
        zoom: 15,
        zoomControl: false,
        scrollwheel: false,
      });

      mapRef.current = mapInstance;

      const marker = new Tmapv3.Marker({
        position: new Tmapv3.LatLng(track.start_lat, track.start_lng),
        icon: TRACK_MARKER_ICON,
        map: mapInstance,
      });

      markerRef.current = marker;
    });

    return () => {
      cancelWait();

      if (markerRef.current) {
        try {
          markerRef.current.setMap(null);
        } catch {
          /* no-op */
        }
        markerRef.current = null;
      }

      const mapInstance = mapRef.current;
      if (mapInstance) {
        try {
          mapInstance.destroy?.();
        } catch {
          /* no-op */
        }
        mapRef.current = null;
      }
    };
  }, [mapContainerId, track.start_lat, track.start_lng]);

  return (
    <div className={styles.root}>
      <div id={mapContainerId} className={styles.map} aria-label={mapLabel} />
    </div>
  );
}

export default TmapTrackDetail;
