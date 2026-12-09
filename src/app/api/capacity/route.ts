import { getCapacity } from "@/lib/server/state";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const c = await getCapacity();
    return NextResponse.json(c, { headers: { "Cache-Control": "public, s-maxage=5, stale-while-revalidate=10" } });
  } catch {
    return NextResponse.json({ code: "SERVER_ERROR" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
