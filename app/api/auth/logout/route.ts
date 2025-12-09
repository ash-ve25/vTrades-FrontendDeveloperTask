import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();

  // Custom session cookies
  cookieStore.delete("authToken");
  cookieStore.delete("authUser");

  // NextAuth cookies
  cookieStore.delete("next-auth.session-token");
  cookieStore.delete("__Secure-next-auth.session-token");
  cookieStore.delete("__Host-next-auth.session-token");
  cookieStore.delete("next-auth.csrf-token");

  return NextResponse.json({
    success: true,
    message: "Logged out successfully.",
  });
}
