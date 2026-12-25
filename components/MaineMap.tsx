"use client";

import dynamic from 'next/dynamic';

export type MapMarker = {
  id: string;
  lat: number;
  lng: number;
  name: string;
  address: string;
  href?: string;
  /** False when the building cannot be moved into (construction / renovation). */
  ready?: boolean;
  statusLabel?: string;
};

/** A town Atlas does NOT own property in, used as the anchor of a nearby page. */
export type MapOrigin = {
  lat: number;
  lng: number;
  label: string;
};

export type MapRouteLine = {
  /** Matches MapMarker.id */
  toId: string;
  miles: number;
  driveMinutes: number;
};

type Props = {
  markers: MapMarker[];
  center?: [number, number];
  zoom?: number;
  height?: number;
  origin?: MapOrigin;
  routes?: MapRouteLine[];
};

const MaineMapInner = dynamic(() => import('@/components/MaineMapInner'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] w-full items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-600">
      Loading map...
    </div>
  ),
});

export default function MaineMap({
  markers,
  center = [45.0, -69.0],
  zoom = 7,
  height = 420,
  origin,
  routes,
}: Props) {
  return (
    <MaineMapInner
      markers={markers}
      center={center}
      zoom={zoom}
      height={height}
      origin={origin}
      routes={routes}
    />
  );
}
