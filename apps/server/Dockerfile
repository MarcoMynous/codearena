FROM node:22-alpine
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@12.6.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY packages ./packages
COPY apps/server ./apps/server

RUN pnpm install --frozen-lockfile --filter @codearena/server...

ENV NODE_ENV=production
ENV PORT=4001
EXPOSE 4001

CMD ["pnpm", "--filter", "@codearena/server", "start"]
