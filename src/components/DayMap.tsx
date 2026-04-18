"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Day, Stop } from "@/lib/types";
import { getTypeIcon } from "@/lib/utils";

// Dynamic import for Leaflet (client only)
let L: typeof import("leaflet") | null = null;

export default function DayMap({
  day,
  allDays,
  activeStopId,
  onStopClick,
}: {
  day: Day;
  allDays: Day[];
  activeStopId: string | null;
  onStopClick: (id: string | null) => void;
}) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const initMap = async () => {
      L = (await import("leaflet")).default;

      // Fix default marker icon issue
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (mapRef.current) {
        mapRef.current.remove();
      }

      const map = L.map(mapContainerRef.current!, {
        center: [15.55, 73.76],
        zoom: 12,
        zoomControl: true,
        attributionControl: false,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(map);

      mapRef.current = map;
      setLoaded(true);
    };

    initMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update markers and routes when day changes
  useEffect(() => {
    if (!mapRef.current || !L || !loaded) return;

    const map = mapRef.current;

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Remove existing layers (polylines)
    map.eachLayer((layer: any) => {
      if (layer instanceof L!.Polyline) {
        map.removeLayer(layer);
      }
    });

    // Add route lines for all days (dimmed)
    allDays.forEach((d) => {
      const coords = d.stops.map((s: Stop) => [s.lat, s.lng] as [number, number]);
      if (coords.length > 1) {
        L!.polyline(coords, {
          color: d.color,
          weight: d.day === day.day ? 3 : 1,
          opacity: d.day === day.day ? 0.6 : 0.15,
          dashArray: d.day === day.day ? undefined : "5 10",
          smoothFactor: 1.5,
        }).addTo(map);
      }
    });

    // Add markers for current day
    day.stops.forEach((stop) => {
      const icon = L!.divIcon({
        className: "custom-marker",
        html: `
          <div style="
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: ${day.color};
            border: 3px solid ${day.color}80;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            box-shadow: 0 0 20px ${day.color}40, 0 0 40px ${day.color}20;
            cursor: pointer;
            position: relative;
          ">
            <span style="filter: grayscale(0); line-height: 1;">${getTypeIcon(stop.type)}</span>
            <div style="
              position: absolute;
              inset: -4px;
              border-radius: 50%;
              border: 2px solid ${day.color}60;
              animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
            "></div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const marker = L!.marker([stop.lat, stop.lng], { icon }).addTo(map);

      marker.bindPopup(
        `<div style="min-width: 200px; padding: 8px;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <span style="font-size: 20px;">${getTypeIcon(stop.type)}</span>
            <strong style="font-family: 'Space Grotesk', sans-serif; font-size: 14px;">${stop.name}</strong>
          </div>
          <div style="font-family: 'JetBrains Mono', monospace; font-size: 11px; color: ${day.color}; margin-bottom: 6px;">
            ${stop.time}
          </div>
          <div style="font-size: 12px; color: rgba(255,255,255,0.6); line-height: 1.5;">
            ${stop.note}
          </div>
          ${stop.who === "karan" ? '<div style="margin-top: 8px; padding: 2px 8px; background: rgba(234,179,8,0.15); border: 1px solid rgba(234,179,8,0.3); border-radius: 99px; font-size: 10px; color: #facc15; display: inline-block;">🧑‍🍳 Karan only</div>' : ""}
        </div>`,
        {
          className: "custom-popup",
          closeButton: true,
        }
      );

      marker.on("click", () => onStopClick(stop.id));
      markersRef.current.push(marker);
    });

    // Fit bounds to current day's stops (skip if none loaded yet)
    if (day.stops.length > 0) {
      const bounds = L!.latLngBounds(
        day.stops.map((s) => [s.lat, s.lng] as [number, number])
      );
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
    }
  }, [day, allDays, loaded, onStopClick]);

  // Fly to active stop
  useEffect(() => {
    if (!mapRef.current || !activeStopId || !loaded) return;
    const stop = day.stops.find((s) => s.id === activeStopId);
    if (stop) {
      mapRef.current.flyTo([stop.lat, stop.lng], 14, {
        duration: 1.2,
      });
      // Open popup for the active marker
      const markerIndex = day.stops.findIndex((s) => s.id === activeStopId);
      if (markersRef.current[markerIndex]) {
        markersRef.current[markerIndex].openPopup();
      }
    }
  }, [activeStopId, day.stops, loaded]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="relative h-[400px] lg:h-full min-h-[400px] rounded-2xl overflow-hidden"
      style={{
        border: `1px solid ${day.color}20`,
        boxShadow: `0 0 40px ${day.color}10`,
      }}
    >
      {/* Map container */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Map overlay gradient at top */}
      <div
        className="absolute top-0 left-0 right-0 h-16 pointer-events-none z-[1000]"
        style={{
          background: "linear-gradient(to bottom, rgba(5,5,16,0.6), transparent)",
        }}
      />

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-[1000] glass rounded-xl px-3 py-2">
        <div className="text-[9px] font-mono text-white/40 mb-1.5 uppercase tracking-widest">
          Day {day.day} Route
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ background: day.color }}
          />
          <span className="text-xs text-white/60">
            {day.stops.length} stops
          </span>
        </div>
      </div>
    </motion.div>
  );
}
