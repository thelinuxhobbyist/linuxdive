# LinuxDive

Pathway and roadmap platform for Linux and infrastructure careers.

LinuxDive helps people answer: what should I learn next, why it matters, what to build, and where that learning can lead.

It is **not** a documentation site, course platform, or chatbot. It curates pathways and points to the best external resources.

## Stack

- **API:** Cloudflare Workers + Hono + D1
- **Web:** React + Vite + TanStack Router + Tailwind CSS
- **Shared:** TypeScript types (`@linuxdive/shared`)

## Monorepo

```
apps/api       Worker API + D1 migrations
apps/web       Public SPA
packages/shared  Shared types
```

## Setup

```bash
npm install
cp apps/api/.dev.vars.example apps/api/.dev.vars
# edit ADMIN_SESSION_SECRET
npm run db:migrate:local
npm run db:seed:local
npm run dev
```

- Web: http://localhost:5173
- API: http://localhost:8787
- Admin: http://localhost:5173/admin/login (first visit: set password for `publish.linux@gmail.com`)

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | API + web locally |
| `npm run build` | Build shared, web, and api |
| `npm run db:migrate:local` | Apply D1 migrations locally |
| `npm run db:seed:local` | Seed sample pathways locally |
| `npm run db:migrate:remote` | Apply migrations to remote D1 |
| `npm run db:seed:remote` | Seed sample pathways on remote D1 |
| `npm run cf-typegen` | Regenerate Worker `Env` types |

## Product focus

Everything revolves around **pathways** — ordered roadmaps of skills and milestones, with projects, curated resources, and related pathways. Resources belong to the pathway as a whole (not to individual roadmap steps): the roadmap answers *what to learn next*; the resources section answers *where to learn it*.

**Onboarding** (`/onboarding`) asks for experience, interests, and known technologies (catalog autocomplete), then recommends pathways by scoring published pathway data—no invented roadmaps.

**Accounts** (`/register`, `/login`, `/account`) are for learners and are separate from CMS admins. Signed-in users sync roadmap progress to D1; guests still keep progress in the browser, and local progress is merged into the account on sign-in.

**Resources** can be either a direct external link, or a LinuxDive details page (`/resources/:slug`) when a body is provided. Details pages may optionally still link out.

**Assist** (`/assist`, and on pathway pages) recommends the next skills from published pathway data. Workers AI may phrase the answer or map free text to catalog technologies, but it never invents roadmaps or skills.

**Admin** (`/admin`) uses email + password accounts. The root admin is `publish.linux@gmail.com` (first visit sets the password). Root can invite other admins with a temporary password (forced change on first login), revoke access, or delete them. Any admin can manage **Learners** (`/admin/learners`): list registered accounts, inspect synced pathway progress, clear progress, or delete an account. Set `ADMIN_SESSION_SECRET` in `apps/api/.dev.vars` locally, or via `wrangler secret put` for production.
