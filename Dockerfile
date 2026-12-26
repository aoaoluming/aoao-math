FROM node:24-alpine AS website
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --include=dev --ignore-scripts --no-fund --no-audit
COPY index.html ./
COPY scripts/browser-build.mjs ./scripts/
COPY src/ ./src/
RUN node scripts/browser-build.mjs /site

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8088 AOAO_DATA=/data
RUN mkdir -p /data && touch /data/.volume && chown -R node:node /data
COPY package.json style.css ./
COPY --from=website /site/index.html ./
COPY scripts/serve.mjs scripts/preflight.mjs ./scripts/
COPY server/ ./server/
COPY parent/ ./parent/
COPY src/ ./src/
COPY --from=website /site/src/packs/ ./src/packs/
COPY assets/audio/ ./assets/audio/
USER node
EXPOSE 8088
CMD ["node","scripts/serve.mjs"]
