# ---------- dev
FROM node:26.13.1-alpine AS dev

WORKDIR /app

COPY server/package*.json ./

RUN npm ci

EXPOSE 3001

CMD ["sleep", "infinity"]

# ---------- build
FROM dev AS build
RUN npm run build

# ---------- production
FROM node:26.13.1-alpine AS production

WORKDIR /app

COPY server/package*.json ./

RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist

RUN mkdir -p /app/data && chown -R node:node /app/data

USER node

VOLUME ["/app/data"]

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://127.0.0.1:3001/api/health >/dev/null || exit 1

CMD ["node", "dist/index.js"]