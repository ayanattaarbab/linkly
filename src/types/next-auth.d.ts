import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      plan: "free" | "pro";
      authProvider?: "credentials" | "google" | "github";
    } & DefaultSession["user"];
  }

  interface User {
    plan?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    plan?: string;
    authProvider?: "credentials" | "google" | "github";
  }
}
