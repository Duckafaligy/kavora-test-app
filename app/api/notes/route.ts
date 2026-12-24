import { NextResponse } from "next/server";
import { getUserId } from "@/lib/auth";
import { addNote, listNotes, noteInput } from "@/lib/notes";

export async function GET(request: Request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: "Sign in first" }, { status: 401 });

  return NextResponse.json({ notes: listNotes(userId) });
}

export async function POST(request: Request) {
  const userId = getUserId(request);
  if (!userId) return NextResponse.json({ error: "Sign in first" }, { status: 401 });

  const input = noteInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "A note needs a title" }, { status: 400 });

  const note = addNote(userId, input.data);
  if (!note) return NextResponse.json({ error: "You have too many notes" }, { status: 409 });
  return NextResponse.json({ note }, { status: 201 });
}
