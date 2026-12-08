# ---- build the SPA ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# ---- serve it, proxying auth/API calls so the browser stays on one origin ----
FROM nginx:1.27-alpine
# The official entrypoint runs envsubst on /etc/nginx/templates; ensure it exists.
RUN apk add --no-cache gettext
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

# Overridden by the App Service app setting (AUTH_SERVER_URL).
ENV AUTH_SERVER_URL=http://localhost:9000
# `secure` keeps the session cookie Secure (production). Use `nosecure` only for
# local HTTP testing (docker run ... -e COOKIE_SECURE_FLAG=nosecure).
ENV COOKIE_SECURE_FLAG=secure

EXPOSE 80
