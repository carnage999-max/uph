"use client";

import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Tooltip, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { MapMarker, MapOrigin, MapRouteLine } from '@/components/MaineMap';

// Configure default icon using CDN-hosted marker images so asset paths don't break
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Red icon for properties that are not ready to move into
const NotReadyIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

type Props = {
  markers: MapMarker[];
  center: [number, number];
  zoom: number;
  height: number;
  origin?: MapOrigin;
  routes?: MapRouteLine[];
};

export default function MaineMapInner({ markers, center, zoom, height, origin, routes = [] }: Props) {
  const markerById = new Map(markers.map((marker) => [marker.id, marker]));

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200">
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height, width: '100%' }}
        scrollWheelZoom={false}
        zoomControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png"
        />

        {/* Straight lines are a visual aid only; the mileage and drive time in
            the label come from a real road route, not from this line. */}
        {origin
          ? routes.map((route) => {
              const target = markerById.get(route.toId);
              if (!target) return null;
              return (
                <Polyline
                  key={`route-${route.toId}`}
                  positions={[
                    [origin.lat, origin.lng],
                    [target.lat, target.lng],
                  ]}
                  pathOptions={{ color: '#a57c00', weight: 3, opacity: 0.75, dashArray: '6 6' }}
                >
                  <Tooltip permanent direction="center" className="atlas-route-tooltip">
                    {`${route.miles} mi · ${route.driveMinutes} min drive`}
                  </Tooltip>
                </Polyline>
              );
            })
          : null}

        {origin ? (
          <CircleMarker
            center={[origin.lat, origin.lng]}
            radius={9}
            pathOptions={{ color: '#0a0a0a', fillColor: '#c9a227', fillOpacity: 1, weight: 2 }}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-semibold">{origin.label}</div>
                <div className="text-xs text-gray-600">
                  Atlas Properties does not own apartments here.
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ) : null}

        {markers.map((marker) => (
          <Marker
            key={marker.id}
            position={[marker.lat, marker.lng]}
            icon={marker.ready === false ? NotReadyIcon : DefaultIcon}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-semibold">{marker.name}</div>
                <div className="text-xs text-gray-600">{marker.address}</div>
                {marker.statusLabel ? (
                  <div
                    className={`mt-1 text-xs font-semibold ${
                      marker.ready === false ? 'text-orange-600' : 'text-green-700'
                    }`}
                  >
                    {marker.statusLabel}
                  </div>
                ) : null}
                {marker.href ? (
                  <div className="mt-2">
                    <a href={marker.href} className="text-xs font-medium text-blue-600 underline">
                      View listing
                    </a>
                  </div>
                ) : null}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="border-t border-gray-200 bg-white px-4 py-3 text-sm">
        <div className="mb-2 font-semibold text-gray-700">Legend</div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-full border border-gray-300 bg-blue-500" />
            <span className="text-gray-600">Atlas building</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-full border border-gray-300 bg-red-500" />
            <span className="text-gray-600">Not ready to move into</span>
          </div>
          {origin ? (
            <div className="flex items-center gap-2">
              <span className="h-4 w-4 rounded-full border-2 border-black bg-[#c9a227]" />
              <span className="text-gray-600">{origin.label} — no Atlas apartments here</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
