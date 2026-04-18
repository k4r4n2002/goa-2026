import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const ALLOWED_HOSTS = new Set([
  "maps.app.goo.gl",
  "goo.gl",
]);

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) {
    return NextResponse.json({ error: "url required" }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(url);
  } catch {
    return NextResponse.json({ error: "invalid url" }, { status: 400 });
  }

  if (!ALLOWED_HOSTS.has(target.hostname)) {
    return NextResponse.json(
      { error: "host not allowed" },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(target.toString(), {
      redirect: "follow",
      headers: {
        "user-agent":
          "Mozilla/5.0 (compatible; GoaItinerary/1.0; +https://example.com)",
      },
    });
    return NextResponse.json({ url: res.url });
  } catch (err) {
    return NextResponse.json({ error: "resolve failed" }, { status: 502 });
  }
}
