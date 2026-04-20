#!/bin/sh
set -e

echo "Generating Prisma client..."
npx prisma generate

echo "Running Prisma migrations..."
npx prisma migrate deploy

echo "Resetting TypeScript incremental cache..."
rm -f ./*.tsbuildinfo

echo "Starting NestJS application..."
exec npm run dev
