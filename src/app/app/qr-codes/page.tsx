import { auth } from "@/lib/auth/auth";
import { getUserPlan } from "@/lib/plans/enforcement";
import { QrManager } from "@/components/dashboard/qr-manager";

export default async function QrCodesPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const plan = await getUserPlan(session.user.id);
  return <QrManager userPlan={plan} />;
}
