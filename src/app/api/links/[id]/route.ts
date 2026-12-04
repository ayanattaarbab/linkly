import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { getLinkById, updateLink, deleteLink } from "@/lib/links/service";
import { updateLinkSchema } from "@/lib/validations/link";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const link = await getLinkById(id, session.user.id);

    if (!link) {
      return NextResponse.json({ error: "Link not found" }, { status: 404 });
    }

    return NextResponse.json({ link });
  } catch (error) {
    console.error("GET /api/links/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch link details" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const json = await req.json();
    const parsed = updateLinkSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const updated = await updateLink(id, session.user.id, {
      ...parsed.data,
      status: json.status,
    });

    if (!updated) {
      return NextResponse.json({ error: "Link not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json({ link: updated });
  } catch (error) {
    console.error("PATCH /api/links/[id] error:", error);
    return NextResponse.json({ error: "Failed to update link" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const success = await deleteLink(id, session.user.id);

    if (!success) {
      return NextResponse.json({ error: "Link not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Link deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/links/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete link" }, { status: 500 });
  }
}
