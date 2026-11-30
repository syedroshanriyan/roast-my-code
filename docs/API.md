# REST API Documentation — ROAST MY CODE

Base URL: `/api`

## Authentication

### `POST /api/auth/register`
Creates a new account and initializes a session cookie.
- **Request Body**: `{ "email": string, "password": string (8+ chars), "displayName": string }`
- **Response**: `{ "message": string, "user": UserProfile, "verificationToken": string }`

### `POST /api/auth/login`
Authenticates user and returns session.
- **Request Body**: `{ "email": string, "password": string }`
- **Response**: `{ "message": string, "user": UserProfile }`

### `POST /api/auth/logout`
Terminates session and removes `rmc_session` cookie.

### `GET /api/auth/me`
Retrieves currently authenticated user and quota stats.

### `POST /api/auth/verify-email`
Verifies user email with token.
- **Request Body**: `{ "token": string }`

### `POST /api/auth/forgot-password`
Generates a password reset token for the specified email.
- **Request Body**: `{ "email": string }`

### `POST /api/auth/reset-password`
Applies new password using valid reset token.
- **Request Body**: `{ "token": string, "newPassword": string }`

---

## Code Analysis & Quota

### `POST /api/analysis` (Protected)
Submits code for review and roast.
- **Request Body**: `{ "sourceCode": string (5-30,000 chars), "language": string, "roastMode": "savage" | "balanced" | "mentor" }`
- **Errors**:
  - `400`: Empty, malformed, or oversized code
  - `422`: Non-code input or prompt injection detected
  - `429`: Daily free quota reached (5/day)
- **Response**: `{ "report": AnalysisReport, "usage": UsageStatus }`

### `GET /api/analysis` (Protected)
Lists all reports created by the authenticated user.

### `GET /api/analysis/:id` (Protected)
Fetches report by ID (enforcing user isolation).

### `DELETE /api/analysis/:id` (Protected)
Deletes report owned by user.

### `GET /api/user/usage` (Protected)
Returns today's quota limit, used count, and reset time.

### `GET /api/samples` (Public)
Returns curated bad code samples for instant testing.
