FROM node:24-alpine AS base
RUN apk add --no-cache openssl \
  && corepack enable \
  && corepack prepare pnpm@10.33.0 --activate
WORKDIR /app

FROM base AS deps
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml .npmrc ./
COPY packages/tsconfig/package.json ./packages/tsconfig/
COPY packages/types/package.json ./packages/types/
COPY packages/validators/package.json ./packages/validators/
COPY apps/api/package.json ./apps/api/
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY packages/tsconfig ./packages/tsconfig
COPY packages/types ./packages/types
COPY packages/validators ./packages/validators
COPY apps/api ./apps/api
RUN pnpm --filter @agrochord/types build \
  && pnpm --filter @agrochord/validators build \
  && pnpm --filter @agrochord/api prisma:generate \
  && pnpm --filter @agrochord/api build \
  && pnpm --filter @agrochord/api deploy --legacy --prod /prod/api \
  && pnpm --filter @agrochord/api exec prisma generate --schema=/prod/api/prisma/schema.prisma

FROM node:24-alpine AS runner
RUN apk add --no-cache openssl
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
COPY --from=build /prod/api/node_modules ./node_modules
COPY --from=build /prod/api/package.json ./package.json
COPY --from=build /prod/api/prisma ./prisma
COPY --from=build /app/apps/api/dist ./dist
EXPOSE 8080
CMD ["node", "dist/main.js"]
