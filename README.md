# Notification Preferences Service

Production-like backend service for managing notification preferences across channels with support for defaults, user overrides, quiet hours, and regional policies.

## Stack

- TypeScript
- Node.js
- Fastify
- Prisma
- PostgreSQL
- Vitest
- Luxon
- Pino
- Docker Compose

## Run

1. Copy `.env.example` to `.env`.
2. Install dependencies:

```bash
npm install
```

3. Start PostgreSQL:

```bash
docker compose up -d postgres
```

4. Run migrations and generate Prisma client:

```bash
npx prisma migrate dev --name init
```

5. Start the app:

```bash
npm run dev
```

Service will be available at `http://localhost:3000`.

## Tests

```bash
npm test
```

## API

### `GET /users/:id/preferences`

Returns effective user preferences and quiet hours.

### `POST /users/:id/preferences`

Request example:

```json
{
  "preferences": [
    {
      "notificationType": "marketing_email",
      "channel": "email",
      "enabled": true
    }
  ],
  "quietHours": {
    "from": "22:00",
    "to": "08:00",
    "timezone": "Europe/Amsterdam"
  }
}
```

### `POST /evaluate`

Request example:

```json
{
  "userId": "user-1",
  "notificationType": "marketing_push",
  "channel": "push",
  "region": "EU",
  "datetime": "2026-05-24T21:30:00Z"
}
```

Response example:

```json
{
  "decision": "deny",
  "reason": "blocked_by_quiet_hours"
}
```

## Architecture

- `src/domain` contains the notification catalog, evaluation rules, domain models, and quiet-hours logic.
- `src/application` contains use cases and repository ports.
- `src/infrastructure` contains Prisma repositories and structured logging.
- `src/api` contains HTTP routes and request validation.

The evaluation pipeline is deterministic:

1. global policy check
2. user override check
3. quiet hours check
4. final decision

## Engineering Decisions

- Defaults are encoded in the domain catalog to keep the source of truth explicit and easy to test.
- User preference updates are idempotent through repository-level upserts and unique constraints.
- Quiet hours are evaluated in the user's timezone with Luxon.
- Tests focus on behavior rather than snapshots.

## Production Follow-Ups

- add authN/authZ and admin policy management endpoints;
- add OpenAPI generation and contract tests;
- add DB-backed audit trail for preference changes;
- add metrics and tracing;
- add pagination and filtering if the notification catalog grows.
