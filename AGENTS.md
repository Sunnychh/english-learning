# Instructions for AI Coding Agents

This repository is a **Next.js + Prisma + PostgreSQL** English vocabulary learning app.

## When the user asks to set up, run, or fix the dev environment

1. Read **`docs/AI-SETUP.md`** and follow it exactly.
2. Run **`./scripts/setup.sh`** from the repo root (after obtaining user secrets).
3. Do **not** invent `VOLCENGINE_API_KEY` or `VOLCENGINE_MODEL_ID`.

## Required user-provided secrets (only these)

- `VOLCENGINE_API_KEY`
- `VOLCENGINE_MODEL_ID`

Everything else (Postgres URL, `NEXTAUTH_SECRET`, Docker DB) is handled by the setup script unless the user supplies `DATABASE_URL` explicitly.

## Standard commands

```bash
# One-shot setup (user keys via env or .env)
export VOLCENGINE_API_KEY="..."
export VOLCENGINE_MODEL_ID="..."
./scripts/setup.sh

# Dev server
npm run dev
```

## Quick reference

| Task | Command |
|------|---------|
| Full setup | `./scripts/setup.sh` |
| Fast setup (no seed) | `SKIP_SEED=1 ./scripts/setup.sh` |
| External DB | `USE_DOCKER_DB=0 DATABASE_URL=... ./scripts/setup.sh --skip-docker` |
| Tests | `npm test` |
| Build | `npm run build` (Node ≥ 20.9) |

## Do not commit

- `.env`
- `node_modules/`, `.next/`

## Product docs

- Chinese progress doc: `docs/产品全景与实现进度.md`
- Human README: `README.md`
