"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Clock, Check, X, Loader2 } from "lucide-react";
import { DayMeta, Stop } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { resolveAndExtract, LatLng } from "@/lib/maps-url";

const TYPES = [
  { key: "food", label: "Food" },
  { key: "beach", label: "Beach" },
  { key: "activity", label: "Activity" },
  { key: "nightlife", label: "Nightlife" },
  { key: "stay", label: "Stay" },
  { key: "transport", label: "Transport" },
  { key: "shopping", label: "Shopping" },
  { key: "other", label: "Other" },
];

export default function ScheduleModal({
  initialTitle,
  initialType = "food",
  initialUrl = "",
  initialNotes = "",
  days,
  currentUser,
  onClose,
  onScheduled,
}: {
  initialTitle: string;
  initialType?: string;
  initialUrl?: string;
  initialNotes?: string;
  days: DayMeta[];
  currentUser: string;
  onClose: () => void;
  onScheduled: (stop: Stop) => void;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [type, setType] = useState(initialType);
  const [day, setDay] = useState<number>(days[0]?.day ?? 1);
  const [time, setTime] = useState("12:00");
  const [url, setUrl] = useState(initialUrl);
  const [coords, setCoords] = useState<LatLng | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [notes, setNotes] = useState(initialNotes);
  const [saving, setSaving] = useState(false);

  // Parse URL on change (debounced)
  useEffect(() => {
    if (!url.trim()) {
      setCoords(null);
      setParseError(null);
      return;
    }
    setParsing(true);
    setParseError(null);
    const timer = setTimeout(async () => {
      const result = await resolveAndExtract(url);
      setParsing(false);
      if (result) {
        setCoords(result);
        setParseError(null);
      } else {
        setCoords(null);
        setParseError(
          "Couldn't find coordinates. Paste a Google Maps link with @lat,lng or raw 15.5560, 73.7514."
        );
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [url]);

  const formatTime = (t: string): string => {
    const [h, m] = t.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const hour = h % 12 === 0 ? 12 : h % 12;
    return `${hour}:${String(m).padStart(2, "0")} ${period}`;
  };

  const canSave = !!title.trim() && !!coords && !!time && !saving;

  const save = async () => {
    if (!canSave || !coords) return;
    setSaving(true);

    const { data: existing } = await supabase
      .from("stops")
      .select("order_index")
      .eq("day", day)
      .order("order_index", { ascending: false })
      .limit(1);

    const nextOrder = existing && existing.length > 0 ? existing[0].order_index + 1 : 0;

    const { data, error } = await supabase
      .from("stops")
      .insert({
        day,
        name: title.trim(),
        type,
        lat: coords.lat,
        lng: coords.lng,
        time: formatTime(time),
        note: notes.trim() || null,
        who: "all",
        order_index: nextOrder,
        created_by: currentUser,
      })
      .select()
      .single();

    setSaving(false);
    if (!error && data) {
      onScheduled({
        id: data.id,
        day: data.day,
        name: data.name,
        type: data.type,
        lat: data.lat,
        lng: data.lng,
        time: data.time,
        note: data.note ?? "",
        who: data.who,
        order_index: data.order_index,
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md px-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-strong rounded-3xl p-6 max-w-lg w-full border border-white/10 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-day2 to-day3 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold">Add to itinerary</h2>
              <p className="text-[11px] font-mono text-white/40">
                Pick a day, time, and drop a Google Maps link
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/40 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1">
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-day2/40 border border-white/5"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1">
                Day
              </label>
              <select
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
                className="w-full bg-white/5 rounded-xl px-3 py-2.5 text-sm outline-none border border-white/5 cursor-pointer"
                style={{
                  color: days.find((d) => d.day === day)?.color || "#fff",
                }}
              >
                {days.map((d) => (
                  <option key={d.day} value={d.day} className="bg-[#0a0a1a] text-white">
                    Day {d.day}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1">
                Time
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-white/5 rounded-xl px-3 py-2.5 text-sm text-white outline-none border border-white/5"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-white/5 rounded-xl px-3 py-2.5 text-sm outline-none border border-white/5 cursor-pointer"
              >
                {TYPES.map((t) => (
                  <option key={t.key} value={t.key} className="bg-[#0a0a1a]">
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1 flex items-center gap-1.5">
              <MapPin className="w-3 h-3" />
              Google Maps link or "lat, lng"
            </label>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://maps.app.goo.gl/... or 15.5560, 73.7514"
              className="w-full bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/25 outline-none focus:ring-2 focus:ring-day2/40 border border-white/5"
            />
            <div className="mt-1.5 min-h-[18px]">
              {parsing && (
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-white/40">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Resolving...
                </div>
              )}
              {!parsing && coords && (
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-green-400">
                  <Check className="w-3 h-3" />
                  {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                </div>
              )}
              {!parsing && parseError && url.trim() && (
                <div className="text-[11px] font-mono text-red-400/90">
                  {parseError}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-mono text-white/40 uppercase tracking-widest block mb-1">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none border border-white/5 resize-none"
            />
          </div>

          <button
            onClick={save}
            disabled={!canSave}
            className="w-full mt-2 px-4 py-3 rounded-xl bg-gradient-to-r from-day2 to-day3 text-white font-semibold text-sm hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Scheduling...
              </>
            ) : (
              <>
                <Clock className="w-4 h-4" />
                Add to Day {day}
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
