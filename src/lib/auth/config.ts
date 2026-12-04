import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise, { getDatabase } from "@/lib/db/mongodb";
import { verifyPassword } from "@/lib/security/password";
import { ObjectId } from "mongodb";
import { UserDoc } from "@/types";

export type AuthProvider = "credentials" | "google" | "github";

export const authConfig: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise, {
    databaseName: process.env.MONGODB_DB_NAME || "linkly",
  }),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
    ...(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET
      ? [
          GitHubProvider({
            clientId: process.env.AUTH_GITHUB_ID,
            clientSecret: process.env.AUTH_GITHUB_SECRET,
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
    CredentialsProvider({
      id: "credentials",
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter your email and password.");
        }

        const email = credentials.email.trim().toLowerCase();
        const password = credentials.password;
        const db = await getDatabase();
        const users = db.collection<UserDoc>("users");
        const user = await users.findOne({ email });

        if (!user) {
          throw new Error("No Linkly account uses this email. Create an account first.");
        }

        const provider = user.authProvider || (user.passwordHash ? "credentials" : null);
        if (provider && provider !== "credentials") {
          const providerName = provider === "google" ? "Google" : "GitHub";
          throw new Error(`This email is registered with ${providerName}. Please continue with ${providerName} instead of email and password.`);
        }

        if (!user.passwordHash) {
          throw new Error("Email and password sign-in is not available for this account. Use its connected social sign-in method.");
        }

        const isValid = await verifyPassword(password, user.passwordHash);
        if (!isValid) {
          throw new Error("The email or password is incorrect.");
        }

        if (!user.emailVerified) {
          throw new Error("Please verify your email address before signing in.");
        }

        await users.updateOne(
          { _id: user._id },
          { $set: { authProvider: "credentials", lastLoginAt: new Date(), updatedAt: new Date() } }
        );

        return {
          id: user._id?.toString() || "",
          email: user.email,
          name: user.name || user.email.split("@")[0],
          image: user.image || null,
          plan: user.plan || "free",
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!account || (account.provider !== "google" && account.provider !== "github")) {
        return true;
      }

      const email = (user.email || (profile as { email?: string } | undefined)?.email || "")
        .trim()
        .toLowerCase();
      if (!email) {
        throw new Error("Your social account did not provide an email address.");
      }

      const provider = account.provider as "google" | "github";
      const db = await getDatabase();
      const users = db.collection<UserDoc>("users");
      const existing = await users.findOne({ email });

      if (existing) {
        const existingProvider = existing.authProvider || (existing.passwordHash ? "credentials" : null);
        if (existingProvider && existingProvider !== provider) {
          const existingName = existingProvider === "credentials" ? "email and password" : existingProvider === "google" ? "Google" : "GitHub";
          throw new Error(`This email is already registered with ${existingName}. Please use ${existingName} to sign in.`);
        }

        await users.updateOne(
          { _id: existing._id },
          {
            $set: {
              authProvider: provider,
              emailVerified: existing.emailVerified || new Date(),
              name: existing.name || user.name || email.split("@")[0],
              image: existing.image || user.image || null,
              lastLoginAt: new Date(),
              updatedAt: new Date(),
            },
          }
        );
      } else {
        await users.insertOne({
          name: user.name || email.split("@")[0],
          email,
          emailVerified: new Date(),
          image: user.image || null,
          authProvider: provider,
          passwordHash: null,
          plan: "free",
          subscriptionStatus: "free",
          createdAt: new Date(),
          updatedAt: new Date(),
          lastLoginAt: new Date(),
        });
      }

      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.plan = (user as unknown as { plan?: string }).plan || "free";
      }

      if (trigger === "update" && session?.name) {
        token.name = session.name;
      }

      if (token.id) {
        try {
          const db = await getDatabase();
          const dbUser = await db.collection<UserDoc>("users").findOne({
            _id: new ObjectId(token.id as string),
          });
          if (dbUser) {
            token.plan = dbUser.plan || "free";
            token.authProvider = dbUser.authProvider || (dbUser.passwordHash ? "credentials" : undefined);
          }
        } catch {
          // Graceful fallback
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = (token.id as string) || (token.sub as string);
        session.user.plan = (token.plan as "free" | "pro") || "free";
        session.user.authProvider = token.authProvider;
      }
      return session;
    },
  },
  secret: process.env.AUTH_SECRET || "linkly-production-secret-auth-key-32chars",
};
