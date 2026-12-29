# syntax=docker/dockerfile:1.7

FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
COPY Backend/package.json ./Backend/package.json
COPY Frontend/package.json ./Frontend/package.json
COPY Admin/package.json ./Admin/package.json

RUN npm ci --workspace=@sarthak/frontend --include-workspace-root

FROM deps AS builder
ARG NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
ARG NEXT_PUBLIC_API_ORIGIN=http://localhost:4000
ARG NEXT_PUBLIC_ADMIN_URL=/admin
ARG ADMIN_INTERNAL_URL=http://admin:3001

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_ORIGIN=$NEXT_PUBLIC_API_ORIGIN
ENV NEXT_PUBLIC_ADMIN_URL=$NEXT_PUBLIC_ADMIN_URL
ENV ADMIN_INTERNAL_URL=$ADMIN_INTERNAL_URL
ENV NEXT_TELEMETRY_DISABLED=1

COPY Frontend/ ./Frontend/
RUN npm run build --workspace=Frontend

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=builder /app/Frontend/.next/standalone ./
COPY --from=builder /app/Frontend/.next/static ./Frontend/.next/static
COPY --from=builder /app/Frontend/public ./Frontend/public

RUN chown -R node:node /app
USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "Frontend/server.js"]
