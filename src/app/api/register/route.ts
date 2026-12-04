import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { registerSchema } from "@/lib/validations/auth";
import { hashPassword } from "@/lib/security/password";
import { generateSecureOtp, hashOtp } from "@/lib/security/hash";
import { sendOtpEmail } from "@/lib/email/resend";
import { OtpChallengeDoc, UserDoc } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const result = registerSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid registration data" },
        { status: 400 }
      );
    }

    const { name, email, password } = result.data;
    const normalizedEmail = email.trim().toLowerCase();
    const db = await getDatabase();
    const users = db.collection<UserDoc>("users");
    const challenges = db.collection<OtpChallengeDoc>("otpChallenges");

    const existing = await users.findOne({ email: normalizedEmail });
    if (existing) {
      const provider = existing.authProvider || (existing.passwordHash ? "credentials" : null);
      if (provider === "google") {
        return NextResponse.json(
          { error: "This email is registered with Google. Continue with Google instead of creating an email and password account." },
          { status: 409, headers: { "X-Auth-Provider": "google" } }
        );
      }
      if (provider === "github") {
        return NextResponse.json(
          { error: "This email is registered with GitHub. Continue with GitHub instead of creating an email and password account." },
          { status: 409, headers: { "X-Auth-Provider": "github" } }
        );
      }
      if (existing.emailVerified) {
        return NextResponse.json(
          { error: "An account with this email already exists. Please sign in with email and password." },
          { status: 409 }
        );
      }
    }

    const passwordHash = await hashPassword(password);
    const now = new Date();
    const displayName = name || normalizedEmail.split("@")[0];

    if (existing && !existing.emailVerified) {
      // Update pending unverified registration with latest name & password
      await users.updateOne(
        { _id: existing._id },
        {
          $set: {
            name: displayName,
            passwordHash,
            authProvider: "credentials",
            updatedAt: now,
          },
        }
      );
    } else {
      const user: UserDoc = {
        name: displayName,
        email: normalizedEmail,
        passwordHash,
        authProvider: "credentials",
        emailVerified: null,
        plan: "free",
        subscriptionStatus: "free",
        createdAt: now,
        updatedAt: now,
      };

      await users.insertOne(user);
    }

    // Generate & dispatch 6-digit email verification OTP
    const otpCode = generateSecureOtp();
    const codeHash = hashOtp(otpCode, normalizedEmail);
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes
    const resendAvailableAt = new Date(0); // no resend cooldown on the initial send

    await challenges.updateMany(
      { email: normalizedEmail, consumedAt: null },
      { $set: { consumedAt: now } }
    );

    await challenges.insertOne({
      email: normalizedEmail,
      codeHash,
      expiresAt,
      attempts: 0,
      consumedAt: null,
      resendAvailableAt,
      createdAt: now,
    });

    const emailResult = await sendOtpEmail({ email: normalizedEmail, code: otpCode });
    if (!emailResult.success) {
      return NextResponse.json(
        { error: "Failed to send verification code email. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      requiresVerification: true,
      email: normalizedEmail,
      resendInSeconds: 0,
      message: "We sent a 6-digit verification code to your email.",
    });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}

