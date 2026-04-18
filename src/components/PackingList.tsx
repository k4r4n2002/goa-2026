"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase, PackingItem } from "@/lib/supabase";
import { Check, Plus, Trash2, Package, X } from "lucide-react";

const CATEGORIES = [
  { key: "clothes", label: "Clothes", emoji: "👕" },
  { key: "toiletries", label: "Toiletries", emoji: "🧴" },
  { key: "tech", label: "Tech", emoji: "🔌" },
  { key: "docs", label: "Docs & Money", emoji: "🪪" },
  { key: "meds", label: "Meds", emoji: "💊" },
  { key: "beach", label: "Beach", emoji: "🏖️" },
  { key: "other", label: "Other", emoji: "📦" },
];

export default function PackingList({
  currentUser,
  travellers,
}: {
  currentUser: string;
  travellers: string[];
}) {
  const [items, setItems] = useState<PackingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState("");
  const [newCategory, setNewCategory] = useState("clothes");
  const [newAssignee, setNewAssignee] = useState<string>("all");

  useEffect(() => {
    let active = true;

    const load = async () => {
      const { data } = await supabase
        .from("packing_items")
        .select("*")
        .order("created_at", { ascending: true });
      if (active && data) {
        setItems(data as PackingItem[]);
        setLoading(false);
      }
    };
    load();

    const channel = supabase
      .channel("packing_items_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "packing_items" },
        (payload) => {
          setItems((prev) => {
            if (payload.eventType === "INSERT") {
              const next = payload.new as PackingItem;
              if (prev.find((i) => i.id === next.id)) return prev;
              return [...prev, next];
            }
            if (payload.eventType === "UPDATE") {
              const next = payload.new as PackingItem;
              return prev.map((i) => (i.id === next.id ? next : i));
            }
            if (payload.eventType === "DELETE") {
              const old = payload.old as PackingItem;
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

  const addItem = async () => {
    const name = newItem.trim();
    if (!name) return;
    setNewItem("");
    const { data } = await supabase
      .from("packing_items")
      .insert({
        name,
        category: newCategory,
        assigned_to: newAssignee === "all" ? null : newAssignee,
        checked: false,
        created_by: currentUser,
      })
      .select()
      .single();
    if (data) {
      setItems((prev) =>
        prev.find((i) => i.id === data.id) ? prev : [...prev, data as PackingItem]
      );
    }
  };

  const toggleItem = async (item: PackingItem) => {
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, checked: !item.checked } : i))
    );
    await supabase
      .from("packing_items")
      .update({ checked: !item.checked })
      .eq("id", item.id);
  };

  const removeItem = async (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await supabase.from("packing_items").delete().eq("id", id);
  };

  const grouped = CATEGORIES.map((cat) => ({
    ...cat,
    items: items.filter((i) => i.category === cat.key),
  })).filter((g) => g.items.length > 0);

  const done = items.filter((i) => i.checked).length;
  const total = items.length;
  const pct = total === 0 ? 0 : (done / total) * 100;

  return (
    <section className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-day1 to-day3 flex items-center justify-center">
            <Package className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Packing List
          </h1>
        </div>
        <p className="text-sm text-white/50 font-mono">
          {done}/{total} packed · shared across the squad
        </p>
        <div className="mt-3 h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
          <motion.div
            animate={{ width: `${pct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-day1 via-day3 to-day2"
            style={{ boxShadow: "0 0 10px rgba(255,107,53,0.4)" }}
          />
        </div>
      </div>

      {/* Add form */}
      <div className="glass-strong rounded-2xl p-4 mb-8 border border-white/10">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addItem()}
            placeholder="Add something to pack..."
            className="flex-1 bg-white/5 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-day1/40 border border-white/5"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="bg-white/5 rounded-xl px-3 py-2.5 text-sm outline-none border border-white/5 cursor-pointer"
          >
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key} className="bg-[#0a0a1a]">
                {c.emoji} {c.label}
              </option>
            ))}
          </select>
          <select
            value={newAssignee}
            onChange={(e) => setNewAssignee(e.target.value)}
            className="bg-white/5 rounded-xl px-3 py-2.5 text-sm outline-none border border-white/5 cursor-pointer"
          >
            <option value="all" className="bg-[#0a0a1a]">Everyone</option>
            {travellers.map((t) => (
              <option key={t} value={t} className="bg-[#0a0a1a]">
                {t}
              </option>
            ))}
          </select>
          <button
            onClick={addItem}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-day1 to-day3 text-white font-semibold text-sm flex items-center justify-center gap-1.5 hover:opacity-90 transition"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="text-center text-white/30 text-sm font-mono py-12">
          Loading...
        </div>
      ) : items.length === 0 ? (
        <div className="text-center text-white/30 text-sm font-mono py-12 glass rounded-2xl border border-white/5">
          Nothing added yet. Start with sunscreen 🌞
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <div key={group.key}>
              <div className="flex items-center gap-2 mb-3 px-1">
                <span className="text-lg">{group.emoji}</span>
                <h3 className="font-display text-sm font-bold uppercase tracking-widest text-white/60">
                  {group.label}
                </h3>
                <span className="text-[10px] font-mono text-white/30">
                  {group.items.filter((i) => i.checked).length}/{group.items.length}
                </span>
              </div>
              <div className="space-y-1.5">
                <AnimatePresence initial={false}>
                  {group.items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={`group flex items-center gap-3 p-3 rounded-xl border transition-all ${
                        item.checked
                          ? "bg-white/[0.02] border-white/5"
                          : "glass border-white/10 hover:border-white/20"
                      }`}
                    >
                      <button
                        onClick={() => toggleItem(item)}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 border transition-all ${
                          item.checked
                            ? "bg-day2 border-day2"
                            : "border-white/20 hover:border-white/50"
                        }`}
                      >
                        {item.checked && <Check className="w-3.5 h-3.5 text-black" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div
                          className={`text-sm ${
                            item.checked ? "text-white/30 line-through" : "text-white/90"
                          }`}
                        >
                          {item.name}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          {item.assigned_to && (
                            <span className="text-[10px] font-mono text-day2/80 bg-day2/10 px-1.5 py-0.5 rounded">
                              {item.assigned_to}
                            </span>
                          )}
                          <span className="text-[10px] font-mono text-white/25">
                            by {item.created_by}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
