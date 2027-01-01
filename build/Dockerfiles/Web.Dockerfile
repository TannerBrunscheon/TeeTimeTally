FROM node:26-alpine AS build
WORKDIR /app

COPY TeeTimeTally.Web/package*.json ./
RUN npm ci

COPY TeeTimeTally.Web/. ./

# Build-time Vite configuration (passed automatically by Railway or docker-compose)
ARG VITE_API_URL
ARG VITE_AUTH0_DOMAIN
ARG VITE_AUTH0_CLIENT_ID
ARG VITE_AUTH0_AUDIENCE
ARG RAILWAY_GIT_COMMIT_SHA=local
ENV VITE_API_URL=$VITE_API_URL \
    VITE_AUTH0_DOMAIN=$VITE_AUTH0_DOMAIN \
    VITE_AUTH0_CLIENT_ID=$VITE_AUTH0_CLIENT_ID \
    VITE_AUTH0_AUDIENCE=$VITE_AUTH0_AUDIENCE

RUN npm run build
RUN RAILWAY_GIT_COMMIT_SHA="$RAILWAY_GIT_COMMIT_SHA" node -e 'require("node:fs").writeFileSync("dist/version.json", JSON.stringify({ commitSha: process.env.RAILWAY_GIT_COMMIT_SHA || "local" }) + "\n")'

FROM caddy:2-alpine AS final
COPY build/Dockerfiles/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
EXPOSE 8080
