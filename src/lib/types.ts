export interface Stop {
  id: string;
  day: number;
  name: string;
  type: string;
  lat: number;
  lng: number;
  time: string;
  note: string;
  who: string;
  order_index: number;
}

export interface DayMeta {
  day: number;
  date: string;
  theme: string;
  color: string;
}

export interface Day extends DayMeta {
  stops: Stop[];
}

export interface Trip {
  title: string;
  travellers: string[];
  dates: string;
  base: string;
}

export interface ItineraryMeta {
  trip: Trip;
  days: DayMeta[];
}

// Legacy alias used by some components — same shape at runtime.
export type ItineraryData = ItineraryMeta;
