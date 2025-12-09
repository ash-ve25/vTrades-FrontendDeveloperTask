"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";

import EmailInput from "@/components/EmailInput";
import PasswordInput from "@/components/PasswordInput";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import MicrosoftSignInButton from "@/components/MicrosoftSignInButton";
import { Button } from "@/components/ui/button";


import {
    useSendOtpMutation,
    useRegisterMutation,
} from "@/lib/apis/authApi";
import VerifyOtp from "@/components/VerifyOtp";
import { errorAlert, successAlert } from "@/components/Toasts";

export default function SignUpPage() {
    const router = useRouter();
    // mutations
    const [sendOtp, { isLoading: otpLoading }] = useSendOtpMutation();
    const [register, { isLoading: regLoading, error: regError }] =
        useRegisterMutation();

    //states
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showOtpScreen, setShowOtpScreen] = useState(false);

    const passwordsMatch = password === confirmPassword;

    const allFieldsFilled = useMemo(
        () =>
            email.trim() !== "" &&
            password.trim() !== "" &&
            confirmPassword.trim() !== "",
        [email, password, confirmPassword]
    );

    // send otp
    const handleSendOtp = async () => {
        try {
            const res = await sendOtp({ email, type: "signup" }).unwrap();

            if (res.success) {
                successAlert(`Your otp is ${res?.otp}`, "top-center");
                setShowOtpScreen(true);
            }
        } catch (error: any) {
            errorAlert(error?.data?.message || "Failed to send OTP", 'top-center');
        }
    };

    //verify otp
    const handleVerifyOtp = async (otp: string) => {
        try {
            const res = await register({
                name: email.split("@")[0], // mock name
                email,
                password,
                otp,
            }).unwrap();

            return res.success;
        } catch (err) {
            return false;
        }
    };

    if (showOtpScreen) {
        const errorMessage =
            (regError && "data" in regError && (regError.data as any)?.message) ||
            (regError && "message" in regError && regError.message) ||
            null;
        return (
            <VerifyOtp
                email={email}
                loading={regLoading}
                error={errorMessage || null}
                onVerify={handleVerifyOtp}
                onResend={handleSendOtp}
                redirectTo="/auth/sign-in"
                setShowOtpScreen={setShowOtpScreen}
            />
        );
    }

    return (
        <>
            <h2 className="text-3xl font-semibold mb-2">Sign Up</h2>
            <p className="mb-6 text-sm text-gray-400">
                Manage your workspace seamlessly. Sign up to continue.
            </p>

            <div className="space-y-4">
                <EmailInput email={email} setEmail={setEmail} />

                <PasswordInput
                    label="Password"
                    password={password}
                    setPassword={setPassword}
                />

                <PasswordInput
                    label="Confirm Password"
                    password={confirmPassword}
                    setPassword={setConfirmPassword}
                    className={
                        !passwordsMatch && confirmPassword
                            ? "border border-red-500"
                            : ""
                    }
                />

                {!passwordsMatch && confirmPassword && (
                    <p className="text-red-500 text-sm">
                        Oops! Passwords don’t match
                    </p>
                )}
            </div>

            <Button
                disabled={!allFieldsFilled || !passwordsMatch || otpLoading}
                className="w-full mt-6 hover:bg-purple-700 disabled:bg-gray-700"
                onClick={handleSendOtp}
            >
                {otpLoading ? "Sending OTP..." : "Sign Up"}
            </Button>

            {/* Social */}
            <div className="flex items-center my-6">
                <div className="flex-grow h-px bg-gray-700" />
                <span className="text-gray-400 px-3 text-sm">or</span>
                <div className="flex-grow h-px bg-gray-700" />
            </div>

            <div className="flex flex-col gap-6">
                <GoogleSignInButton />
                <MicrosoftSignInButton />
            </div>

            <p className="text-center text-sm text-gray-400 mt-6">
                Already have an account?{" "}
                <button
                    className="text-purple-400"
                    onClick={() => router.push("/auth/sign-in")}
                >
                    Sign In
                </button>
            </p>
        </>
    );
}
