"use client";

import { motion } from "framer-motion";
import { Day, Stop } from "@/lib/types";
import { Navigation, ChevronRight } from "lucide-react";

export default function BottomBar({
  activeDay,
  currentDayData,
  stopsReached,
  totalStops,
  currentStop,
}: {
  activeDay: number;
  currentDayData?: Day;
  stopsReached: number;
  totalStops: number;
  currentStop?: Stop;
}) {
  if (!currentDayData) return null;

  const progress = (stopsReached / totalStops) * 100;

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 z-50 glass-strong border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center gap-4">
          {/* Day indicator */}
          <div
            className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-xl"
            style={{
              background: `${currentDayData.color}15`,
              border: `1px solid ${currentDayData.color}30`,
            }}
          >
            <Navigation
              className="w-3.5 h-3.5"
              style={{ color: currentDayData.color }}
            />
            <span
              className="font-display font-semibold text-sm"
              style={{ color: currentDayData.color }}
            >
              Day {activeDay}
            </span>
          </div>

          {/* Current stop */}
          <div className="flex-1 min-w-0 hidden sm:flex items-center gap-2">
            <ChevronRight className="w-3 h-3 text-white/30 flex-shrink-0" />
            <span className="text-xs text-white/40 font-mono truncate">
              {currentStop?.name || currentDayData.stops[0]?.name || "Complete!"}
            </span>
            <span className="text-[10px] text-white/20 font-mono">
              {currentStop?.time || currentDayData.stops[0]?.time}
            </span>
          </div>

          {/* Progress bar */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-white/30">
              {stopsReached}/{totalStops}
            </span>
            <div className="w-24 sm:w-40 h-1.5 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                animate={{ width: `${progress}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
                className="h-full rounded-full"
                style={{
                  background: `linear-gradient(to right, ${currentDayData.color}, ${currentDayData.color}80)`,
                  boxShadow: `0 0 10px ${currentDayData.color}40`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
