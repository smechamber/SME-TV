#!/bin/bash

set -e

echo "===== Pulling Latest Code ====="
git pull origin main

echo "===== Building and Restarting SME-TV ====="
docker compose -f docker-compose.prod.yml up -d --build

echo "===== Deployment Completed ====="
docker compose -f docker-compose.prod.yml ps