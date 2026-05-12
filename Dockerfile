FROM oven/bun:1 AS base
WORKDIR /app
ENV NODE_ENV="production"

FROM base AS build
COPY package.json bun.lock ./
COPY web/package.json web/bun.lock ./web/
RUN bun install
WORKDIR /app/web
RUN bun install
WORKDIR /app
COPY . .
RUN bun run build

FROM oven/bun:1 AS release
WORKDIR /app
COPY --from=build /app/server/dist ./server/dist
COPY --from=build /app/web/dist ./web/dist
COPY package.json bun.lock ./
RUN bun install --production --ignore-scripts
EXPOSE 3000
CMD ["bun", "run", "start"]