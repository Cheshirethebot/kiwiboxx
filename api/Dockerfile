# Our dates API. Runs anywhere with Docker: needs DATABASE_URL (Postgres) and a folder for photos.
FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY src ./src
COPY migrations ./migrations
COPY dates.json ./
ENV PHOTO_DIR=/data/photos PORT=3300
RUN mkdir -p /data/photos && chown node:node /data/photos
USER node
EXPOSE 3300
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://127.0.0.1:3300/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.ts"]
