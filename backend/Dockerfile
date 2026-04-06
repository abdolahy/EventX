FROM node:20-alpine

WORKDIR /app

# The backend invokes the moderation CLI on each comment create.
RUN apk add --no-cache python3 py3-numpy py3-pandas py3-scikit-learn

# Install deps first (cached layer)
COPY package.json package-lock.json* ./
RUN npm install

# Copy prisma schema and generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy source
COPY . .

# Make entrypoint executable
RUN chmod +x entrypoint.sh

EXPOSE 4000

ENTRYPOINT ["./entrypoint.sh"]
