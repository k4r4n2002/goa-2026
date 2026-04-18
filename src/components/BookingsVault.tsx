"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase, Booking } from "@/lib/supabase";
import { Plus, Trash2, Ticket, ExternalLink, Copy, Check } from "lucide-react";

const TYPES = [
  { key: "transport", label: "Transport", emoji: "🚌" },
  { key: "stay", label: "Stay", emoji: "🏠" },
  { key: "activity", label: "Activity", emoji: "🎯" },
  { key: "food", label: "Food", emoji: "🍽️" },
  { key: "other", label: "Other", emoji: "📎" },
];

export default function BookingsVault({ currentUser }: { currentUser: string }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    type: "stay",
    confirmation: "",
    url: "",
    notes: "",
    date: "",
  });

  useEffect(() => {
    let active = true;

    const load = async () => {
      const { data } = await supabase
        .from("bookings")
        .select("*")
        .order("date", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: true });
      if (active && data) {
        setBookings(data as Booking[]);
        setLoading(false);
      }
    };
    load();

    const channel = supabase
      .channel("bookings_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        (payload) => {
          setBookings((prev) => {
            if (payload.eventType === "INSERT") {
              const next = payload.new as Booking;
              if (prev.find((i) => i.id === next.id)) return prev;
              return [...prev, next];
            }
            if (payload.eventType === "UPDATE") {
              const next = payload.new as Booking;
              return prev.map((i) => (i.id === next.id ? next : i));
            }
            if (payload.eventType === "DELETE") {
              const old = payload.old as Booking;
              return prev.filter((i) => i.id !== old.id);
            }
            return prev;
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const addBooking = async () => {
    if (!form.title.trim()) return;
    const payload = {
      title: form.title.trim(),
      type: form.type,
      confirmation: form.confirmation.trim() || null,
      url: form.url.trim() || null,
      notes: form.notes.trim() || null,
      date: form.date || null,
      created_by: currentUser,
    };
    setForm({ title: "", type: "stay", confirmation: "", url: "", notes: "", date: "" });
    setShowForm(false);
    const { data } = await supabase
      .from("bookings")
      .insert(payload)
      .select()
      .single();
    if (data) {
      setBookings((prev) =>
        prev.find((b) => b.id === data.id) ? prev : [...prev, data as Booking]
      );
    }
  };

  const remove = async (id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
    await supabase.from("bookings").delete().eq("id", id);
  };

  const copy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const typeMeta = (k: string) => TYPES.find((t) => t.key === k) || TYPES[TYPES.length - 1];

  return (
    <section className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-start justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-day2 to-day3 flex items-center justify-center">
              <Ticket className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">
              Bookings
            </h1>
          </div>
          <p className="text-sm text-white/50 font-mono">
            Tickets, stays, confirmations — one place for everyone
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-day2 to-day3 text-white font-semibold text-sm flex items-center gap-1.5 hover:opacity-90 transition flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          {showForm ? "Close" : "Add"}
        </button>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-6"
          >
            <div className="glass-strong rounded-2xl p-4 border border-white/10 space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Title (e.g. Airbnb – Candolim)"
                  className="bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-day2/40 border border-white/5"
                />
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="bg-white/5 rounded-xl px-3 py-2.5 text-sm outline-none border border-white/5 cursor-pointer"
                >
                  {TYPES.map((t) => (
                    <option key={t.key} value={t.key} className="bg-[#0a0a1a]">
                      {t.emoji} {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  value={form.confirmation}
                  onChange={(e) => setForm({ ...form, confirmation: e.target.value })}
                  placeholder="Confirmation / PNR (optional)"
                  className="bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none border border-white/5"
                />
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white outline-none border border-white/5"
                />
              </div>
              <input
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="Link (optional)"
                className="w-full bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none border border-white/5"
              />
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Notes (optional)"
                rows={2}
                className="w-full bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none border border-white/5 resize-none"
              />
              <button
                onClick={addBooking}
                className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-day2 to-day3 text-white font-semibold text-sm hover:opacity-90 transition"
              >
                Save booking
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="text-center text-white/30 text-sm font-mono py-12">Loading...</div>
      ) : bookings.length === 0 ? (
        <div className="text-center text-white/30 text-sm font-mono py-12 glass rounded-2xl border border-white/5">
          No bookings yet. Add the Airbnb confirmation first?
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {bookings.map((b) => {
              const meta = typeMeta(b.type);
              return (
                <motion.div
                  key={b.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="group glass rounded-2xl p-4 border border-white/10 hover:border-white/20 transition-all"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xl">{meta.emoji}</span>
                      <h3 className="font-display font-semibold text-white truncate">
                        {b.title}
                      </h3>
                    </div>
                    <button
                      onClick={() => remove(b.id)}
                      className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {b.date && (
                    <div className="text-[11px] font-mono text-day2/80 mb-1">
                      {new Date(b.date).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                    </div>
                  )}

                  {b.confirmation && (
                    <button
                      onClick={() => copy(b.id, b.confirmation!)}
                      className="flex items-center gap-1.5 text-xs font-mono text-white/60 hover:text-white mt-2 bg-white/5 px-2 py-1 rounded-lg"
                    >
                      {copiedId === b.id ? (
                        <Check className="w-3 h-3 text-green-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span className="truncate max-w-[200px]">{b.confirmation}</span>
                    </button>
                  )}

                  {b.notes && (
                    <p className="text-xs text-white/60 mt-2 leading-relaxed">{b.notes}</p>
                  )}

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                    <span className="text-[10px] font-mono text-white/25">
                      by {b.created_by}
                    </span>
                    {b.url && (
                      <a
                        href={b.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[11px] font-mono text-day3 hover:text-day3/70"
                      >
                        Open <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
