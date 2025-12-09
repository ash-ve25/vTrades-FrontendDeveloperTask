"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import PasswordInput from "@/components/PasswordInput";
import { Button } from "@/components/ui/button";
import Modal from "@/components/Modal";

import { useResetPasswordMutation } from "@/lib/apis/authApi";

export default function CreateNewPasswordPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email") || ""; // coming from verify-otp

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [resetPassword, { isLoading }] = useResetPasswordMutation();

    const passwordsMatch = password === confirmPassword;

    const allFieldsFilled = useMemo(() => {
        return password.trim() !== "" && confirmPassword.trim() !== "";
    }, [password, confirmPassword]);

    const handleSubmit = async () => {
        try {
            const res = await resetPassword({
                email,
                newPassword: password,
            }).unwrap();

            if (res.success) {
                setIsModalOpen(true);
            }
        } catch (err: any) {
            alert(err?.data?.message || "Unable to update password");
        }
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        router.push("/auth/sign-in");
    };

    return (
        <>
            <h2 className="text-3xl font-semibold mb-2 mt-[150px]">
                Create New Password
            </h2>
            <p className="mt-3 mb-6 text-sm text-gray-400 w-[430px]">
                Enter your new password below. You'll use this password to sign in from now on.
            </p>

            <div className="space-y-4 mt-4">
                <PasswordInput
                    className="mb-4"
                    label="Password"
                    password={password}
                    setPassword={setPassword}
                />

                <PasswordInput
                    label="Re-enter your new password"
                    password={confirmPassword}
                    setPassword={setConfirmPassword}
                    className={!passwordsMatch && confirmPassword ? "border border-red-500" : ""}
                />

                {!passwordsMatch && confirmPassword && (
                    <div className="flex items-center gap-2 mt-2 text-red-500 text-sm">
                        {/* <AiOutlineInfoCircle size={18} /> */}
                        <span>Oops! Passwords don’t match</span>
                    </div>
                )}
            </div>

            <Button
                className="w-full mt-6 bg-purple-600 hover:bg-purple-700"
                onClick={handleSubmit}
                disabled={!allFieldsFilled || !passwordsMatch || isLoading}
            >
                {isLoading ? "Updating..." : "Update Password"}
            </Button>

            {/* Success Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleModalClose}
                title="Password Created!"
                description="Your password has been successfully updated. You can now use your new password to log in."
                buttonText="Okay"
            />
        </>
    );
}
