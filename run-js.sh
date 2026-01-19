#!/bin/bash
# Quick start script for JSON Log Viewer (JavaScript version)

# Build if needed
if [ ! -d "dist" ]; then
  echo "Building TypeScript..."
  npm run build
fi

# Run the viewer
node dist/index.js "$@"
