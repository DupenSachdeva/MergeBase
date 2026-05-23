# MergeBase Backend

Production-grade engineering simulation platform backend supporting Git challenges with extensible provider-driven architecture for future domains (DevOps, Production Debugging, System Design, AI Agentic).

## Technology Stack

- **Framework**: NestJS
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: MySQL (TiDB Cloud)
- **Container**: Docker
- **Terminal**: node-pty + WebSocket (socket.io)
- **Auth**: JWT + bcrypt
- **Validation**: class-validator

## Architecture

### Layered Architecture

```
Controllers (Thin) → Modules (Services) → Providers (Domain Logic) → Repositories
         ↓
  Orchestrators (Coordination)
         ↓
  Infrastructure (PTY, Logging, Exceptions)
```

### Provider-Driven Design

The system uses pluggable providers for extensibility:

- **Sandbox Providers**: Create isolated execution environments
  - `GitSandboxProvider` - Docker + Git setup
  - Future: DevOps, Debugging, System Design providers

- **Visualizer Providers**: Generate challenge-specific visualizations
  - `GitVisualizerProvider` - Commit graph visualization
  - Future: Infrastructure diagrams, debug traces, architecture flows

- **Evaluation Providers**: Score and validate solutions
  - `GitEvaluationProvider` - Git state validation
  - Future: Test suite runners, performance validators

## Project Structure

```
src/
├── modules/
│   ├── auth/           # JWT auth, signup/login/refresh
│   ├── challenge/      # Challenge metadata
│   ├── session/        # User challenge sessions
│   ├── pty/            # Terminal via WebSocket
│   └── logging/        # Structured logging
│
├── providers/
│   ├── sandbox/        # Environment providers
│   │   ├── interfaces/
│   │   ├── git/
│   │   └── registry
│   ├── visualizer/     # Visualization providers
│   ├── evaluation/     # Evaluation providers
│
├── orchestrators/
│   └── challenge/      # Challenge flow coordination
│
├── shared/
│   ├── logger/         # Structured JSON logging
│   ├── exceptions/     # Custom exceptions
│   ├── filters/        # Global error handling
│   ├── guards/         # JWT auth guards
│   ├── decorators/     # Custom decorators
│   ├── interceptors/   # Request ID tracking
│   ├── constants/      # Enums and constants
│   └── controllers/    # Test and utility endpoints
│
├── prisma/
│   ├── schema.prisma   # Database schema
│   └── seed.ts         # Initial data
│
└── main.ts             # Entry point
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm/yarn
- Docker (for running Git sandboxes)
- MySQL database (TiDB Cloud or local)

### Installation

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run prisma:generate

# Setup database
npm run prisma:migrate

# Seed initial challenges
npx prisma db seed
```

### Development

```bash
# Start development server
npm run dev

# Type checking
npm run typecheck

# Build for production
npm run build
npm start
```

### Environment Variables

Create `.env` file:

```
DATABASE_URL="mysql://user:password@host:port/database"
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRATION="24h"
JWT_REFRESH_EXPIRATION="7d"
PORT=3000
NODE_ENV="development"
```

## API Endpoints

### Health & Testing

```
GET  /test/health      # Server health check
GET  /test/db          # Database connection test
GET  /test/docker      # Docker availability test
GET  /test/socket      # WebSocket configuration test
```

### Authentication

```
POST /auth/signup      # Create new user
POST /auth/login       # Login
POST /auth/refresh     # Refresh access token
POST /auth/logout      # Logout
GET  /auth/me          # Current user profile
```

### Challenges

```
POST /challenges                    # Create challenge
GET  /challenges                    # List all challenges
GET  /challenges/:id                # Get challenge
PATCH /challenges/:id               # Update challenge
DELETE /challenges/:id              # Delete challenge
```

### Sessions

```
POST /sessions                      # Create session
GET  /sessions/:id                  # Get session
GET  /sessions/user/:userId         # User's sessions
PATCH /sessions/:id                 # Update session
DELETE /sessions/:id                # Delete session
```

### Orchestrators (Main Flow)

```
POST /orchestrators/challenges/start           # Start challenge
POST /orchestrators/challenges/submit/:sessionId # Submit solution
```

### Visualizer

```
GET /visualizer/git/:sessionId      # Get Git graph visualization
```

### WebSocket Events (Terminal)

Connect to: `ws://localhost:3000/terminal`

**Client Events:**
- `terminal:connect` - Connect to session terminal
- `terminal:input` - Send command to terminal
- `terminal:resize` - Resize terminal dimensions
- `terminal:disconnect` - Close terminal

**Server Events:**
- `terminal:ready` - Terminal connected and ready
- `terminal:output` - Terminal output received
- `terminal:exit` - Terminal process exited
- `terminal:error` - Error occurred

