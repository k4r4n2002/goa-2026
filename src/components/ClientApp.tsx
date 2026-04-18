"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ItineraryMeta, Day, Stop } from "@/lib/types";
import { supabase, StopRow } from "@/lib/supabase";
import { parseTimeToMinutes } from "@/lib/utils";
import HeroSection from "./HeroSection";
import Navbar, { ViewKey } from "./Navbar";
import DaySection from "./DaySection";
import TravellersSection from "./TravellersSection";
import BottomBar from "./BottomBar";
import NamePicker from "./NamePicker";
import PackingList from "./PackingList";
import BookingsVault from "./BookingsVault";
import Wishlist from "./Wishlist";

const USER_STORAGE_KEY = "goa2026_traveller";

function rowToStop(row: StopRow): Stop {
  return {
    id: row.id,
    day: row.day,
    name: row.name,
    type: row.type,
    lat: row.lat,
    lng: row.lng,
    time: row.time,
    note: row.note ?? "",
    who: row.who,
    order_index: row.order_index,
  };
}

export default function ClientApp({ meta }: { meta: ItineraryMeta }) {
  const [activeDay, setActiveDay] = useState(1);
  const [activeStopId, setActiveStopId] = useState<string | null>(null);
  const [viewedStopId, setViewedStopId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<ViewKey>("itinerary");
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [stops, setStops] = useState<Stop[]>([]);
  const dayRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Merge day metadata with stops from Supabase, sorted by time
  const days: Day[] = useMemo(() => {
    return meta.days.map((d) => ({
      ...d,
      stops: stops
        .filter((s) => s.day === d.day)
        .sort((a, b) => {
          const diff = parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time);
          if (diff !== 0) return diff;
          return a.order_index - b.order_index;
        }),
    }));
  }, [meta.days, stops]);

  const addStopLocal = useCallback((stop: Stop) => {
    setStops((prev) => {
      if (prev.find((s) => s.id === stop.id)) return prev;
      return [...prev, stop];
    });
  }, []);

  const deleteStop = useCallback(async (id: string) => {
    setStops((prev) => prev.filter((s) => s.id !== id));
    await supabase.from("stops").delete().eq("id", id);
  }, []);

  const allStops = useMemo(() => days.flatMap((d) => d.stops), [days]);
  const totalStops = allStops.length;

  // Restore selected user
  useEffect(() => {
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    if (saved && meta.trip.travellers.includes(saved)) {
      setCurrentUser(saved);
    }
    setHydrated(true);
  }, [meta.trip.travellers]);

  // Load stops + subscribe to realtime
  useEffect(() => {
    let active = true;

    const load = async () => {
      const { data } = await supabase
        .from("stops")
        .select("*")
        .order("day", { ascending: true })
        .order("order_index", { ascending: true });
      if (active && data) {
        setStops((data as StopRow[]).map(rowToStop));
      }
    };
    load();

    const channel = supabase
      .channel("stops_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "stops" },
        (payload) => {
          setStops((prev) => {
            if (payload.eventType === "INSERT") {
              const next = rowToStop(payload.new as StopRow);
              if (prev.find((s) => s.id === next.id)) return prev;
              return [...prev, next];
            }
            if (payload.eventType === "UPDATE") {
              const next = rowToStop(payload.new as StopRow);
              return prev.map((s) => (s.id === next.id ? next : s));
            }
            if (payload.eventType === "DELETE") {
              const old = payload.old as StopRow;
              return prev.filter((s) => s.id !== old.id);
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

  const pickUser = (name: string) => {
    localStorage.setItem(USER_STORAGE_KEY, name);
    setCurrentUser(name);
  };

  const clearUser = () => {
    localStorage.removeItem(USER_STORAGE_KEY);
    setCurrentUser(null);
  };

  // Track scroll to update active day (itinerary only)
  useEffect(() => {
    if (activeView !== "itinerary") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const day = Number(entry.target.getAttribute("data-day"));
            if (day) setActiveDay(day);
          }
        });
      },
      { threshold: 0.3 }
    );

    Object.values(dayRefs.current).forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [activeView, stops.length]);

  // Track which individual stop is centered in the viewport
  useEffect(() => {
    if (activeView !== "itinerary") return;

    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = (entry.target as HTMLElement).dataset.stopId;
          if (!id) return;
          if (entry.isIntersecting) {
            visibleRatios.set(id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(id);
          }
        });
        if (visibleRatios.size === 0) return;
        let bestId: string | null = null;
        let bestRatio = -1;
        visibleRatios.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });
        if (bestId !== null) setViewedStopId(bestId);
      },
      { threshold: [0.25, 0.5, 0.75, 1] }
    );

    const els = document.querySelectorAll<HTMLElement>("[data-stop-id]");
    els.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [activeView, stops.length]);

  const scrollToDay = (day: number) => {
    setActiveDay(day);
    dayRefs.current[day]?.scrollIntoView({ behavior: "smooth" });
  };

  const handleViewChange = (view: ViewKey) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentDayData = days.find((d) => d.day === activeDay);
  const viewedStopIndex = viewedStopId
    ? allStops.findIndex((s) => s.id === viewedStopId)
    : -1;
  const stopsReached = viewedStopIndex >= 0 ? viewedStopIndex + 1 : 0;
  const viewedStop =
    viewedStopIndex >= 0 ? allStops[viewedStopIndex] : undefined;

  return (
    <div className="relative">
      <AnimatePresence>
        {hydrated && !currentUser && (
          <NamePicker travellers={meta.trip.travellers} onPick={pickUser} />
        )}
      </AnimatePresence>

      {activeView === "itinerary" && <HeroSection trip={meta.trip} />}

      <Navbar
        days={days}
        activeDay={activeDay}
        onDayClick={scrollToDay}
        activeView={activeView}
        onViewChange={handleViewChange}
        currentUser={currentUser}
        onUserClear={clearUser}
      />

      <AnimatePresence mode="wait">
        {activeView === "itinerary" && (
          <motion.div
            key="itinerary"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="relative">
              {days.map((day) => (
                <div
                  key={day.day}
                  ref={(el) => {
                    dayRefs.current[day.day] = el;
                  }}
                  data-day={day.day}
                  id={`day-${day.day}`}
                >
                  <DaySection
                    day={day}
                    activeStopId={activeStopId}
                    onStopHover={setActiveStopId}
                    onStopDelete={deleteStop}
                    allDays={days}
                  />
                </div>
              ))}
            </div>
            <TravellersSection travellers={meta.trip.travellers} />
          </motion.div>
        )}

        {activeView === "packing" && currentUser && (
          <motion.div
            key="packing"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <PackingList
              currentUser={currentUser}
              travellers={meta.trip.travellers}
            />
          </motion.div>
        )}

        {activeView === "bookings" && currentUser && (
          <motion.div
            key="bookings"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <BookingsVault currentUser={currentUser} />
          </motion.div>
        )}

        {activeView === "wishlist" && currentUser && (
          <motion.div
            key="wishlist"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Wishlist
              currentUser={currentUser}
              days={meta.days}
              onStopAdded={addStopLocal}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {activeView === "itinerary" && (
        <AnimatePresence>
          <BottomBar
            activeDay={activeDay}
            currentDayData={currentDayData}
            stopsReached={stopsReached}
            totalStops={totalStops}
            currentStop={viewedStop}
          />
        </AnimatePresence>
      )}
    </div>
  );
}
