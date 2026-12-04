import { auth } from "@/lib/auth/auth";
import { notFound } from "next/navigation";
import { getLinkById } from "@/lib/links/service";
import { getAggregatedAnalytics } from "@/lib/links/analytics";
import { LinkDetailClient } from "@/components/dashboard/link-detail-client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function LinkDetailPage({ params }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const { id } = await params;
  const link = await getLinkById(id, session.user.id);

  if (!link) {
    notFound();
  }

  const analytics = await getAggregatedAnalytics({
    linkId: link._id,
    days: 30,
  });

  return (
    <LinkDetailClient
      link={{
        _id: link._id!.toString(),
        shortCode: link.shortCode,
        destinationUrl: link.destinationUrl,
        title: link.title,
        description: link.description,
        clicks: link.clicks || 0,
        status: link.status || "active",
        createdAt: link.createdAt.toISOString(),
        expiresAt: link.expiresAt ? link.expiresAt.toISOString() : null,
      }}
      analytics={analytics}
    />
  );
}
