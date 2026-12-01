# SourceSense.ai

> Give it a document or a topic, then ask questions and get answers grounded in that source.

![CI Backend](https://github.com/<your-username>/<repo>/actions/workflows/backend.yml/badge.svg)
![CI Frontend](https://github.com/<your-username>/<repo>/actions/workflows/frontend.yml/badge.svg)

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
| CI pipelines for frontend and backend | 🚧 In progress |
| Document upload and ingestion | 📋 Planned |
| Chunking and embeddings stored in pgvector | 📋 Planned |
| Question answering over a document (RAG) | 📋 Planned |
| Source citations in answers | 📋 Planned |
| Topic-based Q&A | 📋 Planned |
| Agentic workflows (tool use, multi-step reasoning) | 📋 Planned |
| Evaluation of answer quality | 📋 Planned |

> Update this table as you ship. Honest status beats an inflated feature list.

## Architecture

_Add an architecture diagram here (a Mermaid block or an image in `/docs`). A good first version:_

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

_Adjust to match your actual folder names._

## Getting started

### Prerequisites

- Node.js (version: _fill in_)
- A Neon PostgreSQL database with the `pgvector` extension enabled
- API key for Groq and/or Gemini

### 1. Clone

```bash
git clone https://github.com/<your-username>/<repo>.git
cd <repo>
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env     # then fill in the values
npm run start:dev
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

### Backend (`backend/.env`)

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `GROQ_API_KEY` | Groq API key |
| `GEMINI_API_KEY` | Gemini API key |
| `PORT` | Server port |

### Frontend (`frontend/.env`)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend API |

_Never commit real keys. Keep `.env.example` files with placeholder values only._

## CI/CD and branching

- Day-to-day work happens on the `development` branch.
- Each push triggers the CI workflow for the part that changed (`frontend.yml` or `backend.yml`).
- Opening a PR from `development` to `main` runs the full CI for both frontend and backend.
- When the checks pass, `development` merges into `main` automatically.
- Frontend deploys to Vercel and backend deploys to Railway.

## Roadmap

- [x] Project setup and first push
- [ ] CI/CD pipelines for frontend and backend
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

- LinkedIn: _add link_
- Portfolio: _add link_
- GitHub: _add link_