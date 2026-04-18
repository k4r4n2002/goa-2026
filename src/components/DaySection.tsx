"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Day } from "@/lib/types";
import StopCard from "./StopCard";
import DayMap from "./DayMap";

export default function DaySection({
  day,
  activeStopId,
  onStopHover,
  onStopDelete,
  allDays,
}: {
  day: Day;
  activeStopId: string | null;
  onStopHover: (id: string | null) => void;
  onStopDelete: (id: string) => void;
  allDays: Day[];
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-100px" });

  return (
    <section
      ref={ref}
      className="relative min-h-screen py-16 sm:py-24 overflow-hidden"
    >
      {/* Background accent glow */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${day.color}, transparent 70%)`,
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Day header */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <div className="flex items-center gap-4 mb-3">
            <div
              className="px-3 py-1 rounded-full text-xs font-mono font-semibold tracking-wider"
              style={{
                background: `${day.color}20`,
                color: day.color,
                border: `1px solid ${day.color}40`,
              }}
            >
              DAY {day.day}
            </div>
            <span className="text-white/30 font-mono text-sm">{day.date}</span>
          </div>
          <h2
            className="font-display text-3xl sm:text-5xl font-bold mb-2"
            style={{ color: day.color }}
          >
            {day.theme}
          </h2>
          <div
            className="h-1 w-20 rounded-full"
            style={{ background: `linear-gradient(to right, ${day.color}, transparent)` }}
          />
        </motion.div>

        {/* Content grid: Timeline + Map */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Timeline */}
          <div className="relative">
            {/* Vertical line */}
            <div
              className="absolute left-6 top-0 bottom-0 w-px hidden sm:block"
              style={{
                background: `linear-gradient(to bottom, ${day.color}40, transparent)`,
              }}
            />

            <div className="space-y-6">
              {day.stops.map((stop, index) => (
                <StopCard
                  key={stop.id}
                  stop={stop}
                  dayColor={day.color}
                  dayNumber={day.day}
                  index={index}
                  isActive={activeStopId === stop.id}
                  onHover={onStopHover}
                  onDelete={onStopDelete}
                />
              ))}
            </div>
          </div>

          {/* Map */}
          <div className="lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
            <DayMap
              day={day}
              allDays={allDays}
              activeStopId={activeStopId}
              onStopClick={onStopHover}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
