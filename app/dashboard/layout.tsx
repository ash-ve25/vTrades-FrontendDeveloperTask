import { getServerSession } from "next-auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Server-side cookies
    const cookieStore = await cookies();
    const userCookie = cookieStore.get("authUser")?.value;
    const session = await getServerSession();

    /**
     * Redirect only if NO NextAuth session AND NO custom cookie auth
     */
    if (!session && !userCookie) {
        redirect("/auth/sign-in");
    }

    return <>{children}</>;
}
