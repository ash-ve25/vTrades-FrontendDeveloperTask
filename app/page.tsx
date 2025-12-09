import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

export default async function RootPage() {
  const session = await getServerSession();

  if (session) {
    return redirect("/dashboard");
  }

  return redirect("/auth/sign-in");
}
