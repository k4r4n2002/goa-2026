"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase, WishlistItem } from "@/lib/supabase";
import { DayMeta, Stop } from "@/lib/types";
import { Plus, Trash2, Heart, ExternalLink, ThumbsUp, Calendar } from "lucide-react";
import ScheduleModal from "./ScheduleModal";

const CATEGORIES = [
  { key: "food", label: "Food & Drink", emoji: "🍽️" },
  { key: "beach", label: "Beach", emoji: "🏖️" },
  { key: "activity", label: "Activity", emoji: "🎯" },
  { key: "nightlife", label: "Nightlife", emoji: "🌙" },
  { key: "shopping", label: "Shopping", emoji: "🛍️" },
  { key: "other", label: "Other", emoji: "✨" },
];

export default function Wishlist({
  currentUser,
  days,
  onStopAdded,
}: {
  currentUser: string;
  days: DayMeta[];
  onStopAdded: (stop: Stop) => void;
}) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [scheduling, setScheduling] = useState<WishlistItem | null>(null);
  const [form, setForm] = useState({
    title: "",
    category: "food",
    url: "",
    notes: "",
  });

  useEffect(() => {
    let active = true;

    const load = async () => {
      const { data } = await supabase
        .from("wishlist_items")
        .select("*")
        .order("created_at", { ascending: true });
      if (active && data) {
        setItems(data as WishlistItem[]);
        setLoading(false);
      }
    };
    load();

    const channel = supabase
      .channel("wishlist_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "wishlist_items" },
        (payload) => {
          setItems((prev) => {
            if (payload.eventType === "INSERT") {
              const next = payload.new as WishlistItem;
              if (prev.find((i) => i.id === next.id)) return prev;
              return [...prev, next];
            }
            if (payload.eventType === "UPDATE") {
              const next = payload.new as WishlistItem;
              return prev.map((i) => (i.id === next.id ? next : i));
            }
            if (payload.eventType === "DELETE") {
              const old = payload.old as WishlistItem;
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

  const add = async () => {
    if (!form.title.trim()) return;
    const payload = {
      title: form.title.trim(),
      category: form.category,
      url: form.url.trim() || null,
      notes: form.notes.trim() || null,
      votes: [currentUser],
      created_by: currentUser,
    };
    setForm({ title: "", category: "food", url: "", notes: "" });
    setShowForm(false);
    const { data } = await supabase
      .from("wishlist_items")
      .insert(payload)
      .select()
      .single();
    if (data) {
      setItems((prev) =>
        prev.find((i) => i.id === data.id) ? prev : [...prev, data as WishlistItem]
      );
    }
  };

  const remove = async (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await supabase.from("wishlist_items").delete().eq("id", id);
  };

  const toggleVote = async (item: WishlistItem) => {
    const has = item.votes.includes(currentUser);
    const next = has
      ? item.votes.filter((v) => v !== currentUser)
      : [...item.votes, currentUser];
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, votes: next } : i))
    );
    await supabase
      .from("wishlist_items")
      .update({ votes: next })
      .eq("id", item.id);
  };

  const grouped = CATEGORIES.map((cat) => ({
    ...cat,
    items: items
      .filter((i) => i.category === cat.key)
      .sort((a, b) => b.votes.length - a.votes.length),
  })).filter((g) => g.items.length > 0);

  return (
    <section className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-start justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-day4 to-day1 flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">
              Wishlist
            </h1>
          </div>
          <p className="text-sm text-white/50 font-mono">
            Places to try · most-voted bubble to the top
          </p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-day4 to-day1 text-white font-semibold text-sm flex items-center gap-1.5 hover:opacity-90 transition flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          {showForm ? "Close" : "Add"}
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-6"
          >
            <div className="glass-strong rounded-2xl p-4 border border-white/10 space-y-3">
              <div className="grid sm:grid-cols-[1fr_auto] gap-3">
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="What do you wanna try?"
                  className="bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-day4/40 border border-white/5"
                />
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="bg-white/5 rounded-xl px-3 py-2.5 text-sm outline-none border border-white/5 cursor-pointer"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key} className="bg-[#0a0a1a]">
                      {c.emoji} {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <input
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="Link (Insta, Google Maps, article...)"
                className="w-full bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none border border-white/5"
              />
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Why? (optional)"
                rows={2}
                className="w-full bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none border border-white/5 resize-none"
              />
              <button
                onClick={add}
                className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-day4 to-day1 text-white font-semibold text-sm hover:opacity-90 transition"
              >
                Add to wishlist
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="text-center text-white/30 text-sm font-mono py-12">Loading...</div>
      ) : items.length === 0 ? (
        <div className="text-center text-white/30 text-sm font-mono py-12 glass rounded-2xl border border-white/5">
          Add the first thing you wanna try 🌴
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map((group) => (
            <div key={group.key}>
              <div className="flex items-center gap-2 mb-3 px-1">
                <span className="text-lg">{group.emoji}</span>
                <h3 className="font-display text-sm font-bold uppercase tracking-widest text-white/60">
                  {group.label}
                </h3>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <AnimatePresence initial={false}>
                  {group.items.map((item) => {
                    const hasVoted = item.votes.includes(currentUser);
                    return (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="group glass rounded-2xl p-4 border border-white/10 hover:border-white/20 transition-all"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-display font-semibold text-white">
                            {item.title}
                          </h3>
                          <button
                            onClick={() => remove(item.id)}
                            className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all flex-shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {item.notes && (
                          <p className="text-xs text-white/60 mb-3 leading-relaxed">
                            {item.notes}
                          </p>
                        )}

                        <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-white/5">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleVote(item)}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-all ${
                                hasVoted
                                  ? "bg-day4/20 text-day4 border border-day4/40"
                                  : "bg-white/5 text-white/50 border border-white/10 hover:text-white"
                              }`}
                            >
                              <ThumbsUp
                                className={`w-3 h-3 ${hasVoted ? "fill-day4" : ""}`}
                              />
                              {item.votes.length}
                            </button>
                            <button
                              onClick={() => setScheduling(item)}
                              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-day2/10 text-day2 border border-day2/30 hover:bg-day2/20 transition-all"
                              title="Add to itinerary"
                            >
                              <Calendar className="w-3 h-3" />
                              Schedule
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            {item.url && (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-[11px] font-mono text-day3 hover:text-day3/70"
                              >
                                Open <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            <span className="text-[10px] font-mono text-white/25">
                              by {item.created_by}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {scheduling && (
          <ScheduleModal
            key={scheduling.id}
            initialTitle={scheduling.title}
            initialType={scheduling.category}
            initialUrl={scheduling.url ?? ""}
            initialNotes={scheduling.notes ?? ""}
            days={days}
            currentUser={currentUser}
            onClose={() => setScheduling(null)}
            onScheduled={async (stop) => {
              const id = scheduling.id;
              onStopAdded(stop);
              setItems((prev) => prev.filter((i) => i.id !== id));
              setScheduling(null);
              await supabase.from("wishlist_items").delete().eq("id", id);
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
