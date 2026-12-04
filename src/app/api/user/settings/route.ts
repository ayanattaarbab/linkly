import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDatabase();
    const user = await db.collection("users").findOne(
      { _id: new ObjectId(session.user.id) },
      { projection: { apiKey: 0 } }
    );

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("GET /api/user/settings error:", error);
    return NextResponse.json({ error: "Failed to load user settings" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json();
    const name = (json.name || "").trim();

    if (name.length > 50) {
      return NextResponse.json({ error: "Name cannot exceed 50 characters" }, { status: 400 });
    }

    const db = await getDatabase();
    await db.collection("users").updateOne(
      { _id: new ObjectId(session.user.id) },
      { $set: { name, updatedAt: new Date() } }
    );

    return NextResponse.json({ success: true, name });
  } catch (error) {
    console.error("PATCH /api/user/settings error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userObjectId = new ObjectId(session.user.id);
    const db = await getDatabase();

    // Cascade delete: user, links, click events, subscriptions
    await db.collection("links").deleteMany({ userId: userObjectId });
    await db.collection("clickEvents").deleteMany({ userId: userObjectId });
    await db.collection("subscriptions").deleteMany({ userId: userObjectId });
    await db.collection("accounts").deleteMany({ userId: userObjectId });
    await db.collection("users").deleteOne({ _id: userObjectId });

    return NextResponse.json({ success: true, message: "Account deleted successfully" });
  } catch (error) {
    console.error("Delete account error:", error);
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });
  }
}
