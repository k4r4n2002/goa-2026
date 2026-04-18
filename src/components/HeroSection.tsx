"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Trip } from "@/lib/types";

function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const target = new Date("2026-04-30T00:00:00+05:30").getTime();
    const interval = setInterval(() => {
      const now = Date.now();
      const diff = Math.max(0, target - now);
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const units = [
    { label: "DAYS", value: timeLeft.days },
    { label: "HRS", value: timeLeft.hours },
    { label: "MIN", value: timeLeft.minutes },
    { label: "SEC", value: timeLeft.seconds },
  ];

  return (
    <div className="flex justify-center gap-3 sm:gap-4">
      {units.map((unit, i) => (
        <motion.div
          key={unit.label}
          initial={{ scale: 0, rotateY: 90 }}
          animate={{ scale: 1, rotateY: 0 }}
          transition={{ delay: 1 + i * 0.1, type: "spring", stiffness: 200 }}
          className="flex flex-col items-center"
        >
          <div className="glass-strong rounded-xl px-3 py-2 sm:px-5 sm:py-3 min-w-[60px] sm:min-w-[80px] text-center relative overflow-hidden">
            <div className="shimmer absolute inset-0" />
            <span className="font-display text-2xl sm:text-4xl font-bold bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent relative z-10">
              {String(unit.value).padStart(2, "0")}
            </span>
          </div>
          <span className="text-[10px] sm:text-xs text-white/40 mt-1.5 font-mono tracking-[0.2em]">
            {unit.label}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

const avatarColors = [
  "from-day1 to-orange-600",
  "from-day2 to-teal-600",
  "from-day3 to-purple-600",
  "from-emerald-400 to-green-600",
  "from-day4 to-yellow-600",
];

export default function HeroSection({ trip }: { trip: Trip }) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden ocean-bg">
      {/* Animated stars */}
      <div className="stars" />

      {/* Animated wave layers */}
      <div className="wave-layer" />
      <div className="wave-layer-2" />

      {/* Floating orbs */}
      {[
        { color: "bg-day1/20", size: "w-64 h-64", pos: "top-20 -left-20", delay: 0 },
        { color: "bg-day2/15", size: "w-96 h-96", pos: "bottom-20 -right-32", delay: 2 },
        { color: "bg-day3/10", size: "w-72 h-72", pos: "top-40 right-20", delay: 4 },
      ].map((orb, i) => (
        <motion.div
          key={i}
          className={`absolute ${orb.pos} ${orb.size} ${orb.color} rounded-full blur-3xl`}
          animate={{
            y: [0, -30, 0],
            x: [0, 15, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            delay: orb.delay,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        {/* Mission badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-day2 animate-pulse" />
          <span className="text-xs font-mono text-white/60 tracking-widest uppercase">
            Mission Briefing • Operation Goa
          </span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="font-display text-5xl sm:text-7xl md:text-8xl font-bold mb-4"
        >
          <span className="bg-gradient-to-r from-day1 via-day2 via-day3 to-day4 bg-clip-text text-transparent">
            {trip.title}
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-lg sm:text-xl text-white/50 mb-2 font-light"
        >
          {trip.dates}
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-sm text-white/30 mb-8 font-mono"
        >
          📍 {trip.base}
        </motion.p>

        {/* Traveller avatars */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex items-center justify-center gap-3 mb-10"
        >
          {trip.travellers.map((name, i) => (
            <motion.div
              key={name}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                delay: 0.9 + i * 0.1,
                type: "spring",
                stiffness: 300,
              }}
              className="group relative"
            >
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br ${avatarColors[i]} flex items-center justify-center text-white font-display font-bold text-lg sm:text-xl ring-2 ring-white/10 group-hover:ring-white/30 transition-all duration-300 group-hover:scale-110`}
              >
                {name[0]}
              </div>
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-white/50 font-mono whitespace-nowrap">
                {name}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Countdown */}
        <CountdownTimer />

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex flex-col items-center gap-2"
          >
            <span className="text-[10px] text-white/30 font-mono tracking-widest uppercase">
              Scroll to explore
            </span>
            <div className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center p-1">
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-white/40"
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
