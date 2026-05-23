# MergeBase System Flows

## Architecture Overview

MergeBase backend is built on a provider-driven architecture designed for extensibility beyond Git challenges to support DevOps, Production Debugging, System Design, and AI Agentic challenges.

```
┌─────────────────────────────────────────────────────────────┐
│                    NestJS Application                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌───────────────┐  ┌──────────────┐  ┌────────────────┐   │
│  │   Controllers │  │  Modules     │  │ Orchestrators  │   │
│  │  (Thin Layer) │  │ (Services)   │  │  (Coordination)│   │
│  └───────────────┘  └──────────────┘  └────────────────┘   │
│                              │                                │
│  ┌───────────────────────────────────────────────────────┐  │
│  │        Provider System (Extensible)                   │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │ Sandbox Providers                                │ │  │
│  │  │  • GitSandboxProvider (Docker + Git)             │ │  │
│  │  │  • DevOpsSandboxProvider (Future)                │ │  │
│  │  │  • ProdDebugSandboxProvider (Future)             │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │ Visualizer Providers                             │ │  │
│  │  │  • GitVisualizerProvider (commit graph)          │ │  │
│  │  │  • DevOpsVisualizerProvider (Future)             │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │ Evaluation Providers                             │ │  │
│  │  │  • GitEvaluationProvider (branch/merge checks)   │ │  │
│  │  │  • DevOpsEvaluationProvider (Future)             │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  └───────────────────────────────────────────────────────┘  │
│                              │                                │
├─────────────────────────────┼─────────────────────────────────┤
│      Infrastructure Layer    │                                │
│      ┌─────────────────────────────────────────────────┐    │
│      │  • PTY (WebSocket-based Terminal Access)        │    │
│      │  • Docker (Container Sandbox Management)        │    │
│      │  • Logging (Structured JSON with reqId)         │    │
│      └─────────────────────────────────────────────────┘    │
│                                                               │
└─────────────────────────────────────────────────────────────┘
         │
         │ (Database)
         ▼
   ┌──────────────┐
   │   MySQL      │
   │   (TiDB)     │
   └──────────────┘
```

---

## 1. Authentication Flow

```
User                          Backend                       Database
  │                              │                              │
  ├─ POST /auth/signup ──────────>                             │
  │  (email, username, pwd)      │                              │
  │                              ├─ Validate input ──────────>  │
  │                              <─ User exists? ────────────┤  │
  │                              │                              │
  │                              ├─ Hash password              │
  │                              ├─ Create user ─────────────>  │
  │                              <─ User created ───────────┤  │
  │                              │                              │
  │                              ├─ Generate JWT tokens        │
  │<─ {accessToken, user} ──────┤                              │
  │                              │                              │

User (Logged In)              Backend                       Database
  │                              │                              │
  ├─ POST /auth/login ───────────>                             │
  │  (email, password)           │                              │
  │                              ├─ Find user ──────────────>  │
  │                              <─ User found ─────────────┤  │
  │                              │                              │
  │                              ├─ Compare password           │
  │                              ├─ Generate new tokens        │
  │<─ {accessToken, user} ──────┤                              │
  │                              │                              │

User (Token Expired)          Backend                       Database
  │                              │                              │
  ├─ POST /auth/refresh ─────────>                             │
  │  (refreshToken)              │                              │
  │                              ├─ Verify refresh token       │
  │                              ├─ Find user ──────────────>  │
  │                              <─ User found ─────────────┤  │
  │                              │                              │
  │                              ├─ Generate new tokens        │
  │<─ {accessToken} ────────────┤                              │
  │                              │                              │
```

---

## 2. Challenge Start Flow (StartChallengeOrchestrator)

