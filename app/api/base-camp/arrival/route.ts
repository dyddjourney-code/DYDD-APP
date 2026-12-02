import { NextResponse } from "next/server";
import { getArrivalStatus } from "@/lib/basecamp/arrival-status";

export const dynamic = "force-dynamic";
export async function GET() {
  const headers = { "Cache-Control": "private, no-store", "Vary": "Cookie" };
  try {
    return NextResponse.json({status:await getArrivalStatus()}, {headers});
  } catch {
    return NextResponse.json({status:"unavailable"}, {status:503,headers});
  }
}
