# syntax=docker/dockerfile:1
FROM node:22-alpine AS base
WORKDIR /usr/src/app

FROM base AS deps
RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=package-lock.json,target=package-lock.json \
    --mount=type=cache,target=/root/.npm \
    npm ci

FROM deps AS build
COPY . .
RUN npm run build

FROM base AS final
ENV NODE_ENV=production
# Billeder fra Add Event-formularen må være op til 10 MB (adapter-node tillader 512 KB som standard)
ENV BODY_SIZE_LIMIT=12M
USER node
COPY package.json .
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/build ./build
EXPOSE 3000
CMD ["node", "build"]