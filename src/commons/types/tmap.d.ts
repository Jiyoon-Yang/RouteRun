import type { TmapV3API } from '@/commons/utils/tmap/types';

export type TmapCoordinate = {
  lat: number;
  lng: number;
};

export type TmapPedestrianRouteFeature = {
  type: 'Feature';
  geometry: {
    type: string;
    coordinates: number[][] | number[][][];
  };
  properties: {
    totalDistance?: number;
    [key: string]: unknown;
  };
};

export type TmapPedestrianRouteResponse = {
  type: 'FeatureCollection';
  features: TmapPedestrianRouteFeature[];
};

declare global {
  interface Window {
    Tmapv3?: TmapV3API;
  }
}

export {};
