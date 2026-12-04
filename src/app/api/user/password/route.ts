import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";
import { verifyPassword, hashPassword } from "@/lib/security/password";
import { UserDoc } from "@/types";

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { currentPassword, newPassword } = await req.json();
    if (!currentPassword || typeof currentPassword !== "string") {
      return NextResponse.json({ error: "Enter your current password." }, { status: 400 });
    }
    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
    }
    if (newPassword === currentPassword) {
      return NextResponse.json({ error: "New password must be different from your current password." }, { status: 400 });
    }

    const db = await getDatabase();
    const users = db.collection<UserDoc>("users");
    const user = await users.findOne({ _id: new ObjectId(session.user.id) });

    if (!user?.passwordHash || (user.authProvider && user.authProvider !== "credentials")) {
      return NextResponse.json({ error: "Password changes are only available for email and password accounts." }, { status: 403 });
    }

    const valid = await verifyPassword(currentPassword, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Your current password is incorrect." }, { status: 400 });
    }

    await users.updateOne(
      { _id: user._id },
      { $set: { passwordHash: await hashPassword(newPassword), authProvider: "credentials", updatedAt: new Date() } }
    );

    return NextResponse.json({ success: true, message: "Password changed successfully." });
  } catch (error) {
    console.error("PATCH /api/user/password error:", error);
    return NextResponse.json({ error: "Unable to change password right now." }, { status: 500 });
  }
}