See [BACKEND_API_REFERENCE.md](./BACKEND_API_REFERENCE.md) for complete API documentation.

## System Flows

See [SYSTEM_FLOWS.md](./SYSTEM_FLOWS.md) for:

1. **Authentication Flow** - User signup/login
2. **Challenge Start Flow** - Orchestrating challenge initialization
3. **Terminal Flow** - PTY + WebSocket communication
4. **Evaluation Flow** - Submitting and scoring solutions
5. **Sandbox Lifecycle** - Container creation to cleanup
6. **Provider Architecture** - Capability-driven extensibility
7. **Git Visualization Flow** - Commit graph generation
8. **Logging Flow** - Structured request tracing
9. **Error Handling** - Cleanup and recovery
10. **Resource Cleanup** - Graceful shutdown

## Key Features

### Production-Grade Auth
- JWT tokens with refresh rotation
- bcrypt password hashing
- Request-scoped user context
- Protected endpoints with guards

### Scalable Architecture
- Provider registry pattern for extensibility
- Capability-driven provider resolution
- Clean separation of concerns
- Business logic isolated from frameworks

### Robust Logging
- Structured JSON logging
- Request ID tracking across flows
- Multi-level context (reqId, userId, sessionId, containerId)
- Centralized exception filtering

### Resource Safety
- Automatic PTY cleanup on disconnect
- Container lifecycle management
- Graceful shutdown on SIGTERM/SIGINT
- Database connection pooling via Prisma

### Flexible Challenge System
- Challenge metadata + evaluation rules
- Starter configuration for sandboxes
- Capability-based provider selection
- Future-proof for multi-domain challenges

### Terminal Access
- WebSocket-based terminal via socket.io
- node-pty integration with Docker exec
- Real-time command execution
- Terminal resizing support

## Error Handling

Global exception filter provides:
- Consistent error response format
- Structured error logging
- HTTP status code mapping
- Development mode error details

```json
{
  "statusCode": 400,
  "message": "Error message",
  "timestamp": "2024-05-23T10:00:00Z",
  "path": "/api/endpoint"
}
```

## Database Schema

**User**
- id, email, username, password
- createdAt, updatedAt

**Challenge**
- id, title, description, difficulty
- capabilities (JSON), starterConfig (JSON), evaluationRules (JSON)
- createdAt, updatedAt

**ChallengeSession**
- id, userId, challengeId, containerId
- status, startedAt, endedAt
- createdAt, updatedAt

**EvaluationResult**
- id, sessionId, success, score
- feedback (JSON), evaluatedAt
- createdAt

## Git Challenge Providers

### GitSandboxProvider
- Creates Docker container
- Initializes Git repository
- Sets up local and bare remote
- Configures user identity
- Creates initial commits/branches
- Handles cleanup with timeouts

### GitVisualizerProvider
- Parses commit graph with `git rev-list`
- Extracts branches with `git branch`
- Resolves HEAD with `git rev-parse`
- Builds node/edge/ref structures
- Supports local, remote, and tag refs

### GitEvaluationProvider
- Validates required branches
- Checks for specific commit messages
- Verifies merge commits
- Ensures repository cleanliness
- Validates Git history integrity
- Calculates score based on rules

## Performance & Scaling

- Connection pooling with Prisma
- Timeouts on all external operations
- Docker resource limits (future)
- Database query optimization
- Structured logging for monitoring

## Extensibility

To add a new challenge type (e.g., DevOps):

1. Create `DevOpsSandboxProvider` implementing `ISandboxProvider`
2. Create `DevOpsVisualizerProvider` implementing `IVisualizerProvider`
3. Create `DevOpsEvaluationProvider` implementing `IEvaluationProvider`
4. Register providers in registries
5. Update challenge with `capabilities: ["DEVOPS"]`
6. Orchestrators automatically resolve new providers

## Testing

Test endpoints provide health checks:

```bash
# Server health
curl http://localhost:3000/test/health

# Database connection
curl http://localhost:3000/test/db

# Docker availability
curl http://localhost:3000/test/docker

# WebSocket config
curl http://localhost:3000/test/socket
```

## Deployment

### Docker Build

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["npm", "start"]
```

### Docker Compose (with MySQL)

```yaml
services:
  backend:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: mysql://...
      JWT_SECRET: ...
    depends_on:
      - mysql

  mysql:
    image: mysql:8
    environment:
      MYSQL_DATABASE: mergebase
    volumes:
      - db_data:/var/lib/mysql

volumes:
  db_data:
```

## Contributing

Follow the architecture guidelines:

1. Controllers should be thin (max 20 lines)
2. Services contain business logic
3. Providers handle domain-specific operations
4. DTOs validate all inputs
5. Logging includes context (reqId, userId, etc.)
6. No hardcoded values - use constants
7. Error handling with custom exceptions
8. Cleanup resources in finally blocks

## License

MIT
