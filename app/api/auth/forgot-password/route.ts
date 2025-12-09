import { NextResponse } from "next/server";
import { cookies } from "next/headers";

type ForgotReq = { email: string };

export async function POST(req: Request) {
  try {
    const { email } = (await req.json()) as Partial<ForgotReq>;

    if (!email) {
      return NextResponse.json(
        { success: false, message: "Email is required." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const rawUsers = cookieStore.get("users")?.value || "[]";
    const users = JSON.parse(rawUsers);

    const user = users.find((u: any) => u.email === email);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Email not registered." },
        { status: 404 }
      );
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const rawOtpStore = cookieStore.get("otpStore")?.value || "{}";
    const otpStore = JSON.parse(rawOtpStore);
    otpStore[email] = otp;

    cookieStore.set("otpStore", JSON.stringify(otpStore), {
      httpOnly: false,
      path: "/",
    });

    console.log("FORGOT PASSWORD OTP:", otp);

    return NextResponse.json(
      {
        success: true,
        message: "OTP sent to your email.",
        email,
        otp, // remove in production
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("FORGOT_PASSWORD_API_ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 }
    );
  }
}
