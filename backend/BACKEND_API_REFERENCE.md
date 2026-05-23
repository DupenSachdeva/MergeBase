# MergeBase Backend API Reference

## Base URL

```
http://localhost:3000
```

## Authentication

All protected endpoints require a JWT token in the `Authorization` header:

```
Authorization: Bearer <access_token>
```

---

## Auth Endpoints

### Signup

**POST** `/auth/signup`

Create a new user account.

Request body:
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "securePassword123"
}
```

Response (201 Created):
```json
{
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "username": "johndoe"
  },
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": 86400
}
```

---

### Login

**POST** `/auth/login`

Authenticate and get access token.

Request body:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

Response (200 OK):
```json
{
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "username": "johndoe"
  },
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": 86400
}
```

---

### Refresh Token

**POST** `/auth/refresh`

Get a new access token using refresh token.

Request body:
```json
{
  "refreshToken": "eyJhbGc..."
}
```

Response (200 OK):
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": 86400
}
```

---

### Logout

**POST** `/auth/logout`

Logout (requires JWT token).

Response (200 OK):
```json
{
  "message": "Logged out successfully"
}
```

---

### Get Current User

**GET** `/auth/me`

Get authenticated user profile (requires JWT token).

Response (200 OK):
```json
{
  "id": "user-id",
  "email": "user@example.com",
  "username": "johndoe",
  "createdAt": "2024-05-23T10:00:00Z"
}
```

---

## Challenge Endpoints

### Create Challenge

**POST** `/challenges`

Create a new challenge (requires JWT token).

Request body:
```json
{
  "title": "Git Basics",
  "description": "Learn Git fundamentals",
  "difficulty": "EASY",
  "capabilities": ["GIT"],
  "starterConfig": {
    "initialCommits": ["Initial commit"]
  },
  "evaluationRules": {
    "requiredBranches": ["main"],
    "requiredCommits": ["feat: add feature"]
  }
}
```

Response (201 Created):
```json
{
  "id": "challenge-id",
  "title": "Git Basics",
  "description": "Learn Git fundamentals",
  "difficulty": "EASY",
  "capabilities": ["GIT"],
  "starterConfig": { ... },
  "evaluationRules": { ... },
  "createdAt": "2024-05-23T10:00:00Z"
}
```

---

### List Challenges

**GET** `/challenges`

Get all available challenges.

Response (200 OK):
```json
[
  {
    "id": "challenge-1",
    "title": "Git Basics",
    "description": "Learn Git fundamentals",
    "difficulty": "EASY",
    "capabilities": ["GIT"],
    "createdAt": "2024-05-23T10:00:00Z"
  }
]
```

---

### Get Challenge

**GET** `/challenges/:id`

Get a specific challenge by ID.

Response (200 OK):
```json
{
  "id": "challenge-id",
  "title": "Git Basics",
  "description": "Learn Git fundamentals",
  "difficulty": "EASY",
  "capabilities": ["GIT"],
  "starterConfig": { ... },
  "evaluationRules": { ... },
  "createdAt": "2024-05-23T10:00:00Z"
}
```

---

### Update Challenge

**PATCH** `/challenges/:id`

Update a challenge (requires JWT token).

Request body: (all fields optional)
```json
{
  "title": "Updated Title",
  "difficulty": "MEDIUM"
}
```

Response (200 OK):
```json
{ ... updated challenge ... }
```

---

### Delete Challenge

**DELETE** `/challenges/:id`

Delete a challenge (requires JWT token).

Response (200 OK):
```json
{
  "message": "Challenge deleted"
}
```

---

## Session Endpoints

### Create Session

**POST** `/sessions`

Start a new challenge session (requires JWT token).

Request body:
```json
{
  "challengeId": "challenge-id"
}
```

Response (201 Created):
```json
{
  "id": "session-id",
  "userId": "user-id",
  "challengeId": "challenge-id",
  "status": "PENDING",
  "startedAt": "2024-05-23T10:00:00Z",
  "challenge": { ... }
}
```

---

### Get Session

**GET** `/sessions/:id`

Get a session by ID (requires JWT token).

Response (200 OK):
```json
{
  "id": "session-id",
  "userId": "user-id",
  "challengeId": "challenge-id",
  "containerId": "container-id",
  "status": "RUNNING",
  "startedAt": "2024-05-23T10:00:00Z",
  "challenge": { ... }
}
```

---

### List User Sessions

**GET** `/sessions/user/:userId`

Get all sessions for a user (requires JWT token).

Response (200 OK):
```json
[
  {
    "id": "session-1",
    "userId": "user-id",
    "challengeId": "challenge-1",
    "status": "COMPLETED",
    "startedAt": "2024-05-23T10:00:00Z"
  }
]
```

---

### Update Session

**PATCH** `/sessions/:id`

Update session status (requires JWT token).

Request body:
```json
{
  "status": "RUNNING"
}
```

Response (200 OK):
```json
{ ... updated session ... }
```

---

### Delete Session

**DELETE** `/sessions/:id`

Delete a session (requires JWT token).

Response (200 OK):
```json
{
  "message": "Session deleted"
}
```

---

## Orchestrator Endpoints

### Start Challenge

**POST** `/orchestrators/challenges/start`

