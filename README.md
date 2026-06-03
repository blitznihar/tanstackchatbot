# TanStack Chatbot

A ChatGPT-like starter built with React, TypeScript, Vite, TanStack Router, and TanStack Query.

## Run locally

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5173.

## Use your local Docker models

The app is configured for Docker's local OpenAI-compatible model API:

- Base URL: `http://localhost:12434/engines/v1`
- Default model: `ai/gpt-oss:latest`

The UI includes a model selector for:

- `ai/gpt-oss:latest`
- `docker.io/ai/ministral3:14B`
- `docker.io/ai/qwen3-vl:latest`
- `docker.io/ai/gemma4:latest`

To override the default backend or model:

```sh
cp .env.example .env.local
```

Edit `.env.local`, then restart `npm run dev`.

If Docker is not running or port `12434` is unavailable, the app falls back to mock mode.

## Developer tools

This project includes:

- TanStack Router
- TanStack Query
- TanStack Router Devtools
- TanStack Query Devtools
- TypeScript
- ESLint
- Vite

Useful checks:

```sh
npm run lint
npm run build
```
