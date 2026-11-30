# ---- Build Stage ----
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json bun.lock ./
RUN npm install --legacy-peer-deps

COPY . .
RUN npm run build

# ---- Production Stage ----
FROM node:20-alpine AS production
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY package.json bun.lock ./
RUN npm install --legacy-peer-deps --omit=dev

# Copy built frontend and server source
COPY --from=builder /app/dist ./dist
COPY server.ts ./
COPY tsconfig.json ./

# Ensure data directory exists
RUN mkdir -p /app/data

EXPOSE 3000

# Use tsx to run TypeScript server directly
RUN npm install -g tsx

CMD ["tsx", "server.ts"]
