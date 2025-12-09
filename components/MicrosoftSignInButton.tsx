import Image from "next/image";
import { signIn } from "next-auth/react";

const MicrosoftSignInButton = () => {
  const handleMicroSignIn = async () => {
    try {
      await signIn("azure-ad", { callbackUrl: '/dashboard' });
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  }
  return (
    <>
      <button onClick={handleMicroSignIn} className="flex items-center gap-4 w-full max-w-md mx-auto px-6 py-3 rounded-2xl bg-[#1C1C22] border border-[#2A2A33] text-white hover:bg-[#2A2A33] transition-colors align-middle justify-center">
        <Image src={"/assets/ms-icon.svg"} alt="Microsoft Icon" width={25} height={25} />
        <span className="text-lg font-medium">Sign In with Microsoft</span>
      </button>
    </>
  );
};

export default MicrosoftSignInButton;
