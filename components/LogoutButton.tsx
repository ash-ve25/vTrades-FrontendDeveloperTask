"use client";

import { signOut } from "next-auth/react";
import { useLogoutMutation } from "@/lib/apis/authApi";

export default function LogoutButton() {
    const [logout, { isLoading }] = useLogoutMutation();

    const handleLogout = async () => {
        if (!window.confirm("Are you sure you want to logout?")) return;

        try {
            //Call backend logout mutation
            const res = await logout({}).unwrap();

            if (res.success) {
                //   NextAuth logout on client
                await signOut({
                    callbackUrl: "/auth/sign-in",
                    redirect: true,
                });
            }
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    return (
        <button
            onClick={handleLogout}
            disabled={isLoading}
            className="w-full px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors duration-200 disabled:bg-red-400 disabled:cursor-not-allowed whitespace-nowrap"
        >
            {isLoading ? "Logging out..." : "Logout"}
        </button>
    );
}
