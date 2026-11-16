#!/usr/bin/env bash
# ===========================================================================
# Tropical High School — Deployment Script for VPS
# Run on VPS inside /var/www/tropical-high-school
# ===========================================================================

set -e

echo "=========================================================="
echo " Starting deployment: tropicalhighschoolidudi.ac.ug"
echo "=========================================================="

# 1. Navigate to project root
cd "$(dirname "$0")"

# 2. Pull latest code from git repository (uncomment if using git)
# git pull origin main

# 3. Install production dependencies
echo "[1/4] Installing dependencies..."
npm install

# 4. Run database migrations and image sync
echo "[2/4] Running database migrations..."
npm run db:migrate
npm run db:images || true

# 5. Build Vite frontend bundle
echo "[3/4] Building production client..."
npm run build

# 6. Reload PM2 process zero-downtime
echo "[4/4] Reloading PM2 process..."
pm2 reload ecosystem.config.cjs --env production || pm2 start ecosystem.config.cjs --env production

echo "=========================================================="
echo " Deployment completed successfully!"
echo " Visit: https://tropicalhighschoolidudi.ac.ug"
echo "=========================================================="
