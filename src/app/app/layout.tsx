import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { getUserPlan } from "@/lib/plans/enforcement";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const currentPlan = await getUserPlan(session.user.id);

  const user = {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    plan: currentPlan,
  };

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
