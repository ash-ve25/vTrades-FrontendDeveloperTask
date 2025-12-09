"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import EmailInput from "@/components/EmailInput";
import { Button } from "@/components/ui/button";
import Modal from "@/components/Modal";

import {
    useSendOtpMutation,
    useForgetPasswordMutation,
} from "@/lib/apis/authApi";

import VerifyOtp from "@/components/VerifyOtp";
import { errorAlert, successAlert } from "@/components/Toasts";

export default function ResetPasswordPage() {
    const router = useRouter();

    const [sendOtp, { isLoading: otpLoading }] = useSendOtpMutation();
    const [forgetPassword, { isLoading: verifyLoading, error }] =
        useForgetPasswordMutation();

    const [email, setEmail] = useState("");
    const [showOtpScreen, setShowOtpScreen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // send otp
    const handleSendOtp = async () => {
        try {
            const res = await sendOtp({ email, type: "forgot" }).unwrap();
            successAlert(`Your otp is ${res?.otp}`, "top-center");
            if (res.success) setIsModalOpen(true);
        } catch (err: any) {
            errorAlert(err?.data?.message || "Unable to send OTP", 'top-center');
        }
    };

    // Open OTP screen
    const handleModalClose = () => {
        setIsModalOpen(false);
        setShowOtpScreen(true);
    };

    // verify otp and redirect to reset page
    const handleVerifyOtp = async (otp: string): Promise<boolean> => {
        try {
            const res = await forgetPassword({ email, otp }).unwrap();
            if (res.success) {
                router.push(`/auth/reset-password?email=${email}`);
                return true;
            }
            return false; // fallback
        } catch {
            return false; // 
        }
    };

    // VerifyOtp 
    if (showOtpScreen) {
        const errorMessage =
            (error && "data" in error && (error.data as any)?.message) ||
            (error && "message" in error && error.message) ||
            null;
        return (
            <VerifyOtp
                email={email}
                loading={verifyLoading}
                error={errorMessage || null}
                onVerify={handleVerifyOtp}
                onResend={handleSendOtp}
                redirectTo={`/auth/create-new-pass?email=${email}`}
                setShowOtpScreen={setShowOtpScreen}
            />
        );
    }

    return (
        <>
            <h2 className="text-3xl font-semibold mb-2 mt-[150px]">
                Forgot Your Password?
            </h2>

            <p className="mt-3 mb-6 text-sm text-gray-400 w-[430px]">
                Don’t worry! Enter your email address, and we’ll send you an OTP to reset it.
            </p>

            <div className="space-y-4 mt-4">
                <EmailInput email={email} setEmail={setEmail} />

                <Button
                    disabled={otpLoading}
                     className="w-[430px] mt-6"
                    onClick={handleSendOtp}
                >
                    {otpLoading ? "Sending OTP..." : "Submit"}
                </Button>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={handleModalClose}
                title="Link Sent Successfully!"
                description="Check your inbox! We’ve sent you an email with instructions to reset your password."
                buttonText="Okay"
            />
        </>
    );
}
