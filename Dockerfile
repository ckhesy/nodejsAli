# ---- Build stage ----
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies (include dev deps for build)
COPY package.json package-lock.json* ./
RUN npm ci || npm install

# Copy sources and build frontend
COPY webpack.config.js ./webpack.config.js
COPY src ./src
RUN npm run build

# ---- Runtime stage ----
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

# Install production deps only
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev

# Copy server and built assets
COPY app.js ./app.js
COPY src/server ./src/server
COPY --from=builder /app/public ./public

# Optional: install curl for healthcheck
RUN apk add --no-cache curl

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD curl -fsS http://localhost:3000/ || exit 1

CMD ["node", "app.js"]


