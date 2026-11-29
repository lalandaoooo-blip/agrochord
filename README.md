# Agrochord

Mobile-first marketplace for investing in real agricultural assets (livestock, crops, and seeds), built as a `pnpm` + Turborepo monorepo.

## Monorepo Structure

- `apps/api`: NestJS backend with PostgreSQL and Prisma
- `apps/mobile`: Expo Managed Workflow + Expo Router mobile app
- `apps/web`: Consumer and B2B web marketplace (planned)
- `apps/dashboard`: Internal admin and farm operations portal (planned)
- `apps/landing`: Marketing landing site (planned)
- `packages/types`: Shared TypeScript domain types and Naira/kobo helpers
- `packages/validators`: Shared Zod validation schemas
- `packages/design-tokens`: Shared color, typography, and spacing tokens
- `packages/api-client`: Typed HTTP client
- `packages/tsconfig`: Shared TypeScript presets

## Quick Start

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm db:generate
pnpm dev:api
pnpm dev:mobile
```
