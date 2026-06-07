import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type NominatimResult = {
  display_name: string;
  lat: string;
  lon: string;
};

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();

  if (!query) {
    return NextResponse.json({ error: "Missing location query." }, { status: 400 });
  }

  if (query.length > 180) {
    return NextResponse.json({ error: "Location query is too long." }, { status: 400 });
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");
    url.searchParams.set("q", query);

    const upstream = await fetch(url.toString(), {
      cache: "no-store",
      headers: {
        "User-Agent": "Traffic-AI-Prototype/1.0",
        Accept: "application/json",
      },
    });

    if (!upstream.ok) {
      return NextResponse.json({ error: `Geocoding failed with status ${upstream.status}.` }, { status: 502 });
    }

    const results = (await upstream.json()) as NominatimResult[];
    const result = results[0];

    if (!result) {
      return NextResponse.json({ error: "No location found." }, { status: 404 });
    }

    return NextResponse.json({
      displayName: result.display_name,
      lat: Number(result.lat),
      lng: Number(result.lon),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown geocoding error." },
      { status: 500 },
    );
  }
}
