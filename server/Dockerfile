# ---- Server Dockerfile ----
FROM node:20-alpine

# Install curl for healthcheck (alpine minimal image)
RUN apk add --no-cache curl

WORKDIR /app

# Install deps first (layer caching — only re-runs if package.json changes)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy application code
COPY src ./src

# Healthcheck — hits /api/health every 30s
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -f http://localhost:5000/api/health || exit 1

EXPOSE 5000

CMD ["node", "src/server.js"]