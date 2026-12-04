import { NextRequest, NextResponse } from "next/server";
import { sendOtpSchema } from "@/lib/validations/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { generateSecureOtp, hashOtp, hashIp } from "@/lib/security/hash";
import { rateLimit } from "@/lib/security/rate-limit";
import { sendOtpEmail } from "@/lib/email/resend";
import { OtpChallengeDoc, UserDoc } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const result = sendOtpSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    const payload = result.data as { email: string; resend?: boolean };
    const email = payload.email;
    const isResend = !!payload.resend;
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const ipHash = hashIp(ip);

    const ipLimit = await rateLimit(`otp:ip:${ipHash}`, 5, 600);
    if (!ipLimit.success) {
      return NextResponse.json(
        { error: "Too many attempts from this IP. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const emailLimit = await rateLimit(`otp:email:${email}`, 4, 600);
    if (!emailLimit.success) {
      return NextResponse.json(
        { error: "Too many verification requests for this email. Please try again later." },
        { status: 429 }
      );
    }

    const db = await getDatabase();
    const users = db.collection<UserDoc>("users");
    const user = await users.findOne({ email });

    if (!user) {
      return NextResponse.json(
        { error: "No account found for this email. Please register first." },
        { status: 404 }
      );
    }

    if (user.emailVerified) {
      return NextResponse.json(
        { error: "This email is already verified. Please sign in." },
        { status: 400 }
      );
    }

    const challenges = db.collection<OtpChallengeDoc>("otpChallenges");

    const recentChallenge = await challenges.findOne({
      email,
      resendAvailableAt: { $gt: new Date() },
    });

    if (isResend && recentChallenge) {
      const waitSeconds = Math.ceil(
        (recentChallenge.resendAvailableAt.getTime() - Date.now()) / 1000
      );
      return NextResponse.json(
        { error: `Please wait ${waitSeconds} seconds before requesting a new code.` },
        { status: 429 }
      );
    }

    const otpCode = generateSecureOtp();
    const codeHash = hashOtp(otpCode, email);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);
    const resendAvailableAt = isResend
      ? new Date(now.getTime() + 60 * 1000)
      : new Date(0);

    await challenges.updateMany(
      { email, consumedAt: null },
      { $set: { consumedAt: now } }
    );

    await challenges.insertOne({
      email,
      codeHash,
      expiresAt,
      attempts: 0,
      consumedAt: null,
      resendAvailableAt,
      createdAt: now,
    });

    const emailResult = await sendOtpEmail({ email, code: otpCode });
    if (!emailResult.success) {
      return NextResponse.json(
        { error: "Failed to send verification email. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "A 6-digit verification code has been sent to your email.",
      resendInSeconds: isResend ? 60 : 0,
    });
  } catch (error) {
    console.error("OTP send error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
