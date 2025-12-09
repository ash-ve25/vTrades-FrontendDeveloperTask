import { getServerSession } from "next-auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LogoutButton from "../../components/LogoutButton";

export default async function Dashboard() {
  // Try NextAuth session first
  const session = await getServerSession();

  // Try custom login cookies
  const cookieStore = await cookies();
  const authUser = cookieStore.get("authUser")?.value
    ? JSON.parse(cookieStore.get("authUser")!.value)
    : null;

  //  If neither login method has a user → redirect to login
  if (!session && !authUser) {
    redirect("/auth/sign-in");
  }

  // Decide which user to show
  const userName =
    session?.user?.name ||
    authUser?.name ||
    "User";

  const userEmail =
    session?.user?.email ||
    authUser?.email ||
    null;

  const userImage = session?.user?.image || null;

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-white flex flex-col">
      <header className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold">Dashboard</h1>

          <div className="flex items-center gap-3">
            {userImage && (
              <img
                src={userImage}
                alt="User avatar"
                className="w-9 h-9 rounded-full border border-gray-700"
              />
            )}
            <span className="text-sm text-gray-300">{userName}</span>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        <div className="max-w-3xl mx-auto px-6 py-16">
          <div className="bg-[#111115] border border-gray-800 rounded-2xl p-10 shadow-xl text-center">
            <h2 className="text-3xl font-semibold text-white">
              Welcome, {userName}
            </h2>

            <p className="text-gray-400 mt-3">
              You have successfully logged in to your workspace dashboard.
            </p>

            {userEmail && (
              <p className="text-sm text-gray-500 mt-1">
                Email: {userEmail}
              </p>
            )}

            <div className="mt-10 flex justify-center">
              <LogoutButton />
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center text-gray-600 text-xs py-4">
        © {new Date().getFullYear()} Your App. All rights reserved.
      </footer>
    </div>
  );
}
