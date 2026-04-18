"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Day } from "@/lib/types";
import { MapPin, Package, Ticket, Heart, Map } from "lucide-react";

export type ViewKey = "itinerary" | "packing" | "bookings" | "wishlist";

const topTabs: { key: ViewKey; label: string; icon: typeof Map }[] = [
  { key: "itinerary", label: "Itinerary", icon: Map },
  { key: "packing", label: "Packing", icon: Package },
  { key: "bookings", label: "Bookings", icon: Ticket },
  { key: "wishlist", label: "Wishlist", icon: Heart },
];

export default function Navbar({
  days,
  activeDay,
  onDayClick,
  activeView,
  onViewChange,
  currentUser,
  onUserClear,
}: {
  days: Day[];
  activeDay: number;
  onDayClick: (day: number) => void;
  activeView: ViewKey;
  onViewChange: (view: ViewKey) => void;
  currentUser: string | null;
  onUserClear: () => void;
}) {
  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 1.5, duration: 0.6 }}
      className="sticky top-0 z-50 glass-strong border-b border-white/5"
    >
      {/* Top row — primary feature tabs */}
      <div className="max-w-7xl mx-auto px-4 pt-3 pb-2 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-day1 to-day3 flex items-center justify-center">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-sm sm:text-base hidden sm:block">
            GOA 2026
          </span>
        </div>

        {/* Primary tabs */}
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto">
          {topTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeView === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => onViewChange(tab.key)}
                className="relative px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-1.5 flex-shrink-0"
                style={{
                  color: active ? "#fff" : "rgba(255,255,255,0.5)",
                }}
              >
                {active && (
                  <motion.div
                    layoutId="activeTopTab"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-day1/25 via-day3/25 to-day2/25 border border-white/15"
                    style={{
                      boxShadow:
                        "0 0 24px rgba(255,107,53,0.25), inset 0 1px 0 rgba(255,255,255,0.1)",
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10 font-display">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* User chip */}
        <div className="hidden md:flex items-center gap-2 flex-shrink-0">
          {currentUser ? (
            <button
              onClick={onUserClear}
              className="group flex items-center gap-2 glass rounded-full pl-1 pr-3 py-1 hover:bg-white/5 transition-colors"
              title="Switch traveller"
            >
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-day1 to-day3 flex items-center justify-center text-[10px] font-bold text-white">
                {currentUser[0]}
              </span>
              <span className="text-[11px] font-mono text-white/60 group-hover:text-white/90">
                {currentUser}
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-2 glass rounded-full px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[10px] font-mono text-white/40">
                4 Days • 14 Stops
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Sub row — day tabs (only when itinerary is active) */}
      <AnimatePresence initial={false}>
        {activeView === "itinerary" && (
          <motion.div
            key="day-subnav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-white/5 bg-black/20"
          >
            <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-center gap-1 sm:gap-2">
              {days.map((day) => (
                <button
                  key={day.day}
                  onClick={() => onDayClick(day.day)}
                  className="relative px-3 py-1.5 sm:px-4 rounded-lg text-[11px] sm:text-xs font-medium transition-all duration-300"
                  style={{
                    color:
                      activeDay === day.day
                        ? day.color
                        : "rgba(255,255,255,0.35)",
                  }}
                >
                  {activeDay === day.day && (
                    <motion.div
                      layoutId="activeDay"
                      className="absolute inset-0 rounded-lg"
                      style={{
                        background: `${day.color}12`,
                        border: `1px solid ${day.color}25`,
                      }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span className="font-mono font-semibold">
                      Day {day.day}
                    </span>
                    <span className="text-[9px] font-mono opacity-50 hidden sm:inline">
                      · {day.theme}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
