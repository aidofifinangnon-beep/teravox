#!/bin/bash
cd /home/z/my-project/.next/standalone
export PORT=3000
export HOSTNAME=0.0.0.0
export NODE_ENV=production

while true; do
  node server.js
  echo "Server stopped at $(date), restarting in 1s..."
  sleep 1
done
