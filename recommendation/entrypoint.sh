#!/bin/sh
set -e

echo "Creating data directories..."
mkdir -p /app/data /app/www

echo "Seeding data if needed..."
python seed_data.py

echo "Starting recommendation service..."
exec python main.py runserver 0.0.0.0:8000
