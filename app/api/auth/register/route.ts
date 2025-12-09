import { NextResponse } from "next/server";
import { cookies } from "next/headers";

type RegisterRequestBody = {
  name: string;
  email: string;
  password: string;
  otp: string;
};

type MockUser = {
  id: number;
  name: string;
  email: string;
  password: string;
};

export async function POST(req: Request) {
  try {
    const { name, email, password, otp } =
      (await req.json()) as Partial<RegisterRequestBody>;

    // Validate required fields
    if (!name || !email || !password || !otp) {
      return NextResponse.json(
        {
          success: false,
          message: "Name, email, password, and OTP are required.",
        },
        { status: 400 }
      );
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Invalid email address." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();

    // users
    const rawUsers = cookieStore.get("users")?.value || "[]";
    const users: MockUser[] = JSON.parse(rawUsers);

    // Check if already registered
    const existingUser = users.find((u) => u.email === email);
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "User with this email already exists." },
        { status: 409 }
      );
    }

    // Otp validation
    const rawOtpStore = cookieStore.get("otpStore")?.value || "{}";
    const otpStore = JSON.parse(rawOtpStore);

    const storedOtp = otpStore[email];

    if (!storedOtp) {
      return NextResponse.json(
        { success: false, message: "OTP expired or not found." },
        { status: 404 }
      );
    }

    if (storedOtp !== otp) {
      return NextResponse.json(
        { success: false, message: "Invalid OTP." },
        { status: 401 }
      );
    }

    // OTP is valid → remove OTP
    delete otpStore[email];
    cookieStore.set("otpStore", JSON.stringify(otpStore), {
      httpOnly: false,
      path: "/",
    });

    //create user
    const newUser: MockUser = {
      id: Date.now(),
      name,
      email,
      password,
    };

    users.push(newUser);

    cookieStore.set("users", JSON.stringify(users), {
      httpOnly: false,
      path: "/",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful.",
        user: { id: newUser.id, name, email },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("REGISTER_API_ERROR", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong while registering." },
      { status: 500 }
    );
  }
}
