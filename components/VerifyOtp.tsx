"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Modal from "@/components/Modal";

type OtpProps = {
    email: string;
    redirectTo?: string;
    loading: boolean;
    error: string | null;

    onVerify: (otp: string) => Promise<boolean>;

    onResend: () => Promise<void>;
    setShowOtpScreen: (state: boolean) => void;
};

export default function VerifyOtp({
    email,
    redirectTo = "/auth/sign-in",
    loading,
    error,
    onVerify,
    onResend,
    setShowOtpScreen,
}: OtpProps) {
    const router = useRouter();

    const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
    const [timer, setTimer] = useState(30);
    const [resendDisabled, setResendDisabled] = useState(true);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const inputsRef = useRef<HTMLInputElement[]>([]);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const handleVerify = async () => {
        const code = otp.join("");
        const ok = await onVerify(code);

        if (ok) setShowSuccessModal(true);
    };

    const handleResendOtp = async () => {
        await onResend();

        // Clear OTP fields and restart timer
        setOtp(Array(6).fill(""));
        inputsRef.current[0]?.focus();
        setResendDisabled(true);
    };

    const closeModal = () => {
        setShowSuccessModal(false);
        router.push(redirectTo);
    };

    const handleChange = (index: number, value: string) => {
        if (!/^\d?$/.test(value)) return;

        const arr = [...otp];
        arr[index] = value;
        setOtp(arr);

        // If current is filled, move to next
        if (value && index < 5) {
            inputsRef.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (
        e: React.KeyboardEvent<HTMLInputElement>,
        index: number
    ) => {
        if (e.key === "Backspace") {
            e.preventDefault();
            const arr = [...otp];

            if (arr[index] !== "") {
                // Delete current and go to previous
                arr[index] = "";
                setOtp(arr);
                if (index > 0) {
                    inputsRef.current[index - 1]?.focus();
                }
            } else if (index > 0) {
                // Current empty: go to previous and clear it
                inputsRef.current[index - 1]?.focus();
                arr[index - 1] = "";
                setOtp(arr);
            }
        }
    };

    const handlePaste = (
        e: React.ClipboardEvent<HTMLInputElement>,
        index: number
    ) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData("text").replace(/\D/g, ""); // digits only
        if (!pasteData) return;

        const arr = [...otp];

        // Fill from current index onwards
        for (let i = 0; i < 6 - index && i < pasteData.length; i++) {
            arr[index + i] = pasteData[i];
        }

        setOtp(arr);

        // Move focus to the last filled input
        const lastIndex = Math.min(index + pasteData.length - 1, 5);
        inputsRef.current[lastIndex]?.focus();
    };

    useEffect(() => {
        if (!resendDisabled) {
            // No timer when resend is enabled
            return;
        }

        // restart timer
        setTimer(30);

        if (intervalRef.current) clearInterval(intervalRef.current);

        intervalRef.current = setInterval(() => {
            setTimer((prev) => {
                if (prev <= 1) {
                    if (intervalRef.current) {
                        clearInterval(intervalRef.current);
                    }
                    setResendDisabled(false); // enable Resend button
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [resendDisabled]);

    return (
        <div className="max-w-md mx-auto text-white mt-[150px]">
            <h2 className="text-[32px] mb-2">Enter OTP</h2>
            <p className="text-sm text-gray-300 mb-6">
                Enter the OTP that we have sent to your email address
                <br />
                <span className="font-medium">{email}</span>
            </p>

            <p
                onClick={() => setShowOtpScreen(false)}
                className="text-sm text-purple-400 mb-6 cursor-pointer hover:underline" >
                Change Email Address
            </p>

            <div className="flex justify-between gap-2 mb-6">
                {otp.map((digit, index) => (
                    <input
                        key={index}
                        maxLength={1}
                        placeholder="0"
                        value={digit}
                        type="text"
                        ref={(el) => {
                            if (el) inputsRef.current[index] = el;
                        }}
                        onChange={(e) => handleChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        onPaste={(e) => handlePaste(e, index)}
                        className="w-12 h-12 text-center text-lg font-semibold rounded-md bg-[#1e1e1e] border border-[#2a2a2a]"
                    />
                ))}
            </div>

            <div className="flex items-center gap-2 text-sm mb-8 text-gray-400">
                {timer > 0 && <>
                    <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                    <span>{`${timer}s`}</span>
                </>}
                {!resendDisabled && (
                    <button
                        disabled={resendDisabled}
                        onClick={handleResendOtp}
                        className={`text-purple-400 hover:underline ${resendDisabled
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                            }`}
                    >
                        Resend OTP
                    </button>
                )}
            </div>

            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

            <Button
                className="w-full py-3 bg-purple-600 hover:bg-purple-700"
                disabled={loading}
                onClick={handleVerify}
            >
                {loading ? "Verifying..." : "Continue"}
            </Button>

            <Modal
                isOpen={showSuccessModal}
                onClose={closeModal}
                title="OTP Verified"
                description="Your OTP has been verified successfully."
            />
        </div>
    );
}
