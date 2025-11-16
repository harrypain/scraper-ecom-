#!/bin/bash

# Quick Start Script for Mahjong Video Scraper

echo "=================================="
echo "🎯 Mahjong Video Scraper Setup"
echo "=================================="
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Create output directory
mkdir -p output

echo "✅ Setup complete!"
echo ""
echo "Available commands:"
echo "  npm start        - Run full scraper (all platforms)"
echo "  npm test         - Quick test (2 videos per platform)"
echo ""
echo "Configuration:"
echo "  Edit src/config.js to adjust filters"
echo "  Copy .env.example to .env for API keys (optional)"
echo ""
echo "Ready to scrape! Run: npm test"
echo ""
