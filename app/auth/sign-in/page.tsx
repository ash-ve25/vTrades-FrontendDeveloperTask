"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import EmailInput from "@/components/EmailInput";
import PasswordInput from "@/components/PasswordInput";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import MicrosoftSignInButton from "@/components/MicrosoftSignInButton";
import { Button } from "@/components/ui/button";
import Modal from "@/components/Modal";

import { useLoginMutation } from "@/lib/apis/authApi";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function SignInPage() {
    const router = useRouter();
    const [login, { isLoading }] = useLoginMutation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState("");
    const [modalDescription, setModalDescription] = useState("");

    /** Restore remembered email */
    useEffect(() => {
        const savedEmail = localStorage.getItem("rememberedEmail");
        const rememberFlag = localStorage.getItem("rememberMe") === "true";
        if (savedEmail && rememberFlag) {
            setEmail(savedEmail);
            setRemember(true);
        }
    }, []);

    const handleSignIn = async () => {
        // Remember feature
        if (remember) {
            localStorage.setItem("rememberedEmail", email);
            localStorage.setItem("rememberMe", "true");
        } else {
            localStorage.removeItem("rememberedEmail");
            localStorage.removeItem("rememberMe");
        }

        try {
            await login({ email, password }).unwrap();

            setModalTitle("Login Successful 🎉");
            setModalDescription("You are now logged in!");
            setModalOpen(true);

            setTimeout(() => {
                setModalOpen(false);
                router.push("/dashboard");
            }, 1200);
        } catch (err: any) {
            setModalTitle("Login Failed ❌");
            setModalDescription(err.data?.message || "Incorrect email or password");
            setModalOpen(true);
        }
    };

    return (
        <>
            <h2 className="text-3xl font-semibold mb-2">Sign In</h2>
            <p className="mb-6 text-sm text-gray-400">
                Manage your workspace seamlessly. Sign in to continue.
            </p>

            <div className="space-y-4">
                <EmailInput email={email} setEmail={setEmail} />

                <PasswordInput
                    label="Password"
                    password={password}
                    setPassword={setPassword}
                />

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Checkbox
                            id="remember"
                            checked={remember}
                            onChange={() => setRemember((prev) => !prev)}
                        />
                        <Label htmlFor="remember" className="text-sm">
                            Remember me
                        </Label>
                    </div>

                    <button
                        onClick={() => router.push("/auth/forget-password")}
                        className="text-sm text-purple-400 hover:underline"
                    >
                        Forgot Password?
                    </button>
                </div>

                <Button
                    disabled={isLoading}
                    className="w-full hover:bg-purple-700"
                    onClick={handleSignIn}
                >
                    {isLoading ? "Signing In..." : "Sign In"}
                </Button>

                <div className="flex items-center my-4">
                    <div className="flex-grow h-px bg-gray-700" />
                    <span className="px-2 text-gray-400 text-sm">or</span>
                    <div className="flex-grow h-px bg-gray-700" />
                </div>

                <GoogleSignInButton />
                <MicrosoftSignInButton />

                <p className="text-center text-sm text-gray-400 mt-6">
                    Don’t have an account?{" "}
                    <button
                        className="text-purple-400"
                        onClick={() => router.push("/auth/sign-up")}
                    >
                        Sign Up
                    </button>
                </p>
            </div>

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title={modalTitle}
                description={modalDescription}
            />
        </>
    );
}
