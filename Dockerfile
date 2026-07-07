FROM node:20-alpine AS base

RUN npm install -g pnpm

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/ apps/
COPY packages/ packages/
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app .
RUN pnpm build

FROM base AS runner
WORKDIR /app
COPY --from=builder /app .
EXPOSE 4317 3000
CMD ["pnpm", "tokenpilot", "serve"]
