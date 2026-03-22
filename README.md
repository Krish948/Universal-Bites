# Universal Bites

Universal Bites is a full-stack canteen ordering app built with React, TypeScript, and Supabase.
It supports separate student and admin experiences, approval-based access control, order tracking,
feedback, and analytics.

## Features

- Student flow: register, login, browse menu, filter/search items, manage cart, place orders, track progress, view order history, and submit feedback.
- Admin flow: view registered users, approve/reject users, process orders, manage menu data, review feedback, and monitor dashboard/reporting metrics.
- Authentication and persistence powered by Supabase (profiles, orders, wallet, settings, feedback, and menu).
- One-time localStorage backfill to Supabase during migration rollout.
- Type-safe frontend architecture with strict TypeScript.

## Tech Stack

- React 18
- TypeScript 5 (strict)
- Vite 5
- Tailwind CSS + shadcn/ui
- Framer Motion
- Recharts
- Supabase
- Vitest + Playwright setup
- Bun

## Project Structure

```text
universal-bites-main/
   src/
      components/
         ui/
      context/
         AppContext.tsx
      data/
         menuData.ts
      integrations/
         supabase/
      lib/
         supabaseDataSync.ts
         supabaseMenuSync.ts
      pages/
         LoginPage.tsx
         MenuPage.tsx
         CartPage.tsx
         OrdersPage.tsx
         OrderHistoryPage.tsx
         FeedbackPage.tsx
         admin/
      App.tsx
      main.tsx
   supabase/
      migrations/
```

## Prerequisites

- Node.js 18+
- Bun
- Supabase project

## Local Setup

1. Install dependencies:

```bash
bun install
```

2. Copy environment template and set values:

```bash
cp .env.example .env.local
```

Environment variables:

```env
VITE_SUPABASE_PROJECT_ID=your_supabase_project_id
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
VITE_ADMIN_EMAIL=admin@example.com
```

3. Run Supabase migrations (SQL editor or CLI `supabase db push`):

- [supabase/migrations/20260321_auth_profiles.sql](supabase/migrations/20260321_auth_profiles.sql)
- [supabase/migrations/20260321_app_data_persistence.sql](supabase/migrations/20260321_app_data_persistence.sql)
- [supabase/migrations/20260321070000_menu_items.sql](supabase/migrations/20260321070000_menu_items.sql)
- [supabase/migrations/20260321070100_seed_menu_items.sql](supabase/migrations/20260321070100_seed_menu_items.sql)

4. Start the app:

```bash
bun run dev
```

Open `http://localhost:8080` (or the next free Vite port).

## Auth Behavior

- Registration accepts any valid email format.
- New users are created as `student` and set to `pending` until approved by admin.
- Approved users can sign in.
- Rejected users are blocked from login.
- The admin seed identity is controlled through `VITE_ADMIN_EMAIL` and matching migration logic.

## Available Scripts

- `bun run dev` - start development server
- `bun run build` - run type-check and production build
- `bun run preview` - preview production build
- `bun run lint` - run ESLint
- `bun run type-check` - run TypeScript checks
- `bun run test` - run test suite
- `bun run test:watch` - run tests in watch mode

## Routes

- `/login`
- `/menu`
- `/cart`
- `/orders`
- `/orders/history`
- `/feedback`
- `/admin/dashboard`
- `/admin/menu`
- `/admin/orders`
- `/admin/feedback`
- `/admin/reports`

## Data and Persistence Notes

- Global app state is managed in `src/context/AppContext.tsx`.
- Data is written to Supabase and legacy localStorage keys during migration support.
- Menu data is loaded from `public.menu_items` and auto-seeded from static menu data if empty.

## Deploy

Build:

```bash
bun run build
```

Deploy the `dist/` folder to your static hosting provider.

## GitHub Safety Checklist

- Keep `.env` and `.env.local` out of version control.
- Commit `.env.example` only.
- Never commit Supabase service-role keys or private tokens.
- If credentials were ever committed, rotate them before sharing the repo publicly.

## License

This project is licensed under the Apache-2.0 License. See [LICENSE](LICENSE).
