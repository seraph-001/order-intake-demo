# Order Intake Demo

Studio 206 portfolio demo: email & PDF purchase orders -> approvable draft orders.
See docs/SPEC.md. Build prompts in docs/prompts/.

## Local development

Requires Node 22.

```bash
npm install
cp .env.example .env.local   # fill in Supabase URL + anon key, and the demo account
npm run dev
```

`DEMO_EMAIL` / `DEMO_PASSWORD` must match a confirmed user in the Supabase project (Auth > Users). They are read only on the server by the "Use demo login" action.

Checks (same as CI): `npx vitest run && npm run lint && npm run build`
