#!/bin/bash
# TERAVOX AI - Build Script
# Builds the Next.js standalone app and copies required static files

set -e

echo "🔨 Building TERAVOX AI..."
npx next build

echo "📁 Copying static files to standalone build..."
cp -r .next/static .next/standalone/.next/static

echo "📁 Copying public files to standalone build..."
cp -r public .next/standalone/public

echo "🧹 Cleaning up standalone build..."
# Remove old download archives that shouldn't be in the build
rm -rf .next/standalone/download
# Remove unnecessary dependencies from standalone
rm -rf .next/standalone/node_modules/typescript
rm -rf .next/standalone/node_modules/@img
rm -rf .next/standalone/node_modules/@swc
rm -rf .next/standalone/node_modules/sharp
# Remove source maps
find .next/standalone -name "*.map" -type f -delete 2>/dev/null || true
find .next/standalone -name "*.tsbuildinfo" -type f -delete 2>/dev/null || true

echo "📦 Creating deployment archive..."
mkdir -p download
rm -f download/teravox-ai-deploy.zip
cd .next/standalone
zip -r -9 -q ../../download/teravox-ai-deploy.zip .
cd ../..

echo "✅ Build complete! Archive: download/teravox-ai-deploy.zip ($(du -sh download/teravox-ai-deploy.zip | cut -f1))"
echo "🚀 Run: pm2 restart teravox"
