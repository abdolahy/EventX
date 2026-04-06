#!/bin/sh
set -e

echo "Generating Prisma client..."
npx prisma generate

echo "Running Prisma migrations..."
npx prisma migrate deploy

echo "Resetting TypeScript incremental cache..."
rm -f ./*.tsbuildinfo

# Only seed if explicitly requested via environment variable
if [ "$RUN_SEED" = "true" ]; then
  echo "🌱 Running database seed..."
  npx ts-node prisma/seed.ts
else
  echo "⏭️  Skipping seed (set RUN_SEED=true to enable)"
fi

echo "Starting NestJS application..."
exec npm run dev