```
User                 Orchestrator          Registry              Provider
  │                      │                    │                     │
  ├─ POST /start ────────>                    │                     │
  │  (challengeId)       │                    │                     │
  │                      │                    │                     │
  │                      ├─ 1. Validate user  │                     │
  │                      ├─ 2. Fetch challenge                      │
  │                      │                    │                     │
  │                      ├─ 3. Create session │                     │
  │                      │                    │                     │
  │                      ├─ 4. Resolve providers ──────────────────>│
  │                      │                    │                    ├─ Get GIT providers
  │                      │<─ Providers ───────┤                    │
  │                      │                    │                    │
  │                      ├─ 5. Create sandbox ───────────────────>│
  │                      │    (Docker + Git setup)  ┌──────────────┐
  │                      │                    │     │ • Create container
  │                      │                    │     │ • Init git repo
  │                      │                    │     │ • Setup branches
  │                      │<─ containerId ─────┤     │ • Initial commits
  │                      │                    │     └──────────────┘
  │                      │                    │
  │                      ├─ 6. Update session │
  │                      │    (attach container)
  │                      │                    │
  │                      ├─ 7. Generate visualization
  │                      │                    │────────────────────>│
  │                      │                    │    • Parse commit history
  │                      │                    │    • Extract branches
  │                      │<─ Visualization ──┤    • Build graph
  │                      │                    │
  │<─ {session, viz, terminal} ──────┤       │
  │                                  │       │
```

---

## 3. Terminal Flow (PTY + WebSocket)

```
Browser                WebSocket              PTY Service          Docker
  │                       │                       │                  │
  ├─ ws:///terminal ──────>                      │                  │
  │  (connect)            │                       │                  │
  │<─ connected ──────────┤                      │                  │
  │                       │                       │                  │
  ├─ emit terminal:connect ──────────────────────>                  │
  │  (sessionId, containerId)                    │                  │
  │                       │                       ├─ Spawn PTY ────>│
  │                       │                       │  docker exec    │
  │<─ terminal:ready ─────┤<─ PTY ready ────────┤                  │
  │                       │                       │                  │
  │                       │                       │ ┌─ Listen for output
  │                       │                       │ │
  ├─ emit terminal:input ────────────────────────>│                  │
  │  ("git log\n")        │                       ├─ Write to PTY ─>│
  │                       │                       │                  │
  │                       │                       │<─ Output ───────┤
  │                       │<─ terminal:output ───┤                  │
  │<─ "output text" ──────┤                       │                  │
  │                       │                       │                  │
  ├─ emit terminal:resize ───────────────────────>│                  │
  │  (cols: 120, rows: 30)                       ├─ Resize PTY ───>│
  │                       │                       │                  │
  │ [User runs commands]  │                       │                  │
  │                       │                       │                  │
  ├─ emit terminal:disconnect ──────────────────>│                  │
  │  (sessionId)          │                       ├─ Kill PTY ─────>│
  │                       │                       │                  │
  │<─ terminal:disconnected ──────────────────────┤                  │
  │                       │                       │                  │
```

### WebSocket Message Protocol

```typescript
// Client sends:
socket.emit('terminal:input', {
  sessionId: 'session-id',
  input: 'git checkout -b feature\n'
})

// Server sends back:
socket.on('terminal:output', (data) => {
  const { sessionId, data: outputText } = data;
  // Append outputText to terminal display
})

// On error:
socket.on('terminal:error', (data) => {
  const { sessionId, error } = data;
  // Show error to user
})

// Process exits:
socket.on('terminal:exit', (data) => {
  const { sessionId } = data;
  // Terminal session ended
})
```

---

## 4. Challenge Submission & Evaluation Flow (SubmitChallengeOrchestrator)

