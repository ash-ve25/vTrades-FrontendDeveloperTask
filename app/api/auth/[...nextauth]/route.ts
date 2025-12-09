import NextAuth, { Account } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import AzureADProvider from "next-auth/providers/azure-ad";
import { Session } from "next-auth";
import { JWT } from "next-auth/jwt";

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
      clientSecret: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SECRET!,
    }),

    AzureADProvider({
      clientId: process.env.MICROSOFT_CLIENT_ID!,
      clientSecret: process.env.MICROSOFT_CLIENT_SECRET!,
      tenantId: process.env.MICROSOFT_TENANT_ID ?? "common",
    }),
  ],

  pages: {
    signIn: "/auth/sign-in", 
  },

  session: { strategy: "jwt" },

  callbacks: {
    async jwt({ token, account }: { token: JWT; account: Account | null }) {
      if (account?.id_token) {
        token.id_token = account.id_token as string;
      }
      return token;
    },

    async session({ session, token }: { session: Session; token: JWT }) {
      (session as Session & { id_token?: string }).id_token =
        token.id_token as string;
      return session;
    },
  },
});

export { handler as GET, handler as POST };
