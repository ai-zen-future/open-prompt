#!/bin/bash

# Open Prompt Website Development Server
# This script starts the Next.js development server

echo "🚀 Starting Open Prompt Website Development Server..."
echo "📍 Directory: $(pwd)"
echo "🌐 Server will be available at: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop the server"
echo "----------------------------------------"
echo ""

# Change to website directory if not already there
cd "$(dirname "$0")"

# Start the development server in foreground
npm run dev
