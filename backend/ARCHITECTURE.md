# MergeBase Backend - Architecture Documentation

## Overview

MergeBase is a modular, extensible platform for engineering simulations. The backend is designed using clean architecture principles with a focus on maintainability, scalability, and extensibility.

---

## Core Design Principles

### 1. **Provider-Driven Architecture**
Instead of hardcoding Git-specific logic, the system uses pluggable providers:
- Each domain (Git, DevOps, etc.) has its own provider implementations
- Providers are resolved based on challenge capabilities
- New domains can be added without modifying existing code

### 2. **Capability-Based System**
Challenges declare their capabilities, and the system resolves appropriate providers:
```typescript
// Challenge with Git capability
capabilities: ["GIT"]

// Future: Multi-domain challenge
capabilities: ["GIT", "DEVOPS"]
```

### 3. **Clean Architecture**
Clear separation of concerns across layers:
```
Controllers (HTTP/WebSocket)
    ↓
Orchestrators (Flow Coordination)
    ↓
Services (Business Logic)
    ↓
Providers (Domain Logic)
    ↓
Repositories/ORM (Data Access)
```

### 4. **Dependency Injection**
All modules use NestJS dependency injection for:
- Loose coupling
- Easy testing
- Clear dependencies
- Module composition

---

## Architecture Layers

### Layer 1: Controllers (HTTP/WebSocket)
**Responsibility**: Handle HTTP requests and WebSocket connections

- Thin layer (< 20 lines)
- Delegate to services/orchestrators
- Handle serialization/deserialization
- Express route-level concerns

**Files**:
- `auth.controller.ts` - Authentication endpoints
- `challenge.controller.ts` - Challenge CRUD
- `session.controller.ts` - Session management
- `challenge-orchestrator.controller.ts` - Main workflows
- `test.controller.ts` - Health checks
- `visualizer.controller.ts` - Visualizations

### Layer 2: Orchestrators (Flow Coordination)
**Responsibility**: Coordinate complex multi-step workflows

- StartChallengeOrchestrator
  1. Validate user
  2. Fetch challenge
  3. Create session
  4. Resolve providers
  5. Create sandbox
  6. Attach container
  7. Generate visualization

- SubmitChallengeOrchestrator
  1. Validate session
  2. Fetch challenge
  3. Resolve evaluators
  4. Evaluate solution
  5. Store result
  6. Update status

### Layer 3: Services (Business Logic)
**Responsibility**: Implement business domain logic

- AuthService - User management, token generation
- ChallengeService - Challenge CRUD, metadata management
- SessionService - Session lifecycle management
- PtyService - Terminal process management
- LoggerService - Structured logging

### Layer 4: Providers (Domain Logic)
**Responsibility**: Implement domain-specific operations

**Pattern**: Strategy Pattern + Registry Pattern

#### Sandbox Providers
- ISandboxProvider interface
- GitSandboxProvider
  - Create Docker containers
  - Setup Git repositories
  - Configure remotes
  - Initialize commits

#### Visualizer Providers
- IVisualizerProvider interface
- GitVisualizerProvider
  - Parse commit history
  - Extract branches
  - Build graph structure
  - Generate visualization data

#### Evaluation Providers
- IEvaluationProvider interface
- GitEvaluationProvider
  - Validate branches
  - Check commits
  - Verify merges
  - Calculate scores

#### Registries
- SandboxRegistry - Resolves Sandbox providers
- VisualizerRegistry - Resolves Visualizer providers
- EvaluationRegistry - Resolves Evaluation providers

### Layer 5: Repositories/ORM
**Responsibility**: Data persistence

- Prisma ORM for type-safe database operations
- Models: User, Challenge, ChallengeSession, EvaluationResult
- Automatic migrations and schema validation

---

## Module Structure

### Core Modules
Each domain has its own module:

```
modules/
├── auth/              # Authentication
├── challenge/         # Challenge management
├── session/           # Session tracking
├── pty/               # Terminal access
└── logging/           # Structured logging
```