Start a challenge and create sandbox (requires JWT token).

Request body:
```json
{
  "challengeId": "challenge-id"
}
```

Response (200 OK):
```json
{
  "session": {
    "id": "session-id",
    "userId": "user-id",
    "challengeId": "challenge-id",
    "containerId": "container-id",
    "status": "RUNNING",
    "startedAt": "2024-05-23T10:00:00Z"
  },
  "visualization": {
    "nodes": [{ "id": "sha", "label": "commit message", "sha": "sha", "type": "commit" }],
    "edges": [{ "from": "sha1", "to": "sha2" }],
    "refs": [{ "name": "main", "sha": "sha", "type": "branch" }]
  },
  "terminal": {
    "url": "ws://localhost:3000/terminal",
    "events": ["terminal:connect", "terminal:input", "terminal:resize", "terminal:disconnect"]
  }
}
```

---

### Submit Challenge

**POST** `/orchestrators/challenges/submit/:sessionId`

Submit solution and get evaluation (requires JWT token).

Response (200 OK):
```json
{
  "evaluation": {
    "id": "evaluation-id",
    "sessionId": "session-id",
    "success": true,
    "score": 95,
    "feedback": [
      "✓ Branch 'main' exists",
      "✓ Commit with message 'feat: add feature' found",
      "✓ Repository is clean"
    ],
    "evaluatedAt": "2024-05-23T10:05:00Z"
  }
}
```

---

## Visualizer Endpoints

### Get Git Visualization

**GET** `/visualizer/git/:sessionId`

Get Git graph visualization for a session (requires JWT token).

Response (200 OK):
```json
{
  "nodes": [
    {
      "id": "abc123",
      "label": "Initial commit",
      "sha": "abc123",
      "type": "commit"
    }
  ],
  "edges": [
    {
      "from": "abc123",
      "to": "def456"
    }
  ],
  "refs": [
    {
      "name": "main",
      "sha": "abc123",
      "type": "branch"
    },
    {
      "name": "HEAD",
      "sha": "abc123",
      "type": "HEAD"
    }
  ]
}
```

---

## Test Endpoints

### Health Check

**GET** `/test/health`

Check if server is running.

Response (200 OK):
```json
{
  "status": "OK",
  "timestamp": "2024-05-23T10:00:00Z",
  "uptime": 3600.5
}
```

---

### Test Database

**GET** `/test/db`

Test database connectivity.

Response (200 OK):
```json
{
  "status": "OK",
  "database": "Connected"
}
```

---

### Test Docker

**GET** `/test/docker`

Test Docker availability.

Response (200 OK):
```json
{
  "status": "OK",
  "docker": {
    "version": "24.0.0"
  }
}
```

---

### Test Socket.IO

**GET** `/test/socket`

Test WebSocket configuration.

Response (200 OK):
```json
{
  "status": "OK",
  "socket": {
    "namespace": "/terminal",
    "events": ["terminal:connect", "terminal:input", "terminal:resize", "terminal:disconnect"]
  }
}
```

---

## WebSocket Events (Terminal)

Connect to: `ws://localhost:3000/terminal`

### Client Events (emit)

#### `terminal:connect`
```json
{
  "sessionId": "session-id",
  "containerId": "container-id"
}
```

#### `terminal:input`
```json
{
  "sessionId": "session-id",
  "input": "git log\n"
}
```

#### `terminal:resize`
```json
{
  "sessionId": "session-id",
  "cols": 120,
  "rows": 30
}
```

#### `terminal:disconnect`
```json
{
  "sessionId": "session-id"
}
```

---

### Server Events (on)

#### `terminal:ready`
```json
{
  "sessionId": "session-id"
}
```

#### `terminal:output`
```json
{
  "sessionId": "session-id",
  "data": "output text"
}
```

#### `terminal:exit`
```json
{
  "sessionId": "session-id"
}
```

#### `terminal:error`
```json
{
  "sessionId": "session-id",
  "error": "error message"
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "statusCode": 400,
  "message": "Error message",
  "timestamp": "2024-05-23T10:00:00Z",
  "path": "/api/endpoint"
}
```

### Common Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

---

## Authentication Flow

1. User signs up via `POST /auth/signup`
2. Server returns `accessToken` and `refreshToken`
3. Client includes `accessToken` in `Authorization` header for protected routes
4. When `accessToken` expires, use `refreshToken` to get new token via `POST /auth/refresh`
5. Call `POST /auth/logout` to invalidate session

---

## Challenge Start Flow

1. Get available challenges via `GET /challenges`
2. Start challenge via `POST /orchestrators/challenges/start` with `challengeId`
3. Server creates session, sandbox, and returns `containerId`
4. Connect to WebSocket at `/terminal` namespace
5. Emit `terminal:connect` with `sessionId` and `containerId`
6. Start sending commands via `terminal:input` events
7. Receive output via `terminal:output` events
8. Submit solution via `POST /orchestrators/challenges/submit/:sessionId`
9. Receive evaluation with score and feedback

---

## Environment Variables

```
DATABASE_URL=mysql://...
JWT_SECRET=your-secret-key
JWT_EXPIRATION=24h
JWT_REFRESH_EXPIRATION=7d
PORT=3000
NODE_ENV=development
```
