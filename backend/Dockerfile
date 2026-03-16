FROM node:22-alpine

WORKDIR /app

# Install dependencies first (layer cached until package.json changes)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy source
COPY . .

EXPOSE 5000

CMD ["node", "src/server.js"]