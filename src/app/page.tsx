import itineraryMeta from "../../data/itinerary.json";
import { ItineraryMeta } from "@/lib/types";
import ClientApp from "@/components/ClientApp";

export default function Home() {
  const meta = itineraryMeta as ItineraryMeta;
  return <ClientApp meta={meta} />;
}
