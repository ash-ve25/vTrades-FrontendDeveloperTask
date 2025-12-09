import { NextResponse } from "next/server";
import { cookies } from "next/headers";

type ResetPasswordBody = {
  email: string;
  newPassword: string;
};

type MockUser = {
  id: number;
  name: string;
  email: string;
  password: string;
};

export async function POST(req: Request) {
  try {
    const { email, newPassword } =
      (await req.json()) as Partial<ResetPasswordBody>;

    if (!email || !newPassword) {
      return NextResponse.json(
        { success: false, message: "Email and new password are required." },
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

    // user cookie
    const rawUsers = cookieStore.get("users")?.value || "[]";
    const users: MockUser[] = JSON.parse(rawUsers);

    const userIndex = users.findIndex((u) => u.email === email);
    if (userIndex === -1) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    //update password
    users[userIndex].password = newPassword;

    cookieStore.set("users", JSON.stringify(users), {
      httpOnly: false,
      path: "/",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Password updated successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("RESET_PASSWORD_ERROR:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while updating password.",
      },
      { status: 500 }
    );
  }
}