```
User                 Orchestrator          Registry              Provider
  │                      │                    │                     │
  ├─ POST /submit ───────>                    │                     │
  │  (sessionId)         │                    │                     │
  │                      │                    │                     │
  │                      ├─ 1. Fetch session  │                     │
  │                      ├─ 2. Fetch challenge                      │
  │                      │                    │                     │
  │                      ├─ 3. Resolve evaluators ──────────────────>│
  │                      │                    │                    ├─ Get GIT evaluators
  │                      │<─ Evaluators ──────┤                    │
  │                      │                    │                    │
  │                      ├─ 4. Evaluate ─────────────────────────>│
  │                      │    (containerId, rules)    ┌──────────────┐
  │                      │                    │      │ • Check branches
  │                      │                    │      │ • Validate commits
  │                      │                    │      │ • Check merges
  │                      │                    │      │ • Validate history
  │                      │<─ {success, score, feedback}          │
  │                      │                    │      └──────────────┘
  │                      │                    │
  │                      ├─ 5. Store evaluation result
  │                      │                    │
  │                      ├─ 6. Update session status
  │                      │                    │
  │<─ {evaluation} ──────┤                    │
  │  (score, feedback)   │                    │
  │                      │                    │
```

---

## 5. Sandbox Lifecycle

```
Session Created
      │
      ├─ startChallenge() called
      │
      ▼
Docker Container Created
      │
      ├─ Git initialized
      ├─ User branches created
      ├─ Initial commits added
      ├─ Remote repository configured
      │
      ▼
Session Running
      │
      ├─ User executes commands via PTY
      ├─ Commands execute inside container
      ├─ Changes persisted in Git
      │
      ▼
Session Submitted
      │
      ├─ Evaluation runs against container
      ├─ Final Git state checked
      │
      ▼
Session Completed
      │
      ├─ Container cleanup triggered
      ├─ Resources released
      │
      ▼
Session Deleted / Archived
```

### Container Cleanup

Containers are automatically cleaned up:
1. When session is marked as COMPLETED
2. When session expires (timeout)
3. On application shutdown
4. On evaluation failure (if needed)

---

## 6. Provider Architecture - Capability-Driven

The system resolves providers based on challenge capabilities:

```javascript
// Challenge has capabilities: ["GIT"]
const capabilities = ["GIT"];

// System resolves appropriate providers:
const sandboxProviders = sandboxRegistry.getProviders(capabilities);
// Returns: [GitSandboxProvider]

const visualizers = visualizerRegistry.getProviders(capabilities);
// Returns: [GitVisualizerProvider]

const evaluators = evaluationRegistry.getProviders(capabilities);
// Returns: [GitEvaluationProvider]
```

### Future Extension: Multi-Domain Challenge

```javascript
// Challenge has multiple capabilities: ["GIT", "DEVOPS"]
const capabilities = ["GIT", "DEVOPS"];

// System would resolve:
const sandboxProviders = sandboxRegistry.getProviders(capabilities);
// Returns: [GitSandboxProvider, DevOpsSandboxProvider]

const evaluators = evaluationRegistry.getProviders(capabilities);
// Returns: [GitEvaluationProvider, DevOpsEvaluationProvider]

// Orchestrator could:
// 1. Create both sandboxes
// 2. Run evaluators sequentially or in parallel
// 3. Combine results for final score
```

---

## 7. Git Visualization Flow

```
User                    Visualizer             Docker              Git
  │                        │                      │                 │
  ├─ GET /visualizer/git/sessionId ──────────────>                 │
  │                        │                      │                 │
  │                        ├─ Get commit graph ──>│ git log ────────>│
  │                        │<─ Commits ──────────┤                 │
  │                        │                      │                 │
  │                        ├─ Get branches ──────>│ git branch ────>│
  │                        │<─ Branches ─────────┤                 │
  │                        │                      │                 │
  │                        ├─ Get HEAD ──────────>│ git rev-parse ─>│
  │                        │<─ HEAD SHA ─────────┤                 │
  │                        │                      │                 │
  │                        ├─ Parse & build graph │                │
  │<─ {nodes, edges, refs} ──────────┤                            │
  │  (JSON structure)      │                      │                │
  │                        │                      │                │
```

### Visualization Response Structure