### Provider Modules
Each provider type has its own module:

```
providers/
├── sandbox/           # Sandbox providers
│   ├── git/
│   ├── interfaces/
│   ├── sandbox.module.ts
│   └── sandbox.registry.ts
├── visualizer/        # Visualizer providers
│   ├── git/
│   ├── interfaces/
│   ├── visualizer.module.ts
│   └── visualizer.registry.ts
└── evaluation/        # Evaluation providers
    ├── git/
    ├── interfaces/
    ├── evaluation.module.ts
    └── evaluation.registry.ts
```

### Orchestrator Module
```
orchestrators/
└── challenge/
    ├── start-challenge.orchestrator.ts
    ├── submit-challenge.orchestrator.ts
    ├── challenge-orchestrator.controller.ts
    └── orchestrator.module.ts
```

### Shared Utilities
```
shared/
├── logger/            # Structured logging
├── exceptions/        # Custom exceptions
├── filters/           # Global error handling
├── guards/            # JWT authentication
├── decorators/        # Custom decorators
├── interceptors/      # Request/response handling
├── pipes/             # Validation
├── constants/         # Enums and constants
├── utils/             # Helper functions
└── controllers/       # Utility endpoints
```

---

## Design Patterns Used

### 1. **Provider Pattern**
Implementations registered in registries, resolved by capability:

```typescript
// Usage
const providers = registry.getProviders(['GIT'])
```

### 2. **Registry Pattern**
Central registry for provider lookup:

```typescript
// SandboxRegistry
getProviders(capabilities: string[]): ISandboxProvider[]
getProvider(capability: string): ISandboxProvider | undefined
```

### 3. **Strategy Pattern**
Providers implement common interface, chosen at runtime:

```typescript
interface ISandboxProvider {
  createSandbox()
  destroySandbox()
  getState()
  healthCheck()
}
```

### 4. **Factory Pattern**
Token generation in AuthService:

```typescript
private generateTokens(userId: string, email: string)
```

### 5. **Dependency Injection**
NestJS handles IoC container:

```typescript
constructor(
  private auth: AuthService,
  private prisma: PrismaService,
  private logger: LoggerService
)
```

### 6. **Decorator Pattern**
Custom decorators for cross-cutting concerns:

```typescript
@UseGuards(JwtAuthGuard)
@CurrentUser()
```

### 7. **Observer Pattern**
WebSocket events for real-time updates:

```typescript
socket.on('terminal:output', handler)
socket.emit('terminal:input', data)
```

---

## Data Flow Examples

### Example 1: User Signs Up

```
POST /auth/signup
  ↓
AuthController.signup()
  ↓
AuthService.signup()
  ├─ Validate input (DTO)
  ├─ Hash password (bcrypt)
  ├─ Create user (Prisma)
  ├─ Generate tokens (JWT)
  └─ Log event
  ↓
Response { user, accessToken, refreshToken }
```

### Example 2: Start Challenge

```
POST /orchestrators/challenges/start
  ↓
ChallengeOrchestratorController.start()
  ↓
StartChallengeOrchestrator.execute()
  ├─ Validate user (AuthService)
  ├─ Fetch challenge (ChallengeService)
  ├─ Create session (SessionService)
  ├─ Resolve providers (SandboxRegistry)
  ├─ Create sandbox (GitSandboxProvider)
  │  ├─ Create Docker container
  │  └─ Setup Git repository
  ├─ Update session (SessionService)
  ├─ Generate visualization (GitVisualizerProvider)
  └─ Return session + visualization
  ↓
Response { session, visualization, terminal }
```

### Example 3: Terminal Input

```
WebSocket: terminal:input
  ↓
PtyGateway.handleTerminalInput()
  ├─ Lookup PTY process
  ├─ Write to PTY
  ├─ Log event
  └─ PTY output → terminal:output event
  ↓
Client receives terminal:output event
```

