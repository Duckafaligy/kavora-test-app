# kavora-test-app

A tiny sample app for testing Kavora's GitHub linking. Not a real product.

It is a small notes API built with Next.js. Notes live in memory and are gone after a restart.

| Route | Who can call it |
|---|---|
| `GET /api/health` | Anyone |
| `GET /api/notes` | A signed-in user, own notes only |
| `POST /api/notes` | A signed-in user |
| `GET /api/notes/[id]` | A signed-in user, own notes only |

There is no sign-in page. The notes routes refuse every request unless the server has a `SESSION_SECRET` of at least 32 characters and the request carries a token signed with it (see `lib/auth.ts`).

```
npm install
npm run dev
npm test
```

<!-- Kavora live E2E check test, Dec 25 2026; retrigger 2026-12-26 01:57  -->

Kavora PR scan test, December 29, 2026: no change to the app.
