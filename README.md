# ROAST MY CODE (MVP 1.0)

> *"Your code. Your problems. Our roast."*

ROAST MY CODE is an AI-powered code-review and technical roast web application. It combines razor-sharp developer comedy with rigorous static analysis and AI-assisted compiler observations, providing actionable refactoring solutions backed by an objective 100-point rubric.

---

## Features

- **Code Review Studio**: CodeMirror 6 editor with syntax highlighting for Python, JavaScript, TypeScript, C, C++, Java, Dart, and HTML/CSS.
- **Roast Modes**:
  - **Savage**: Direct, sarcastic, funny, and technically devastating.
  - **Balanced**: Dry wit, constructive guidance, and professional delivery.
  - **Mentor**: Gentle, beginner-friendly, and educational.
- **Evidence-Based 100-Point Rubric**:
  - Correctness (30 pts)
  - Readability (20 pts)
  - Maintainability (20 pts)
  - Performance (15 pts)
  - Best Practices (15 pts)
- **Technical Findings with Line Numbers**: Verified line numbers referencing actual problematic source lines, distinguishing confirmed static issues from AI suggestions.
- **Suggested Code Refactoring**: Complete, working idiomatic refactored code with copy-code action and before/after comparison.
- **User Authentication & Quotas**: Full session management, instant verification, password reset, and server-enforced 5-roast daily free tier.
- **Analysis History & Settings**: Persistent storage with search, multi-language filtering, sortable reports, and account control.
- **Dual Themes**: Premium developer dark mode (#111111) and crisp light mode (#FAFAF9).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide icons, CodeMirror 6, Canvas Confetti.
- **Backend**: Node.js & Express server (`server.ts`), bcryptjs password hashing, cookie-based sessions.
- **AI Engine**: Google Gen AI SDK (`@google/genai`), Gemini 3.8 Flash, strict Zod-validated structured schemas.
- **Database**: Persistent JSON store with atomic writes, transactions, foreign keys, and strict user isolation.

---

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   Make sure `GEMINI_API_KEY` is present in your environment secrets.

3. Run full-stack dev server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Demo Credentials

For instant evaluation, click **"Instant Demo Account"** on the login screen or use:
- **Email**: `demo@roastmycode.dev`
- **Password**: `DevPass123!`
