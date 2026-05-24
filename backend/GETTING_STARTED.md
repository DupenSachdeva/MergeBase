# MergeBase Backend - Getting Started Guide

## Quick Start (5 minutes)

### Option 1: Docker Compose (Recommended)

```bash
# Start all services
npm run docker:up

# Check server is running
npm run health:check

# View logs
npm run docker:logs

# Stop services
npm run docker:down
```

### Option 2: Local Development

```bash
# 1. Setup (first time only)
bash setup.sh

# 2. Start development server
npm run dev

# 3. Open browser
# Backend: http://localhost:3000
# API Docs: http://localhost:3000/BACKEND_API_REFERENCE.md
# Prisma Studio: npm run prisma:studio
```

---

## Prerequisites

- Node.js 18+
- npm or yarn
- Docker & Docker Compose (for docker option)
- MySQL 8+ or TiDB Cloud account

---

## Environment Setup

### Local MySQL

Create `.env` file:

```env
DATABASE_URL="mysql://root:password@localhost:3306/mergebase"
JWT_SECRET="your-secret-key"
JWT_EXPIRATION="24h"
JWT_REFRESH_EXPIRATION="7d"
PORT=3000
NODE_ENV="development"
```

### TiDB Cloud (Production)

```env
DATABASE_URL="mysql://user:password@gateway01.ap-southeast-1.prod.aws.tidbcloud.com:4000/database"
JWT_SECRET="your-secret-key"
JWT_EXPIRATION="24h"
JWT_REFRESH_EXPIRATION="7d"
PORT=3000
NODE_ENV="production"
```

---

## Database Setup

### First Time Setup

```bash
# Run migrations
npm run prisma:migrate

# Seed initial data
npm run prisma:seed
```

### Reset Database (Development)

```bash
npm run prisma:reset
```

### View Database

```bash
npm run prisma:studio
```

---

## Development Workflow

### Start Server

```bash
npm run dev
```

The server starts on `http://localhost:3000`

### Build for Production

```bash
npm run build
npm start
```

### Type Checking

```bash
npm run typecheck
```

---

## API Testing

### Health Check

```bash
curl http://localhost:3000/test/health
```

### Database Connection

```bash
curl http://localhost:3000/test/db
```

### Docker Status

```bash
curl http://localhost:3000/test/docker
```

### WebSocket Config

```bash
curl http://localhost:3000/test/socket
```

---

## Authentication

### Signup

```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "johndoe",
    "password": "SecurePass123"
  }'
```

Response:

```json
{
  "user": { "id": "...", "email": "...", "username": "..." },
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": 86400
}
```

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123"
  }'
```

### Using Access Token

```bash
curl http://localhost:3000/auth/me \
  -H "Authorization: Bearer <access_token>"
```

---

## Common Tasks

### Create a Challenge

```bash
curl -X POST http://localhost:3000/challenges \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Git Basics",
    "description": "Learn Git fundamentals",
    "difficulty": "EASY",
    "capabilities": ["GIT"],
    "starterConfig": { "initialCommits": ["Initial commit"] },
    "evaluationRules": { "requiredBranches": ["main"] }
  }'
```

### List Challenges

```bash
curl http://localhost:3000/challenges
```

### Start Challenge Session

```bash
curl -X POST http://localhost:3000/orchestrators/challenges/start \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{ "challengeId": "challenge-id" }'
```

### Get Git Visualization

```bash
curl http://localhost:3000/visualizer/git/session-id \
  -H "Authorization: Bearer <token>"
```

### Submit Challenge

```bash
curl -X POST http://localhost:3000/orchestrators/challenges/submit/session-id \
  -H "Authorization: Bearer <token>"
```

---

## Terminal Access (WebSocket)

Connect to WebSocket at: `ws://localhost:3000/terminal`

```javascript
const socket = io('http://localhost:3000/terminal');

// Connect to session
socket.emit('terminal:connect', {
  sessionId: 'session-id',
  containerId: 'container-id'
});

// Listen for ready
socket.on('terminal:ready', (data) => {
  console.log('Terminal connected:', data.sessionId);
});

// Send command
socket.emit('terminal:input', {
  sessionId: 'session-id',
  input: 'git log\n'
});

// Listen for output
socket.on('terminal:output', (data) => {
  console.log(data.data);
});

// Resize terminal
socket.emit('terminal:resize', {
  sessionId: 'session-id',
  cols: 120,
  rows: 30
});

// Disconnect
socket.emit('terminal:disconnect', { sessionId: 'session-id' });
```

---

## Troubleshooting

### Port Already in Use

```bash
# Change port in .env
PORT=3001

# Or kill the process
lsof -i :3000
kill -9 <PID>
```

### Database Connection Error

```bash
# Verify credentials in .env
# Check if MySQL is running
mysql -u root -p

# Test connection
npm run test:db
```

### Docker Issues

```bash
# View logs
docker-compose logs mysql
docker-compose logs backend

# Rebuild containers
docker-compose down
docker-compose up --build
```

### Prisma Issues

```bash
# Regenerate Prisma client
npm run prisma:generate

# Reset database
npm run prisma:reset

# View migrations
npm run prisma:studio
```

---

## Deployment

### Docker Build & Push

```bash
# Build image
npm run docker:build

# Tag image
docker tag mergebase-backend:latest <registry>/mergebase-backend:latest

# Push to registry
docker push <registry>/mergebase-backend:latest
```

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mergebase-backend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: mergebase-backend
  template:
    metadata:
      labels:
        app: mergebase-backend
    spec:
      containers:
      - name: backend
        image: <registry>/mergebase-backend:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: mergebase-secrets
              key: database-url
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: mergebase-secrets
              key: jwt-secret
```

---

## Architecture

For detailed architecture information, see:

- [BACKEND_API_REFERENCE.md](./BACKEND_API_REFERENCE.md) - Complete API documentation
- [SYSTEM_FLOWS.md](./SYSTEM_FLOWS.md) - System flows and architecture diagrams
- [README.md](./README.md) - Project overview

---

## Support

For issues or questions:

1. Check [BACKEND_API_REFERENCE.md](./BACKEND_API_REFERENCE.md) for API details
2. Check [SYSTEM_FLOWS.md](./SYSTEM_FLOWS.md) for architecture
3. Check logs: `npm run docker:logs`
4. Check Prisma Studio: `npm run prisma:studio`

---

## Next Steps

1. Read [SYSTEM_FLOWS.md](./SYSTEM_FLOWS.md) for detailed architecture
2. Review [BACKEND_API_REFERENCE.md](./BACKEND_API_REFERENCE.md) for all endpoints
3. Set up a Git challenge following the Challenge endpoints docs
4. Build a frontend client using the WebSocket events
5. Deploy using Docker or Kubernetes
