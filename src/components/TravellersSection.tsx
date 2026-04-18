"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const travelerData = [
  { name: "Karan", emoji: "🧑‍🍳", role: "Trip Planner & Chef", color: "#FF6B35" },
  { name: "Rajesh", emoji: "🎒", role: "Navigator", color: "#4ECDC4" },
  { name: "Dhruv", emoji: "📸", role: "Photographer", color: "#A855F7" },
  { name: "Chirag", emoji: "🎵", role: "DJ & Vibes", color: "#10B981" },
  { name: "Atharva", emoji: "🏄", role: "Adventure Lead", color: "#F59E0B" },
];

export default function TravellersSection({
  travellers,
}: {
  travellers: string[];
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="py-24 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-radial from-day3 to-transparent" />
      </div>

      <div className="max-w-4xl mx-auto px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <span className="text-xs font-mono text-white/30 tracking-widest uppercase">
            The Squad
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold mt-2 mb-12 bg-gradient-to-r from-day1 via-day2 to-day3 bg-clip-text text-transparent">
            Who&apos;s Coming?
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {travelerData.map((traveler, i) => (
            <motion.div
              key={traveler.name}
              initial={{ opacity: 0, y: 40, scale: 0.8 }}
              animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{
                delay: i * 0.1,
                type: "spring",
                stiffness: 200,
              }}
              whileHover={{ y: -8, scale: 1.05 }}
              className="glass rounded-2xl p-5 text-center group cursor-pointer relative overflow-hidden"
            >
              {/* Hover glow */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: `radial-gradient(circle, ${traveler.color}10, transparent 70%)`,
                }}
              />

              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.5,
                }}
                className="text-4xl sm:text-5xl mb-3"
              >
                {traveler.emoji}
              </motion.div>

              <div
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-display font-bold text-white"
                style={{
                  background: `linear-gradient(135deg, ${traveler.color}, ${traveler.color}80)`,
                  boxShadow: `0 0 20px ${traveler.color}30`,
                }}
              >
                {traveler.name[0]}
              </div>

              <h3 className="font-display font-semibold text-white text-sm sm:text-base">
                {traveler.name}
              </h3>
              <p
                className="text-[10px] font-mono mt-1"
                style={{ color: `${traveler.color}aa` }}
              >
                {traveler.role}
              </p>

              {/* Status indicator */}
              <div className="flex items-center justify-center gap-1.5 mt-3">
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{ background: traveler.color }}
                />
                <span className="text-[9px] font-mono text-white/30">
                  CONFIRMED
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
