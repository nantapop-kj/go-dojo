# ---------- dev
FROM node:26.13.1-alpine AS dev

WORKDIR /app

COPY client/package*.json ./

RUN npm ci

EXPOSE 3000

CMD ["sleep", "infinity"]

# ---------- production
FROM dev AS production

RUN npm run build && chown -R node:node /app

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD wget -qO- http://127.0.0.1:3000/ >/dev/null || exit 1

CMD ["npm", "run", "preview"]
