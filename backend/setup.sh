#!/bin/bash

# MergeBase Backend Setup Script

set -e

echo "🚀 MergeBase Backend Setup"
echo "================================"

# Check if .env file exists
if [ ! -f .env ]; then
  echo "⚠️  .env file not found. Creating from .env.example..."
  cp .env.example .env
  echo "✅ Created .env file. Please update it with your database credentials."
  exit 1
fi

echo "📦 Installing dependencies..."
npm install

echo "🗄️  Generating Prisma Client..."
npm run prisma:generate

echo "🔄 Running database migrations..."
npm run prisma:migrate

echo "🌱 Seeding database with initial data..."
npm run prisma:seed

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Review your .env file"
echo "2. Run 'npm run dev' to start development server"
echo "3. Server will be available at http://localhost:3000"
echo ""
echo "Useful commands:"
echo "  npm run dev           - Start development server"
echo "  npm run build         - Build for production"
echo "  npm start             - Start production server"
echo "  npm run prisma:studio - Open Prisma Studio"
echo "  npm run health:check  - Check server health"
