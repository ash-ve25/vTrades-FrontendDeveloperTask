"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/Modal";

type OtpProps = {
    email: string;
    redirectTo?: string;
    loading: boolean;
    error: string | null;

    /** Parent calls register/login API */
    onVerify: (otp: string) => Promise<boolean>;

    /** Parent sends another OTP */
    onResend: () => Promise<void>;
};

export default function VerifyOtp({
    email,
    redirectTo = "/auth/sign-in",
    loading,
    error,
    onVerify,
    onResend,
}: OtpProps) {
    const router = useRouter();

    const [otp, setOtp] = useState(Array(6).fill(""));
    const [timer, setTimer] = useState(30);
    const [resendDisabled, setResendDisabled] = useState(true);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const inputsRef = useRef<HTMLInputElement[]>([]);

    const handleVerify = async () => {
        const code = otp.join("");
        const ok = await onVerify(code);

        if (ok) setShowSuccessModal(true);
    };

    const handleResendOtp = async () => {
        await onResend();
        setTimer(30);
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
        if (value && index < 5) inputsRef.current[index + 1]?.focus();
    };

    useEffect(() => {
        const countdown = setInterval(() => {
            setTimer((prev) => {
                if (prev <= 1) {
                    clearInterval(countdown);
                    setResendDisabled(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(countdown);
    }, []);

    return (
        <div className="max-w-md mx-auto text-white mt-[150px]">
            <h2 className="text-[32px] mb-2">Enter OTP</h2>
            <p className="text-sm text-gray-300 mb-6">
                We sent a 6-digit verification code to:
                <br />
                <span className="font-medium">{email}</span>
            </p>

            {/* OTP Inputs */}
            <div className="flex justify-between gap-2 mb-6">
                {otp.map((digit, index) => (
                    <input
                        key={index}
                        maxLength={1}
                        placeholder="0"
                        value={digit}
                        type="text"
                        ref={(el) => {
                            inputsRef.current[index] = el!;
                        }}
                        onChange={(e) => handleChange(index, e.target.value)}
                        className="w-12 h-12 text-center text-lg font-semibold rounded-md bg-[#1e1e1e] border border-[#2a2a2a]"
                    />
                ))}
            </div>

            <div className="flex items-center gap-2 text-sm mb-8 text-gray-400">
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
                <span>{timer > 0 ? `${timer}s` : "Expired"}</span>
                {!resendDisabled && <button
                    disabled={resendDisabled}
                    onClick={handleResendOtp}
                    className={`text-purple-400 hover:underline ${resendDisabled ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                >
                    Resend OTP
                </button>}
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
