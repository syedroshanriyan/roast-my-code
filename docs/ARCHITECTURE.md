# Architecture Overview — ROAST MY CODE

## System Flowchart

```text
[Browser Client: React 19 + CodeMirror 6]
              │
              │  HTTP/JSON + Cookies (Bearer/HttpOnly)
              ▼
[Express Server: server.ts (:3000)]
  ├── Middlewares: cookieParser, express.json, CORS
  ├── Auth Router: /api/auth/*
  │     └── Bcrypt, Session Tokens, User Profiles
  ├── Analysis Router: /api/*
  │     └── Quota Validation, Code-Only Guardrails
  ├── AI Service: server/aiService.ts
  │     └── @google/genai (Gemini 3.8 Flash)
  │           └── Strict JSON Schema + Zod Output Validation
  └── Database Repository: server/db.ts
        └── Atomic JSON Store (.data/db.json)
```

## Architectural Layers

1. **Client Layer (`src/`)**:
   - `App.tsx`: Top-level state-driven router with protected route guards.
   - `components/editor/CodeEditor.tsx`: CodeMirror 6 integration with theme alignment and line counting.
   - `components/analysis/ScoreGauge.tsx`: Visual rubric gauge and category breakdown.
   - `components/analysis/FindingCard.tsx`: Finding details with severity color coding, line indicators, and patch snippets.

2. **Server Layer (`server/`)**:
   - `server.ts`: Express application running on port 3000, serving Vite in development and static assets in production.
   - `server/aiService.ts`: Isolated AI adapter querying Gemini 3.8 Flash with `User-Agent: 'aistudio-build'` telemetry headers.
   - `server/db.ts`: Persistent storage with user isolation, session expiration, and atomic write operations.
