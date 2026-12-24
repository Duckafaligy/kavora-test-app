import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { findNote } from "@/lib/notes";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: "Sign in first" }, { status: 401 });

  const note = findNote((await params).id, userId);
  if (!note) return NextResponse.json({ error: "Note not found" }, { status: 404 });
  return NextResponse.json({ note });
}
