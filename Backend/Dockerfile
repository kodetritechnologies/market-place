# syntax=docker/dockerfile:1.7

FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
COPY Backend/package.json ./Backend/package.json
COPY Frontend/package.json ./Frontend/package.json
COPY Admin/package.json ./Admin/package.json

RUN npm ci --workspace=@sarthak/backend --include-workspace-root

FROM deps AS builder
COPY Backend/tsconfig.json ./Backend/tsconfig.json
COPY Backend/src ./Backend/src
RUN npm run build --workspace=Backend

FROM node:22-alpine AS runner
WORKDIR /app/Backend

ENV NODE_ENV=production
ENV PORT=4000

COPY package.json package-lock.json /app/
COPY Backend/package.json /app/Backend/package.json
COPY Frontend/package.json /app/Frontend/package.json
COPY Admin/package.json /app/Admin/package.json

RUN cd /app && npm ci --omit=dev --workspace=@sarthak/backend --include-workspace-root --ignore-scripts && npm cache clean --force

COPY --from=builder /app/Backend/dist ./dist
COPY Backend/uploads/public ./uploads/public

RUN mkdir -p ./uploads/private && chown -R node:node /app
USER node

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4000) + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/server.js"]
