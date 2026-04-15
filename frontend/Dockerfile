FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN apk add --no-cache wget
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev:docker"]
