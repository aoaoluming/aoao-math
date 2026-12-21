FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8088 AOAO_DATA=/data
RUN mkdir -p /data && touch /data/.volume && chown -R node:node /data
COPY package.json index.html style.css ./
COPY scripts/serve.mjs scripts/preflight.mjs ./scripts/
COPY server/ ./server/
COPY parent/ ./parent/
COPY src/ ./src/
COPY assets/audio/ ./assets/audio/
USER node
EXPOSE 8088
CMD ["node","scripts/serve.mjs"]
