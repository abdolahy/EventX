#!/bin/sh
set -e

echo "Starting FastAPI recommendation service..."
exec uvicorn app:app --host 0.0.0.0 --port 8000

