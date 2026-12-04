import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { loginSchema } from "@/lib/validations/auth";
import { verifyPassword } from "@/lib/security/password";
import { UserDoc } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const result = loginSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid login data" },
        { status: 400 }
      );
    }

    const { email, password } = result.data;
    const normalizedEmail = email.trim().toLowerCase();
    const db = await getDatabase();
    const users = db.collection<UserDoc>("users");
    const user = await users.findOne({ email: normalizedEmail });

    if (!user) {
      return NextResponse.json(
        { error: "No Linkly account uses this email. Create an account first." },
        { status: 401 }
      );
    }

    const provider = user.authProvider || (user.passwordHash ? "credentials" : null);
    if (provider && provider !== "credentials") {
      const providerName = provider === "google" ? "Google" : "GitHub";
      return NextResponse.json(
        {
          error: `This email is registered with ${providerName}. Please continue with ${providerName} instead of email and password.`,
          authProvider: provider,
        },
        { status: 403 }
      );
    }

    if (!user.passwordHash) {
      return NextResponse.json(
        { error: "Email and password sign-in is not available for this account." },
        { status: 403 }
      );
    }

    if (!user.emailVerified) {
      return NextResponse.json(
        {
          error: "Please verify your email address before signing in. Check your inbox for the 6-digit code.",
        },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    await users.updateOne(
      { _id: user._id },
      { $set: { lastLoginAt: new Date(), updatedAt: new Date() } }
    );

    return NextResponse.json({
      success: true,
      message: "Signed in successfully.",
      user: {
        id: user._id?.toString(),
        email: user.email,
        name: user.name || user.email.split("@")[0],
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