### Example 4: Submit Challenge

```
POST /orchestrators/challenges/submit/:sessionId
  ↓
ChallengeOrchestratorController.submit()
  ↓
SubmitChallengeOrchestrator.execute()
  ├─ Fetch session (SessionService)
  ├─ Fetch challenge (ChallengeService)
  ├─ Resolve evaluators (EvaluationRegistry)
  ├─ Evaluate solution (GitEvaluationProvider)
  │  ├─ Check branches
  │  ├─ Verify commits
  │  ├─ Validate merges
  │  └─ Calculate score
  ├─ Store result (Prisma)
  ├─ Update session (SessionService)
  └─ Return evaluation
  ↓
Response { evaluation: { success, score, feedback } }
```

---

## Extensibility Pattern

### Adding a New Domain (e.g., DevOps)

**Step 1**: Create provider interfaces and implementations

```
providers/devops/
├── interfaces/
│   └── devops-sandbox.interface.ts
├── devops-sandbox.provider.ts
├── devops-visualizer.provider.ts
├── devops-evaluation.provider.ts
└── devops.module.ts
```

**Step 2**: Implement the providers

```typescript
@Injectable()
export class DevOpsSandboxProvider implements ISandboxProvider {
  // DevOps-specific implementation
}
```

**Step 3**: Register in registries

```typescript
// In devops.module.ts
@Module({
  providers: [DevOpsSandboxProvider, ...],
})
export class DevOpsModule {}
```

**Step 4**: Update SandboxRegistry

```typescript
constructor(
  gitProvider: GitSandboxProvider,
  devopsProvider: DevOpsSandboxProvider,  // NEW
) {
  this.providers.set('GIT', gitProvider)
  this.providers.set('DEVOPS', devopsProvider)  // NEW
}
```

**Step 5**: Challenge can now use it

```typescript
const challenge = {
  capabilities: ['GIT', 'DEVOPS']  // NEW
}
```

**Step 6**: Orchestrators automatically work

```typescript
// Automatically resolves both Git and DevOps providers
const providers = registry.getProviders(['GIT', 'DEVOPS'])
```

---

## Error Handling Strategy

### 1. Custom Exceptions
```typescript
throw new ValidationException('Invalid input')
throw new AuthException('Unauthorized')
throw new NotFoundException('Resource not found')
```

### 2. Global Exception Filter
```typescript
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    // Centralized error handling
    // Structured logging
    // Standardized response format
  }
}
```

### 3. Cleanup on Error
```typescript
catch (error) {
  // Cleanup sandbox if created
  // Kill PTY process if running
  // Mark session as FAILED
  // Log error with context
  throw error
}
```

---

## Logging & Monitoring

### Request Tracing
Every request gets a unique `reqId`:

```
{
  "timestamp": "2024-05-23T10:00:00Z",
  "level": "INFO",
  "message": "Challenge started",
  "reqId": "uuid-123",      // Unique per request
  "userId": "user-id",      // If authenticated
  "sessionId": "session-id", // If available
  "containerId": "...",     // If available
}
```

### Log Levels
- **INFO**: Important business events
- **WARN**: Potential issues
- **ERROR**: Failures (with stack trace)
- **DEBUG**: Development information

---

## Security Architecture

### Authentication Flow
```
Client            Backend                 Database
  │                  │                        │
  ├─ Signup ────────>│                        │
  │                  ├─ Hash password         │
  │                  ├─ Create user ────────>│
  │                  <─ User created ────────┤
  │                  ├─ Generate JWT         │
  │<─ Tokens ────────┤                        │
  │                  │                        │
  ├─ API call ──────>│                        │
  │  (with token)    ├─ Verify JWT           │
  │                  ├─ Attach user to req   │
  │<─ Response ──────┤                        │
```

