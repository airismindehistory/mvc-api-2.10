FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --chown=node:node src ./src
COPY --chown=node:node docs/openapi.yaml ./docs/openapi.yaml
COPY --chown=node:node public ./public
USER node
CMD ["npm", "start"]
