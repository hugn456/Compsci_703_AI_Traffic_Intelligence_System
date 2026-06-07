import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_PREFIXES = ["https://binhdinh.ttgt.vn/api/cameras/"];

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");

  if (!url || !ALLOWED_PREFIXES.some((prefix) => url.startsWith(prefix))) {
    return NextResponse.json(
      { error: "Only whitelisted Bình Định traffic camera snapshot URLs are allowed." },
      { status: 400 },
    );
  }

  try {
    const upstream = await fetch(url, {
      cache: "no-store",
      headers: {
        "User-Agent": "Traffic-AI-Prototype/1.0",
        Accept: "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
      },
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `Camera snapshot could not be fetched. Upstream status: ${upstream.status}` },
        { status: 502 },
      );
    }

    const image = await upstream.arrayBuffer();
    const contentType = upstream.headers.get("content-type") ?? "image/jpeg";

    return new NextResponse(image, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store, max-age=0",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown camera snapshot error" },
      { status: 500 },
    );
  }
}
