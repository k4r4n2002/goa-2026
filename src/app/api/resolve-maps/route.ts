import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const ALLOWED_HOSTS = new Set(["maps.app.goo.gl", "goo.gl"]);

const COORD_PATTERNS = [
  /@(-?\d{1,3}\.\d+),(-?\d{1,3}\.\d+)/,
  /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
];

function extractCoords(s: string) {
  for (const re of COORD_PATTERNS) {
    const m = s.match(re);
    if (m) return { lat: parseFloat(m[1]), lng: parseFloat(m[2]) };
  }
  return null;
}

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) return NextResponse.json({ error: "url required" }, { status: 400 });

  let target: URL;
  try { target = new URL(url); } catch {
    return NextResponse.json({ error: "invalid url" }, { status: 400 });
  }

  if (!ALLOWED_HOSTS.has(target.hostname))
    return NextResponse.json({ error: "host not allowed" }, { status: 400 });

  try {
    const res = await fetch(target.toString(), {
      redirect: "follow",
      headers: {
        "user-agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        accept: "text/html,application/xhtml+xml",
      },
    });

    // 1. Try the final redirected URL
    const fromUrl = extractCoords(res.url);
    if (fromUrl) return NextResponse.json({ url: res.url, coords: fromUrl });

    // 2. Scrape the HTML body for coordinates
    const html = await res.text();
    const fromHtml = extractCoords(html);
    if (fromHtml) return NextResponse.json({ url: res.url, coords: fromHtml });

    return NextResponse.json({ url: res.url });
  } catch {
    return NextResponse.json({ error: "resolve failed" }, { status: 502 });
  }
}
