import { NextRequest, NextResponse } from "next/server";
import { verifyOtpSchema } from "@/lib/validations/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { hashOtp } from "@/lib/security/hash";
import { OtpChallengeDoc, UserDoc } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const result = verifyOtpSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid verification code" },
        { status: 400 }
      );
    }

    const { email, code } = result.data;
    const normalizedEmail = email.trim().toLowerCase();
    const db = await getDatabase();
    const challenges = db.collection<OtpChallengeDoc>("otpChallenges");
    const users = db.collection<UserDoc>("users");

    const challenge = await challenges.findOne(
      {
        email: normalizedEmail,
        consumedAt: null,
        expiresAt: { $gt: new Date() },
      },
      { sort: { createdAt: -1 } }
    );

    if (!challenge) {
      return NextResponse.json(
        { error: "Verification code expired or not found. Please request a new code." },
        { status: 400 }
      );
    }

    if (challenge.attempts >= 5) {
      await challenges.updateOne(
        { _id: challenge._id },
        { $set: { consumedAt: new Date() } }
      );
      return NextResponse.json(
        { error: "Too many incorrect attempts. Please request a new code." },
        { status: 429 }
      );
    }

    const expectedHash = hashOtp(code, normalizedEmail);
    if (expectedHash !== challenge.codeHash) {
      await challenges.updateOne(
        { _id: challenge._id },
        { $inc: { attempts: 1 } }
      );
      return NextResponse.json(
        { error: "Invalid verification code. Please check and try again." },
        { status: 400 }
      );
    }

    const now = new Date();
    await challenges.updateOne(
      { _id: challenge._id },
      { $set: { consumedAt: now } }
    );

    const user = await users.findOneAndUpdate(
      { email: normalizedEmail },
      {
        $set: {
          emailVerified: now,
          authProvider: "credentials",
          updatedAt: now,
          lastLoginAt: now,
        },
      },
      { returnDocument: "after" }
    );

    if (!user) {
      return NextResponse.json(
        { error: "User account not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Email verified successfully!",
    });
  } catch (error) {
    console.error("OTP verify error:", error);
    return NextResponse.json(
      { error: "Unable to verify code right now. Please try again." },
      { status: 500 }
    );
  }
}
