# CollabFlow

CollabFlow is a Google Docs-inspired collaborative workspace built as a production-oriented full-stack monorepo. It uses React, TypeScript, Express, Socket.io, PostgreSQL, Prisma, Redis, S3-compatible direct uploads, and a CRDT collaboration model with Yjs/Tiptap.

This repository is structured for portfolio demonstration and continued production hardening. It avoids unsupported benchmark claims; load-test scripts and report templates are included so measured results can be recorded later.

## Architecture

```mermaid
flowchart LR
  Browser[React web app] -->|REST| API[Express API]
  Browser -->|Socket.io| Realtime[Socket.io gateway]
  API --> Prisma[Prisma ORM]
  Prisma --> Postgres[(PostgreSQL/RDS)]
  API --> Redis[(Redis/ElastiCache)]
  Realtime --> Redis
  API --> S3[(S3 file assets)]
  CDN[CloudFront] --> Browser
```

## Collaboration Model

CollabFlow uses Yjs with Tiptap collaboration bindings. Yjs is a CRDT-based model, not classic Operational Transformation. Document updates are broadcast over authorized Socket.io document rooms named `document:{documentId}`, cached ephemerally in Redis, and persisted as batched incremental updates plus periodic snapshots in PostgreSQL.

## Features Implemented In This Foundation

- JWT auth architecture with refresh-token rotation, Argon2 password hashing, secure cookies, rate limiting, and current-user endpoint.
- Prisma data model for users, workspaces, documents, collaborators, operations, snapshots, versions, comments, files, activity logs, notifications, share links, preferences, and soft deletes.
- Document CRUD, trash/restore, duplicate, starring, search, pagination, sharing roles, comments, versions, activity, and S3 presign endpoints.
- Backend permission enforcement through reusable authorization helpers.
- Socket.io auth, authorized document rooms, presence, cursors, comments, title events, Yjs update broadcasting, Redis adapter support, and graceful shutdown.
- React dashboard, editor shell, share dialog, comments panel, version panel, presence indicators, save/connection state, and route-level pages.
- Docker Compose for PostgreSQL, Redis, API, and web.
- GitHub Actions CI scaffold and Artillery load-test scenarios.

## Monorepo

```text
apps/
  api/        Express, Prisma, Socket.io, workers
  web/        React, Vite, Tiptap, TanStack Query
packages/
  shared/     Zod schemas, shared types, socket event contracts
infrastructure/
  aws/        Production deployment notes
  docker/     Dockerfiles
  nginx/      Reverse proxy example
docs/         Additional architecture and benchmark docs
```

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment examples:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

3. Start PostgreSQL and Redis:

```bash
docker compose up postgres redis
```

4. Run database migrations:

```bash
npm run prisma:migrate --workspace @collabflow/api
```

5. Start development servers:

```bash
npm run dev --workspace @collabflow/api
npm run dev --workspace @collabflow/web
```

Web: `http://localhost:5173`

API: `http://localhost:4000`

## Docker

```bash
docker compose up --build
```

The compose file starts PostgreSQL, Redis, API, and web services with health checks and named volumes.

## Verification

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Socket and database integration tests expect PostgreSQL and Redis to be running.

## Load Testing

Artillery scenarios live in `load-tests/artillery.yml`.

```bash
npx artillery run load-tests/artillery.yml --output load-tests/results/latest.json
```

Record actual metrics in `load-tests/REPORT.md`. Do not add performance claims without measured evidence.

## AWS Deployment Overview

Production is designed around CloudFront, S3 static assets, an Application Load Balancer, EC2 Auto Scaling Groups, Node.js API instances, RDS PostgreSQL, ElastiCache Redis, S3 private file assets, ACM certificates, Route 53, CloudWatch logs, and Secrets Manager. Use IAM roles rather than static AWS credentials.

See `infrastructure/aws/README.md`.

## Known Limitations

- Email verification and password reset are implemented as provider-neutral service interfaces; connect SES, Postmark, or another provider before production use.
- The included Yjs persistence path is intentionally conservative and should be validated under realistic editing load.
- Benchmark results are not claimed until load tests are run in the target environment.

## Recommended Improvements

- Add OpenTelemetry traces and RED metrics dashboards.
- Add CloudFront signed URL support for private downloads.
- Add richer version diff previews.
- Add a dedicated background worker deployment for snapshot consolidation and email notifications.