### Security Measures
- JWT tokens with expiration
- Refresh token rotation
- bcrypt hashing (10 rounds)
- Input validation (DTO)
- CORS support
- No secrets in code (env variables)
- Shell injection protection (execSync args)
- SQL injection prevention (Prisma ORM)

---

## Database Schema Design

### Users
```
id (PK)
email (UNIQUE)
username (UNIQUE)
password (hashed)
createdAt
updatedAt
↓
ChallengeSession (FK)
```

### Challenges
```
id (PK)
title
description
difficulty
capabilities (JSON)
starterConfig (JSON)
evaluationRules (JSON)
createdAt
updatedAt
↓
ChallengeSession (FK)
```

### ChallengeSession
```
id (PK)
userId (FK → User)
challengeId (FK → Challenge)
containerId (container ID, UNIQUE)
status (PENDING, RUNNING, COMPLETED, FAILED)
startedAt
endedAt
createdAt
updatedAt
↓
EvaluationResult (1:1)
```

### EvaluationResult
```
id (PK)
sessionId (FK → ChallengeSession, UNIQUE)
success
score
feedback (JSON)
evaluatedAt
createdAt
```

---

## Performance Considerations

### Timeouts
- Docker operations: 30 seconds
- Database operations: 10 seconds
- PTY operations: 60 seconds
- WebSocket operations: Configurable

### Indexing
- `User.email`
- `User.username`
- `Challenge.difficulty`
- `ChallengeSession.userId`
- `ChallengeSession.challengeId`
- `ChallengeSession.status`
- `EvaluationResult.sessionId`

### Connection Pooling
- Prisma manages MySQL connection pool
- WebSocket connections managed by socket.io

---

## Testing Strategy

### Health Checks
```
GET /test/health      - Server status
GET /test/db          - Database connectivity
GET /test/docker      - Docker availability
GET /test/socket      - WebSocket config
```

### Manual Testing
Use curl or Postman to test endpoints

### Integration Testing (Future)
- Database integration tests
- Docker integration tests
- WebSocket tests

---

## Deployment Architecture

### Docker Deployment
```
Frontend (React)
    ↓
Backend (NestJS in Container)
    ├─ Environment Variables
    └─ Mounted Volume (logs)
    ↓
MySQL (Database Container)
    ├─ Persistent Volume
    └─ Health Check
```

### Kubernetes Deployment (Future)
```
Pod (Backend)
├─ Container (NestJS)
├─ ConfigMap (Config)
├─ Secret (Credentials)
└─ Service (Exposure)

StatefulSet (MySQL)
├─ PersistentVolume
└─ PersistentVolumeClaim
```

---

## Future Enhancements

### Planned Features
1. Additional providers (DevOps, Debugging, System Design)
2. Test suite integration
3. Performance monitoring
4. Analytics dashboard
5. Challenge difficulty levels
6. User profiles and achievements
7. Challenge progress tracking
8. Multiplayer challenges
9. Challenge versioning
10. API rate limiting

### Scalability Improvements
1. Horizontal scaling of backend
2. Load balancing
3. Caching layer (Redis)
4. Message queue (RabbitMQ/Kafka)
5. Database replication
6. CDN for static assets

---

## Development Workflow

### Local Setup
```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

### Making Changes
1. Create feature branch
2. Implement changes
3. Run type check: `npm run typecheck`
4. Build: `npm run build`
5. Test manually
6. Commit and push

### Adding a Feature
1. Define DTO (request/response shape)
2. Create service method
3. Create controller endpoint
4. Add logging
5. Test endpoint
6. Document in API reference

---

## Conclusion

The MergeBase backend architecture is designed for:
- **Extensibility**: Provider-based system allows easy addition of new domains
- **Maintainability**: Clean architecture with clear separation of concerns
- **Scalability**: Modular design supports horizontal scaling
- **Security**: Production-grade authentication and input validation
- **Observability**: Structured logging with request tracing
- **Reliability**: Error handling, resource cleanup, timeouts everywhere

The system is ready for production use and future enhancements.
