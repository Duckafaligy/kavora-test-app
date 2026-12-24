import { randomBytes } from "node:crypto";
import { beforeEach, expect, test, vi } from "vitest";
import { GET as getNote } from "@/app/api/notes/[id]/route";
import { GET, POST } from "@/app/api/notes/route";
import { createToken } from "@/lib/auth";

const secret = randomBytes(32).toString("hex");
const inAnHour = () => Date.now() + 3_600_000;

function call(token?: string, body?: unknown) {
  return new Request("http://localhost/api/notes", {
    method: body ? "POST" : "GET",
    headers: token ? { authorization: `Bearer ${token}` } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
}

beforeEach(() => {
  vi.stubEnv("SESSION_SECRET", secret);
});

test("only the owner can read a note", async () => {
  const first = createToken("first", inAnHour(), secret);
  const second = createToken("second", inAnHour(), secret);

  const created = await POST(call(first, { title: "Milk" }));
  expect(created.status).toBe(201);
  const { note } = await created.json();
  const params = Promise.resolve({ id: note.id });

  expect((await getNote(call(first), { params })).status).toBe(200);
  expect((await getNote(call(second), { params })).status).toBe(404);
  expect((await getNote(call(), { params })).status).toBe(401);
  expect(await (await GET(call(second))).json()).toEqual({ notes: [] });
});

test("a missing, expired, changed or wrongly signed token is refused", async () => {
  const good = createToken("first", inAnHour(), secret);
  const signature = good.split(".")[2];
  const refused = [
    undefined,
    createToken("first", Date.now() - 1, secret),
    createToken("first", Number.NaN, secret),
    createToken("first", inAnHour(), randomBytes(32).toString("hex")),
    `${createToken("second", inAnHour(), secret).split(".").slice(0, 2).join(".")}.${signature}`,
    `${good}.more`,
  ];
  for (const token of refused) expect((await GET(call(token))).status).toBe(401);
  expect((await GET(call(good))).status).toBe(200);
});

test("nobody gets in when the server has no proper secret", async () => {
  for (const weak of ["", "short"]) {
    vi.stubEnv("SESSION_SECRET", weak);
    expect((await GET(call(createToken("first", inAnHour(), weak)))).status).toBe(401);
  }
});

test("a note without a title is refused", async () => {
  const token = createToken("third", inAnHour(), secret);
  expect((await POST(call(token, { title: " " }))).status).toBe(400);
});
