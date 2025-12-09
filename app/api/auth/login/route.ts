import { NextResponse } from "next/server";
import { cookies } from "next/headers";

type LoginRequest = {
  email: string;
  password?: string;
  otp?: string; // keep for future but not used here
};

export async function POST(req: Request) {
  try {
    const { email, password } = (await req.json()) as Partial<LoginRequest>;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();

    // user store
    const rawUsers = cookieStore.get("users")?.value || "[]";
    const users = JSON.parse(rawUsers);
    const user = users.find((u: any) => u.email === email);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    
    if (user.password !== password) {
      return NextResponse.json(
        { success: false, message: "Invalid password." },
        { status: 401 }
      );
    }

    const token = `mock-token-${user.id}-${Date.now()}`;

    // store token + user in cookies
    cookieStore.set("authToken", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
    });

    cookieStore.set(
      "authUser",
      JSON.stringify({ id: user.id, name: user.name, email: user.email }),
      {
        httpOnly: false,
        path: "/",
      }
    );

    return NextResponse.json(
      {
        success: true,
        message: "Login successful.",
        user: { id: user.id, name: user.name, email: user.email },
        token,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("LOGIN_API_ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong while logging in." },
      { status: 500 }
    );
  }
}
