# syntax=docker/dockerfile:1

# ---- Stage 1: build React frontend ----
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# ---- Stage 2: build NestJS backend ----
FROM node:20-alpine AS backend-build
RUN apk add --no-cache openssl
WORKDIR /app/backend
COPY nestjs-backend/package*.json ./
RUN npm install --no-audit --no-fund
COPY nestjs-backend/ ./
RUN npx prisma generate && npm run build && npm run seed:build
RUN npm prune --omit=dev

# ---- Stage 3: runtime ----
FROM node:20-alpine AS runtime
RUN apk add --no-cache openssl
ENV NODE_ENV=production
WORKDIR /app/backend
COPY --from=backend-build /app/backend/node_modules ./node_modules
COPY --from=backend-build /app/backend/dist ./dist
COPY --from=backend-build /app/backend/dist-seed ./dist-seed
COPY --from=backend-build /app/backend/prisma ./prisma
COPY --from=backend-build /app/backend/package.json ./package.json
# main.ts serves ../../frontend/dist relative to backend/dist
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist
USER node
EXPOSE 3000
# Render injects PORT; app reads process.env.PORT
CMD ["npm", "run", "start:docker"]
