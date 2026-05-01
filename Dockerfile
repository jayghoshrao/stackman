# Update the digest intentionally when you want a Node.js upgrade. Get the current digest with:
# ```bash
# docker inspect node:22-bookworm-slim --format '{{index .RepoDigests 0}}'
# ```

# Stage 1 — builder
FROM node:22-bookworm-slim@sha256:d415caac2f1f77b98caaf9415c5f807e14bc8d7bdea62561ea2fef4fbd08a73c AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci
RUN npm audit --audit-level=high

COPY . .
RUN npm run build

# Stage 2 — runtime
FROM node:22-bookworm-slim@sha256:d415caac2f1f77b98caaf9415c5f807e14bc8d7bdea62561ea2fef4fbd08a73c AS runtime

WORKDIR /app

RUN addgroup --system app && adduser --system --ingroup app --no-create-home app

# Install bash, debianutils (run-parts), ca-certificates, curl, then Docker CLI
RUN apt-get update && apt-get install -y \
    bash \
    debianutils \
    ca-certificates \
    curl \
    gnupg \
    lsb-release \
    && install -m 0755 -d /etc/apt/keyrings \
    && curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc \
    && chmod a+r /etc/apt/keyrings/docker.asc \
    && echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian $(lsb_release -cs) stable" \
       > /etc/apt/sources.list.d/docker.list \
    && apt-get update \
    && apt-get install -y docker-ce-cli docker-compose-plugin \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/server ./server

RUN npm ci --omit=dev && chown -R app:app /app

# Add app user to docker group so it can access the mounted socket.
# DOCKER_GID must match the host's docker group GID (check with: getent group docker).
ARG DOCKER_GID=966
RUN addgroup --gid ${DOCKER_GID} docker 2>/dev/null || true \
    && adduser app docker

USER app

EXPOSE 3001

ENV NODE_ENV=production
ENV PORT=3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:3001/health || exit 1

CMD ["node_modules/.bin/tsx", "server/index.ts"]
