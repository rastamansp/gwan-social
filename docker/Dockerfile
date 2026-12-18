# syntax=docker/dockerfile:1
# Build da app web (Vite) do monorepo npm workspaces.

FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/web/package.json ./apps/web/
RUN npm ci
# Lockfile gerado noutra OS pode omitir binários opcionais no Linux (npm#4828).
RUN npm install \
  @rollup/rollup-linux-x64-gnu@4.59.0 \
  lightningcss-linux-x64-gnu@1.32.0 \
  @tailwindcss/oxide-linux-x64-gnu@4.2.2 \
  --workspace=web --no-save

FROM deps AS build
COPY apps/web ./apps/web
WORKDIR /app/apps/web
# URL base completa até `/api/v1` (alinhado à API Nest em dev: `http://localhost:4000/api/v1`).
ARG VITE_API_URL=http://localhost:4000/api/v1
ARG VITE_APP_NAME=Gwan Social
ARG VITE_APP_VERSION=0.0.0
ENV VITE_API_URL=$VITE_API_URL \
    VITE_APP_NAME=$VITE_APP_NAME \
    VITE_APP_VERSION=$VITE_APP_VERSION
RUN npm run build

FROM nginx:1.27-alpine AS production
# Template: o entrypoint do nginx gera conf.d/default.conf com envsubst no start.
# SOCIAL_API_UPSTREAM = API alcançável pela rede Docker, para as metas por post/perfil
# servidas aos robôs de pré-visualização (sem API, o robô recebe a prévia genérica).
ENV SOCIAL_API_UPSTREAM=http://gwan-social-api:4000
COPY docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
