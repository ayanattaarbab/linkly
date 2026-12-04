import { auth } from "@/lib/auth/auth";
import { SettingsClient } from "@/components/dashboard/settings-client";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";
import { UserDoc } from "@/types";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const db = await getDatabase();
  const user = await db.collection<UserDoc>("users").findOne({
    _id: new ObjectId(session.user.id),
  });

  return (
    <SettingsClient
      user={{
        id: session.user.id,
        name: session.user.name,
        email: session.user.email || "",
        authProvider: user?.authProvider || (user?.passwordHash ? "credentials" : undefined),
      }}
    />
  );
}
