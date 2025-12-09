import { NextResponse } from "next/server";
import { cookies } from "next/headers";

type SendOtpRequest = {
  email: string;
  type: "login" | "signup";
};

export async function POST(req: Request) {
  try {
    const { email, type } = (await req.json()) as Partial<SendOtpRequest>;

    if (!email || !type) {
      return NextResponse.json(
        { success: false, message: "Email and type are required." },
        { status: 400 }
      );
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();

    // Get users list
    const rawUsers = cookieStore.get("users")?.value || "[]";
    const users = JSON.parse(rawUsers);

    const user = users.find((u: any) => u.email === email);

    if (type === "signup" && user) {
      return NextResponse.json(
        {
          success: false,
          message: "User already exists. Please login instead.",
        },
        { status: 409 }
      );
    }

    if (type === "login" && !user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found. Please register first.",
        },
        { status: 404 }
      );
    }

    //generate otp
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Read existing otpStore cookie
    const existingOtpStore = cookieStore.get("otpStore")?.value || "{}";
    const otpStore = JSON.parse(existingOtpStore);

    otpStore[email] = otp; // save OTP per email

    // Set otpStore back in cookies
    cookieStore.set("otpStore", JSON.stringify(otpStore), {
      httpOnly: false,
      path: "/",
    });

    console.log("OTP GENERATED:", otp); // mock only

    return NextResponse.json(
      {
        success: true,
        message:
          type === "login"
            ? "OTP sent for login."
            : "OTP sent for registration.",
        otp, // return for mock/demo
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("SEND_OTP_ERROR", error);
    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while sending OTP.",
      },
      { status: 500 }
    );
  }
}
