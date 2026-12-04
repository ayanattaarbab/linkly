import { NextRequest, NextResponse } from "next/server";
import { checkSlugSchema } from "@/lib/validations/link";
import { isSlugAvailable } from "@/lib/links/service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug") || "";

    const parsed = checkSlugSchema.safeParse({ slug });
    if (!parsed.success) {
      return NextResponse.json(
        { available: false, error: parsed.error.errors[0]?.message },
        { status: 400 }
      );
    }

    const available = await isSlugAvailable(parsed.data.slug);
    return NextResponse.json({ available, slug: parsed.data.slug });
  } catch (error) {
    console.error("Check slug error:", error);
    return NextResponse.json({ available: false, error: "Server error" }, { status: 500 });
  }
}
