# SourceSense.ai

> Give it a document or a topic, then ask questions and get answers grounded in that source.

![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?logo=shadcnui&logoColor=white)

**Live demo:** _coming soon_ · **Status:** 🚧 In active development

SourceSense.ai is a GenAI application that takes a document or topic as its knowledge source and answers your questions from it, with the goal of showing where each answer came from. It is built in the open as a learning project that covers the full path from basic RAG to agentic AI, using industry-standard techniques and a 100% free-tier stack.

---

## Table of contents

- [Why this project](#why-this-project)
- [Features](#features)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [CI/CD and branching](#cicd-and-branching)
- [Roadmap](#roadmap)
- [Key decisions](#key-decisions)
- [Contributing](#contributing)
- [Author](#author)

---

## Why this project

Most "chat with your docs" demos stop at a single prompt and a vector search. I wanted to build the whole thing properly: ingestion, chunking, embeddings, retrieval, grounded answers, and then agentic behaviour on top, all deployed with real CI/CD and without paid services.

## Features

Track what actually works today versus what is planned.

| Feature | Status |
| --- | --- |
| Monorepo setup (NestJS backend + React frontend) | ✅ Done |
| CI pipelines for frontend and backend | ✅ Done |
| Document upload and ingestion | 📋 Planned |
| Chunking and embeddings stored in pgvector | 📋 Planned |
| Question answering over a document (RAG) | 📋 Planned |
| Source citations in answers | 📋 Planned |
| Topic-based Q&A | 📋 Planned |
| Agentic workflows (tool use, multi-step reasoning) | 📋 Planned |
| Evaluation of answer quality | 📋 Planned |

> Update this table as you ship. Honest status beats an inflated feature list.

## Architecture

```mermaid
flowchart LR
    U[User] --> F[React frontend<br/>Vercel]
    F --> B[NestJS API<br/>Railway]
    B --> DB[(PostgreSQL + pgvector<br/>Neon)]
    B --> L[LLM provider<br/>Groq / Gemini]
```

**Planned request flow**

1. The user uploads a document or provides a topic.
2. The backend splits the content into chunks and creates embeddings.
3. Embeddings are stored in PostgreSQL with pgvector.
4. For each question, the most relevant chunks are retrieved.
5. The LLM answers using only the retrieved context.
6. The answer is returned together with its sources.

## Tech stack

| Layer | Choice |
| --- | --- |
| Backend | NestJS, Node.js |
| Frontend | React, Tailwind CSS, shadcn/ui, Redux |
| Database | PostgreSQL on Neon (free tier) with pgvector |
| LLM | Groq / Gemini free APIs |
| Hosting | Vercel (frontend), Railway (backend) |
| CI/CD | GitHub Actions |

Everything above runs on free tiers.

## Project structure

```
.
├── frontend/          # React app
├── backend/           # NestJS API
└── .github/
    └── workflows/
        ├── frontend.yml
        └── backend.yml
```


## Getting started

### Prerequisites

- Node.js (version: 22.14.0)
- A Neon PostgreSQL database with the `pgvector` extension enabled
- API key for Groq and/or Gemini

### 1. Clone

```bash
git clone https://github.com/Jeet-web2026/sourceAI.git
cd main
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env.development   # then fill in the values
npm run start:dev                  # runs with NODE_ENV=development
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## Environment variables

The backend uses one file per environment, selected by `NODE_ENV`:

| File | Used when | Purpose |
| --- | --- | --- |
| `backend/.env.development` | `NODE_ENV=development` (local) | Local development |
| `backend/.env` | `NODE_ENV=production` (live) | Live environment |
| `backend/.env.example` | Never loaded | Committed template with placeholder values |

Files are loaded in order, so `.env.development` overrides `.env` when both exist:

```ts
// backend/src/app.module.ts
ConfigModule.forRoot({
  isGlobal: true,
  envFilePath: [`.env.${process.env.NODE_ENV}`, '.env'],
})
```

### Backend variables

| Variable | Development | Live |
| --- | --- | --- |
| `PORT` | `4000` | Provided by Railway (read `process.env.PORT`) |
| `NODE_ENV` | `development` | `production` |
| `FRONTEND_URI` | `http://localhost:5173` | Your Vercel URL (used for CORS) |
| `DATABASE_URL` | Dev Neon database, with `?sslmode=require` | Production Neon database, with `?sslmode=require` |
| `GROQ_API_KEY` | _added with the LLM integration_ | _same_ |
| `GEMINI_API_KEY` | _added with the LLM integration_ | _same_ |

Example `backend/.env.development`:

```dotenv
PORT=4000
NODE_ENV=development
FRONTEND_URI=http://localhost:5173
DATABASE_URL=postgresql://user:password@your-dev-host/dbname?sslmode=require
```

`NODE_ENV` is set through the npm scripts (using `cross-env`):

```json
"start:dev": "cross-env NODE_ENV=development nest start --watch",
"start:prod": "cross-env NODE_ENV=production node dist/main"
```

### Frontend variables (`frontend/.env`)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend API (`http://localhost:4000` locally, the Railway URL in production) |

### Live environment

In production, secrets are not stored in files. Set the same variables in each platform's dashboard:

- **Railway (backend):** Variables tab on the service
- **Vercel (frontend):** Project Settings → Environment Variables

> Never commit real keys. `.gitignore` excludes `.env` and `.env.*` except `.env.example`, which holds placeholder values only.

## CI/CD and branching

- Day-to-day work happens on the `development` branch.
- Each push triggers the CI workflow for the part that changed (`frontend.yml` or `backend.yml`).
- Opening a PR from `development` to `main` runs the full CI for both frontend and backend.
- When the checks pass, `development` merges into `main` automatically.
- Frontend deploys to Vercel and backend deploys to Railway.
- Environment variables for the live environment are configured in the Railway and Vercel dashboards (see [Environment variables](#environment-variables)).

## Roadmap

- [x] Project setup and first push
- [x] CI/CD pipelines for frontend and backend
- [ ] Document ingestion and chunking
- [ ] Embeddings and vector search with pgvector
- [ ] Basic RAG question answering
- [ ] Citations and source highlighting
- [ ] Retrieval improvements (re-ranking, hybrid search)
- [ ] Agentic features (tool use, multi-step planning)
- [ ] Answer quality evaluation
- [ ] Public demo

## Key decisions

Short notes on why things are the way they are. Add one line each time you make a real trade-off.

- **Railway over Render for the backend:** _add your reason here._
- **pgvector on Neon instead of a dedicated vector DB:** keeps the stack to a single free database.
- **Two separate CI pipelines:** a change in one half does not rebuild the other.

## Contributing

This is a personal learning project, but feedback and suggestions are welcome. Open an issue to discuss an idea before sending a pull request.

## Author

**Jit**, backend-focused full-stack engineer based in Kolkata, India.

- LinkedIn:(https://www.linkedin.com/in/itz-jit-nath/)
- Portfolio: (https://personal-portfolio-neon-nine.vercel.app/)
- GitHub:(https://github.com/Jeet-web2026)
