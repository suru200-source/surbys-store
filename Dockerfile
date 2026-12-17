FROM node:22-alpine

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund

COPY . .
RUN mkdir -p /data && chown -R node:node /app /data

ENV NODE_ENV=production
ENV PORT=3000
ENV ORDER_DATA_DIR=/data
USER node

EXPOSE 3000
VOLUME ["/data"]
CMD ["node", "server.js"]
