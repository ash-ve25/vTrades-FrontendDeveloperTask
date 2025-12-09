import { signIn } from "next-auth/react";
import Image from "next/image";

const GoogleSignInButton = () => {
  const handleGoogleSignIn = async () => {
    try {
      await signIn('google', { callbackUrl: '/dashboard', });
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  }
  return (
    <>
      <button
        onClick={handleGoogleSignIn}
        className="flex items-center gap-4 w-full max-w-md mx-auto px-6 py-3 rounded-2xl bg-[#1C1C22] border border-[#2A2A33] text-white hover:bg-[#2A2A33] transition-colors align-middle justify-center"
      >
        <Image src={"/assets/google-icon.svg"} width={25} height={25} alt="Google Icon" />
        <span className="text-lg font-medium">Sign In with Google</span>
      </button>
    </>
  );
};

export default GoogleSignInButton;
