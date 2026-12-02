# Build context is the pnpm workspace root: web/
FROM node:24.21-alpine AS build
RUN corepack enable
WORKDIR /repo
ENV CI=true

COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/ui/package.json packages/ui/
COPY packages/studio/package.json packages/studio/
COPY apps/website/package.json apps/website/
COPY apps/club-app/package.json apps/club-app/
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm --filter @furria/club-app build
RUN node apps/club-app/deploy/allow-import-map.mjs apps/club-app/dist/index.html \
      deploy/security-headers.conf apps/club-app/security-headers.conf
RUN find apps/club-app/dist -type f ! -name config.js \
      \( -name '*.js' -o -name '*.mjs' -o -name '*.css' -o -name '*.html' -o -name '*.svg' -o -name '*.webmanifest' \) \
      -exec gzip -9 -k {} +

FROM nginx:1.27-alpine AS runtime
ENV API_UPSTREAM=api:8080
ENV ANDROID_PACKAGE_NAME=de.furria.club
ENV ANDROID_CERT_FINGERPRINTS=
COPY --from=build /repo/apps/club-app/dist /usr/share/nginx/html
COPY apps/club-app/deploy/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /repo/apps/club-app/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --chmod=0755 apps/club-app/deploy/40-runtime-config.sh /docker-entrypoint.d/40-runtime-config.sh
COPY --chmod=0755 deploy/41-android-asset-links.sh /docker-entrypoint.d/41-android-asset-links.sh
EXPOSE 80
