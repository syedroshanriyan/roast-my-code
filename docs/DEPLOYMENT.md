# Deployment Guide — ROAST MY CODE

## Environment Variables

Ensure the following variables are defined in the deployment environment:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Google Gemini API Key | `AIzaSy...` |
| `PORT` | Application server port | `3000` |
| `NODE_ENV` | Runtime environment | `production` |
| `APP_URL` | Public origin URL | `https://roastmycode.dev` |

## Build and Start Commands

```bash
# Install dependencies
npm install

# Build client bundle with Vite
npm run build

# Start production server
npm start
```

## Health Check
- `GET /api/health` returns status `{ "status": "ok", "service": "Roast My Code API" }`.