```json
{
  "nodes": [
    {
      "id": "abc123sha",
      "label": "Initial commit",
      "sha": "abc123sha",
      "type": "commit"
    }
  ],
  "edges": [
    {
      "from": "abc123sha",
      "to": "def456sha"
    }
  ],
  "refs": [
    {
      "name": "main",
      "sha": "abc123sha",
      "type": "branch"
    },
    {
      "name": "feature",
      "sha": "def456sha",
      "type": "branch"
    },
    {
      "name": "HEAD",
      "sha": "abc123sha",
      "type": "HEAD"
    }
  ]
}
```

---

## 8. Logging Flow

Every request generates a `reqId` and logs are structured JSON:

```
Request comes in
      │
      ├─ Generate reqId (UUID)
      │
      ├─ Attach to context:
      │  • reqId
      │  • userId (if authenticated)
      │  • sessionId (if available)
      │  • containerId (if available)
      │
      ├─ Log all operations with context
      │  {
      │    "timestamp": "2024-05-23T10:00:00Z",
      │    "level": "INFO",
      │    "message": "Challenge started",
      │    "reqId": "uuid-123",
      │    "userId": "user-id",
      │    "sessionId": "session-id",
      │    "containerId": "container-id"
      │  }
      │
      ├─ On error: log with stack trace
      │  {
      │    "timestamp": "2024-05-23T10:00:01Z",
      │    "level": "ERROR",
      │    "message": "Docker exec failed",
      │    "reqId": "uuid-123",
      │    "error": "Connection refused",
      │    "stack": "..."
      │  }
      │
      └─ Return with reqId in response header
         X-Request-Id: uuid-123
```

---

## 9. Error Handling & Cleanup

```
Operation Fails
      │
      ├─ GlobalExceptionFilter catches error
      │
      ├─ Log with full context
      │
      ├─ Attempt cleanup:
      │  • Destroy sandbox if created
      │  • Kill PTY process if running
      │  • Mark session as FAILED
      │  • Release resources
      │
      ├─ Return standardized error response
      │  {
      │    "statusCode": 500,
      │    "message": "Error message",
      │    "timestamp": "...",
      │    "path": "..."
      │  }
      │
      └─ Request ID included for debugging
```

---

## 10. Resource Cleanup on Shutdown

```
SIGTERM / SIGINT received
      │
      ├─ Log shutdown signal with reqId
      │
      ├─ PTY Cleanup:
      │  • Iterate all active PTY processes
      │  • Kill each process
      │  • Log each cleanup
      │
      ├─ Docker Cleanup (Optional):
      │  • Force stop all MergeBase containers
      │  • Remove containers
      │  • Log cleanup summary
      │
      ├─ Database Cleanup:
      │  • Disconnect Prisma client
      │
      ├─ WebSocket Cleanup:
      │  • Close all open connections
      │
      └─ Exit process gracefully
         process.exit(0)
```

---

## Implementation Checklist

### Auth Module ✓
- [x] JWT generation & validation
- [x] Password hashing with bcrypt
- [x] Refresh token logic
- [x] Guards and strategies

### Challenge Module ✓
- [x] CRUD operations (metadata only)
- [x] Capability storage
- [x] Starter config & evaluation rules

### Session Module ✓
- [x] Session tracking
- [x] User-session association
- [x] Status management

### PTY Module ✓
- [x] WebSocket gateway
- [x] node-pty integration
- [x] Docker exec piping
- [x] Cleanup on disconnect

### Provider System ✓
- [x] Sandbox providers (Git)
- [x] Visualizer providers (Git)
- [x] Evaluation providers (Git)
- [x] Registries for capability resolution

### Orchestrators ✓
- [x] Start challenge orchestrator
- [x] Submit challenge orchestrator
- [x] Error handling & cleanup

### Infrastructure ✓
- [x] Structured logging with reqId
- [x] Global exception filter
- [x] Request ID interceptor
- [x] Health check endpoints
- [x] Test endpoints (DB, Docker, Socket)

### Database ✓
- [x] Prisma schema
- [x] User, Challenge, Session models
- [x] Evaluation result tracking

### Documentation ✓
- [x] API reference (100+ endpoints)
- [x] System flows (10 detailed flows)
- [x] Architectural diagrams
