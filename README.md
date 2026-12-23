# Masterfork
Digital platform for MasterFork, combining an institutional website with commercial and operational flows for hospitality and restaurant businesses. The project presents the brand's services, training offer and MasterBeer catalogue while also supporting authentication, enquiries/orders and training registrations. The stack is organized as a pnpm monorepo with Next.js on the frontend and Express/Prisma services on the backend.

## Repository structure
- `apps/frontend/`: Next.js 14 / React 18 website for the public-facing experience, including the home page, services, training, contacts, shop, authentication and profile/order flows.
- `apps/backend/`: Express API/BFF running on `http://localhost:3001`, responsible for authentication, public submissions and proxying admin/order requests to the data service.
- `apps/server/`: Express + Prisma service running on `http://localhost:3002`, backed by PostgreSQL and handling orders, training records and admin data access.

## Install dependencies
1. From the repository root, run `pnpm install`.

## Run the frontend website
1. `pnpm dev:frontend`
2. Open http://localhost:3000

## Run the backend API
1. `pnpm dev:backend`
2. API available at http://localhost:3001

## Run the order and training service
1. Generate Prisma client if needed: `pnpm --filter masterfork-server run prisma:generate`
2. Run migrations: `pnpm --filter masterfork-server run prisma:migrate`
3. Optional seed: `pnpm --filter masterfork-server run prisma:seed`
4. Start the service: `pnpm dev:server`
5. Service available at http://localhost:3002

## Quality checks
1. `pnpm lint`
2. `pnpm test`
3. `pnpm build`