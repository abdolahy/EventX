#!/bin/sh
set -e

echo "Generating Prisma client..."
npx prisma generate

echo "Running Prisma migrations..."
npx prisma migrate deploy

echo "Resetting TypeScript incremental cache..."
rm -f ./*.tsbuildinfo

if [ "$RUN_SEED" = "true" ]; then
  echo "🌱 Running database seed..."
  npx ts-node prisma/seed.ts
else
  echo "Skipping database seed (RUN_SEED is not \"true\")."
fi

echo "Starting NestJS application..."
exec npm run dev
