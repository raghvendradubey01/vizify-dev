import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/safe-next-path";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      const signIn = new URL("/sign-in", origin);
      signIn.searchParams.set("error", "We could not complete sign-in. Please try again.");
      signIn.searchParams.set("next", safeNextPath(searchParams.get("next")));
      return NextResponse.redirect(signIn);
    }
  }
  const destination = new URL(safeNextPath(searchParams.get("next")), origin);
  destination.searchParams.set("guestDraft", "migrate");
  const response = NextResponse.redirect(destination);
  response.cookies.set("vizify_guest_draft_migration", "1", {
    path: "/",
    sameSite: "lax",
    maxAge: 300,
  });
  return response;
}
