# Product Requirements Document (PRD) — ROAST MY CODE MVP 1.0

## 1. Product Summary
ROAST MY CODE is a developer utility that blends technical code analysis with witty, contextual satire. It identifies real programming flaws, calculates a 100-point rubric score, lists line-numbered issues, and delivers working refactorings.

## 2. Core User Personas
- **Software Engineers**: Seeking a quick second pair of eyes on an algorithm or utility function.
- **Bootcamp Students & Junior Developers**: Looking for actionable feedback with constructive guidance in Mentor mode.
- **Tech Leads**: Sharing humorous antipattern critiques with teammates in Balanced or Savage mode.

## 3. Scope Requirements (MVP 1.0)
- Single-page landing with interactive sample roasts and rubric breakdown.
- User registration, login, email verification simulation, and password reset.
- Interactive CodeMirror 6 editor supporting Python, JS, TS, Java, C, C++, Dart, HTML/CSS.
- Tone picker: Savage, Balanced, Mentor.
- Server-side Gemini 3.8 Flash analysis with strict structured Zod schema output.
- Non-code and prompt injection rejection.
- Line-number accurate findings with severity ratings.
- 100-point rubric with category sub-scores.
- Side-by-side or tabbed Before/After code comparison with 1-click copy.
- History log with search, language filters, and sorting.
- Daily free limit: 5 analyses per user.
