import { NextResponse } from "next/server";
import { oauthProvidersAvailable } from "@/lib/auth-options";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(oauthProvidersAvailable);
}
