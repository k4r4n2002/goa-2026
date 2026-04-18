"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Stop } from "@/lib/types";
import { getTypeIcon, getTypeLabel } from "@/lib/utils";
import { Clock, ChefHat, Trash2 } from "lucide-react";

export default function StopCard({
  stop,
  dayColor,
  dayNumber,
  index,
  isActive,
  onHover,
  onDelete,
}: {
  stop: Stop;
  dayColor: string;
  dayNumber: number;
  index: number;
  isActive: boolean;
  onHover: (id: string | null) => void;
  onDelete: (id: string) => void;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const isKaranOnly = stop.who === "karan";

  return (
    <motion.div
      ref={ref}
      data-stop-id={stop.id}
      initial={{ opacity: 0, x: -60 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onMouseEnter={() => onHover(stop.id)}
      onMouseLeave={() => onHover(null)}
      className="relative pl-0 sm:pl-14"
    >
      {/* Timeline dot */}
      <div className="absolute left-3.5 top-6 hidden sm:flex items-center justify-center">
        <div
          className="w-5 h-5 rounded-full border-2 z-10"
          style={{
            borderColor: dayColor,
            backgroundColor: isActive ? dayColor : "#050510",
          }}
        />
        {isActive && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute w-8 h-8 rounded-full"
            style={{
              background: `${dayColor}30`,
              animation: "ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite",
            }}
          />
        )}
      </div>

      {/* Card */}
      <motion.div
        whileHover={{ scale: 1.02, y: -2 }}
        className="glass rounded-2xl p-5 relative overflow-hidden group cursor-pointer transition-all duration-300"
        style={{
          boxShadow: isActive
            ? `0 0 30px ${dayColor}25, 0 0 60px ${dayColor}10`
            : "none",
          borderColor: isActive
            ? `${dayColor}40`
            : "rgba(255,255,255,0.05)",
          borderWidth: "1px",
        }}
      >
        {/* Hover glow overlay */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${dayColor}08, transparent 70%)`,
          }}
        />

        {/* Delete button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (confirm(`Remove "${stop.name}" from the itinerary?`)) {
              onDelete(stop.id);
            }
          }}
          className="absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity text-white/30 hover:text-red-400 p-1.5 rounded-lg hover:bg-white/5"
          aria-label="Delete stop"
        >
          <Trash2 className="w-4 h-4" />
        </button>

        {/* Top row: icon + name + badges */}
        <div className="relative z-10 flex items-start gap-3">
          {/* Type icon */}
          <div
            className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center text-xl"
            style={{
              background: `${dayColor}15`,
              border: `1px solid ${dayColor}25`,
            }}
          >
            {getTypeIcon(stop.type)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display font-semibold text-white text-base sm:text-lg">
                {stop.name}
              </h3>
              {isKaranOnly && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-500/15 border border-yellow-500/30 text-yellow-400 text-[10px] font-mono">
                  <ChefHat className="w-3 h-3" />
                  Karan only
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 mt-1">
              <span
                className="text-xs font-mono px-2 py-0.5 rounded-md"
                style={{
                  background: `${dayColor}10`,
                  color: `${dayColor}cc`,
                }}
              >
                {getTypeLabel(stop.type)}
              </span>
              <span className="flex items-center gap-1 text-xs text-white/40 font-mono">
                <Clock className="w-3 h-3" />
                {stop.time}
              </span>
            </div>

            <p className="text-sm text-white/50 mt-3 leading-relaxed">
              {stop.note}
            </p>
          </div>
        </div>

        {/* Bottom shimmer line */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity"
          style={{
            background: `linear-gradient(to right, transparent, ${dayColor}60, transparent)`,
          }}
        />
      </motion.div>
    </motion.div>
  );
}
