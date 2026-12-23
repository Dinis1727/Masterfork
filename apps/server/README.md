# Masterfork Server

This directory contains the Express data service and Prisma tooling used by the MasterFork order and training flows.

## Setup

1. Install dependencies

   ```bash
   pnpm install
   ```

2. Configure `apps/server/.env` with `DATABASE_URL`, `SHADOW_DATABASE_URL`, `PORT`, `JWT_SECRET` (the same value as in `apps/backend/.env`) and `ADMIN_API_KEY` (at least 32 characters, sent in the `X-Admin-Key` header to read `/admin/*` and `GET /training`; without it those routes stay closed). The service only accepts connections from the same machine; set `HOST` to change that, and keep the port closed to the internet

   If the backend runs behind a proxy, set `TRUST_PROXY` in `apps/backend/.env` to the number of proxies in front of it (usually `1`). Otherwise every customer shares the same request limit

3. Generate Prisma Client

   ```bash
   pnpm run prisma:generate
   ```

4. Run database migrations

   ```bash
   pnpm run prisma:migrate
   ```

5. Seed sample data if needed

   ```bash
   pnpm run prisma:seed
   ```

6. Start the service in watch mode

   ```bash
   pnpm run dev
   ```

The local service runs on port `3002` by default. The PostgreSQL connection is configured through `DATABASE_URL` and `SHADOW_DATABASE_URL` in `.env`.
