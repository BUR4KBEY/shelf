# shelf in one container, no Cloudflare account: the Worker (src/) runs on Bun with its data in /data.
# Build from worker/: `docker build -t shelf .`. See the README, "Self-host with Docker".

# The dashboard, built into src/dashboard.html. Platform-independent output, so it builds on the host's own arch.
FROM --platform=$BUILDPLATFORM node:26-slim@sha256:abe7e5a82b61a8ef67b315b85497c9e65173387ccf2f4a029248184b8e020be5 AS dashboard
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# pnpm only if its tarball matches packageManager's sha512: npm install alone ignores that hash.
# shortcut: its native binary (@pnpm/exe.<platform>) is pinned by version only, checked against the registry's own hash.
RUN pm=$(node -p 'require("./package.json").packageManager') && tgz=$(npm pack --silent "${pm%%+*}") \
  && echo "${pm#*+sha512.}  $tgz" | sha512sum -c - && npm install -g "./$tgz" && rm "$tgz" \
  && pnpm install --frozen-lockfile
COPY . .
# Settings → About shows the version and commit; the image has no .git, so CI passes them in.
ARG COMMIT
ARG VERSION
RUN WORKERS_CI_COMMIT_SHA=$COMMIT SHELF_VERSION=$VERSION pnpm run build

# The server and everything it imports as one JS file.
FROM --platform=$BUILDPLATFORM oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS bundle
WORKDIR /app
COPY --from=dashboard /app ./
RUN bun selfhost/build.ts

FROM oven/bun:1.5.0-slim@sha256:87bb0c95059d336a4f0eeb75385e4035a6027e7323ac0d91587c2fa83e44123d
WORKDIR /app
COPY --from=bundle /app/selfhost/dist/server.js /app/selfhost/health.ts ./
RUN mkdir /data && chown bun:bun /data
USER bun
ENV NODE_ENV=production SHELF_DATA=/data PORT=8080
VOLUME /data
EXPOSE 8080
# `docker ps` shows healthy once the server answers and /data and the database work; the check's log says which failed.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD ["bun", "health.ts"]
CMD ["bun", "server.js"]
