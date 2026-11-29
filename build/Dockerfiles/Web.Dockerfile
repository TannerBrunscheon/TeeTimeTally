FROM node:22-alpine AS build
WORKDIR /app

COPY TeeTimeTally.Web/package*.json ./
RUN npm ci

COPY TeeTimeTally.Web/. ./

# Build-time Vite configuration (passed automatically by Railway or docker-compose)
ARG VITE_API_URL
ARG VITE_AUTH0_DOMAIN
ARG VITE_AUTH0_CLIENT_ID
ARG VITE_AUTH0_AUDIENCE
ENV VITE_API_URL=$VITE_API_URL \
    VITE_AUTH0_DOMAIN=$VITE_AUTH0_DOMAIN \
    VITE_AUTH0_CLIENT_ID=$VITE_AUTH0_CLIENT_ID \
    VITE_AUTH0_AUDIENCE=$VITE_AUTH0_AUDIENCE

RUN npm run build

FROM caddy:2-alpine AS final
COPY build/Dockerfiles/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
EXPOSE 8080
