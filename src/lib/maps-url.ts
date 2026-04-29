export type LatLng = { lat: number; lng: number };

const LAT_RE = "(-?\\d{1,3}\\.\\d+)";
const LNG_RE = "(-?\\d{1,3}\\.\\d+)";

const PATTERNS: RegExp[] = [
  // @15.5560,73.7514,17z
  new RegExp(`@${LAT_RE},${LNG_RE}`),
  // !3d15.5560!4d73.7514
  new RegExp(`!3d${LAT_RE}!4d${LNG_RE}`),
  // ?q=15.5560,73.7514 / &query=15.5560,73.7514
  new RegExp(`[?&](?:q|query|ll|center|destination)=${LAT_RE},${LNG_RE}`),
  // Raw pasted: "15.5560, 73.7514"
  new RegExp(`^\\s*${LAT_RE},\\s*${LNG_RE}\\s*$`),
];

function validLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function extractLatLngFromString(input: string): LatLng | null {
  if (!input) return null;
  for (const re of PATTERNS) {
    const m = input.match(re);
    if (m) {
      const lat = parseFloat(m[1]);
      const lng = parseFloat(m[2]);
      if (validLatLng(lat, lng)) return { lat, lng };
    }
  }
  return null;
}

export function isShortGoogleMapsUrl(input: string): boolean {
  return /(?:maps\.app\.goo\.gl|goo\.gl\/maps)\//i.test(input);


  
export async function resolveAndExtract(input: string): Promise<LatLng | null> {
  const trimmed = input.trim();
  const direct = extractLatLngFromString(trimmed);
  if (direct) return direct;

  if (isShortGoogleMapsUrl(trimmed)) {
    try {
      const res = await fetch(`/api/resolve-maps?url=${encodeURIComponent(trimmed)}`);
      if (!res.ok) return null;
      const data = (await res.json()) as { url?: string; coords?: LatLng };
      if (data.coords) return data.coords;          // ← use pre-extracted coords
      if (data.url) return extractLatLngFromString(data.url);
    } catch {
      return null;
    }
  }
  return null;
}

}

