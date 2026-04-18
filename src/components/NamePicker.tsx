"use client";

import { motion } from "framer-motion";
import { Users } from "lucide-react";

const avatarGradients = [
  "from-day1 to-orange-600",
  "from-day2 to-teal-600",
  "from-day3 to-purple-600",
  "from-emerald-400 to-green-600",
  "from-day4 to-yellow-600",
];

export default function NamePicker({
  travellers,
  onPick,
}: {
  travellers: string[];
  onPick: (name: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md px-4"
    >
      <motion.div
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="glass-strong rounded-3xl p-8 max-w-md w-full border border-white/10"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-day1 to-day3 flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold">Who's this?</h2>
            <p className="text-xs font-mono text-white/40">
              Pick your name to start
            </p>
          </div>
        </div>

        <p className="text-sm text-white/50 mb-6">
          So the squad knows who added what to the packing list, bookings, and wishlist.
        </p>

        <div className="space-y-2">
          {travellers.map((name, i) => (
            <motion.button
              key={name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              onClick={() => onPick(name)}
              className="w-full flex items-center gap-3 p-3 rounded-xl glass hover:bg-white/8 transition-all group border border-white/5 hover:border-white/20"
            >
              <div
                className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarGradients[i]} flex items-center justify-center text-white font-display font-bold text-base group-hover:scale-110 transition-transform`}
              >
                {name[0]}
              </div>
              <span className="font-display font-semibold text-white/80 group-hover:text-white">
                {name}
              </span>
            </motion.button>
          ))}
        </div>

        <p className="text-[10px] font-mono text-white/30 mt-6 text-center">
          You can switch later from the top-right chip
        </p>
      </motion.div>
    </motion.div>
  );
}
