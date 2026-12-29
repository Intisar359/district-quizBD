# 64-District Speed Quiz

A full-stack Bangladesh geography speed game. Players get 10 random districts per run and click each one on a blank 64-district SVG map as fast as possible. All answer validation, timers, penalties, and scores are calculated and verified on the server.

* **Live App:** `https://district-quizBD.vercel.app`


## Tech Stack

* **Frontend (`district-quiz-web`):** Next.js (App Router), TypeScript, Tailwind CSS, TanStack Query, Axios, Zod, `jwt-decode`, `react-hot-toast`
* **Backend (`district-quiz-api`):** NestJS, TypeORM, PostgreSQL, JWT Auth, `bcryptjs`, `class-validator`, Helmet, Throttler, Swagger
* **Hosting:** Vercel (separate Web and API projects) + Neon PostgreSQL (Singapore region)
* **Request Flow:** `Page -> Service -> API -> Axios -> Next.js Rewrite -> NestJS Controller -> Service -> PostgreSQL`

## Game Rules

* 10 rounds per run with 10 distinct random districts.
* One click per round with no going back (repeated or out-of-order rounds return `409`).
* Each wrong click adds a 5-second (`5000ms`) penalty and advances to the next round.
* Final score is `finishedAt - startedAt + penaltyMs` (lower is better).
* Sessions expire after 5 minutes (late answers return `410`).
* Top 10 leaderboard ranks each player's single best finished run.
* Includes an optional **Study Map** toggle on the home page to view district names before playing.

## Local Setup

### Prerequisites
* Node.js 20+ and `pnpm`
* PostgreSQL 17 (local install or Docker)

### 1. Clone and Install
```bash
git clone https://github.com/Intisar359/district-quizBD.git
cd district-quiz

cd district-quiz-api && pnpm install
cd ../district-quiz-web && pnpm install