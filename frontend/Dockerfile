FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN apk add --no-cache wget
RUN npm config set fetch-retries 5 \
 && npm config set fetch-retry-mintimeout 20000 \
 && npm config set fetch-retry-maxtimeout 120000 \
 && npm config set fetch-timeout 600000 \
 && (npm ci --no-audit --no-fund || npm ci --no-audit --no-fund || npm ci --no-audit --no-fund)

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev:docker"]
