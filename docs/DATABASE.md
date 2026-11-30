# Database Schema & Data Models — ROAST MY CODE

Data is persisted in `.data/db.json` via atomic file-swapping transactions (`server/db.ts`).

## Entities

### 1. `users`
- `id` (string, primary key, e.g. `usr_...`)
- `email` (string, unique, lowercase)
- `passwordHash` (string, bcrypt salted hash)
- `displayName` (string)
- `emailVerified` (boolean)
- `verificationToken` (string | null)
- `resetPasswordToken` (string | null)
- `resetPasswordExpires` (ISO timestamp | null)
- `createdAt` (ISO timestamp)
- `updatedAt` (ISO timestamp)

### 2. `sessions`
- `token` (string, 64-char crypto hex)
- `userId` (foreign key -> `users.id`)
- `createdAt` (ISO timestamp)
- `expiresAt` (ISO timestamp, 7 days from creation)

### 3. `analyses`
- `id` (string, e.g. `roast_...`)
- `userId` (foreign key -> `users.id`)
- `language` (string)
- `sourceCode` (string)
- `roastMode` ('savage' | 'balanced' | 'mentor')
- `qualityScore` (integer, 0 to 100)
- `summary` (string)
- `roast` (string)
- `categoryScores` (object: correctness, readability, maintainability, performance, bestPractices)
- `findings` (array of AnalysisFinding items)
- `improvements` (array of strings)
- `refactoredCode` (string)
- `refactoringExplanation` (string)
- `status` ('completed' | 'failed')
- `createdAt` (ISO timestamp)
- `updatedAt` (ISO timestamp)

### 4. `usage`
- `id` (string, e.g. `usg_...`)
- `userId` (foreign key -> `users.id`)
- `analysisId` (foreign key -> `analyses.id`)
- `createdAt` (ISO timestamp)

## Isolation Rules
- Analysis queries require matching `userId === session.userId`.
- Unauthorized requests return 401 or 404 to prevent resource enumeration.
