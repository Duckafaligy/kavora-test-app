import { randomUUID } from "node:crypto";
import { z } from "zod";

export const noteInput = z.object({
  title: z.string().trim().min(1).max(100),
  body: z.string().max(2000).default(""),
});

export type Note = z.infer<typeof noteInput> & { id: string; ownerId: string };

const MAX_NOTES_PER_USER = 50;
const notes = new Map<string, Note>();

export function listNotes(ownerId: string) {
  return [...notes.values()].filter((note) => note.ownerId === ownerId);
}

/** Someone else's note looks the same as one that doesn't exist. */
export function findNote(id: string, ownerId: string) {
  const note = notes.get(id);
  return note?.ownerId === ownerId ? note : null;
}

/** Returns null when the user already has the most notes allowed. */
export function addNote(ownerId: string, input: z.infer<typeof noteInput>) {
  if (listNotes(ownerId).length >= MAX_NOTES_PER_USER) return null;
  const note: Note = { ...input, id: randomUUID(), ownerId };
  notes.set(note.id, note);
  return note;
}
