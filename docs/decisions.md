# Key Decisions

## Fastify Instead Of Express

Fastify keeps the HTTP layer small and typed without adding much overhead.

## Prisma Instead Of TypeORM

Prisma gives a clear schema, strong generated types, and straightforward upsert semantics for idempotent commands.

## Defaults In Domain Catalog

Default notification behavior is modeled explicitly in code rather than hidden in seed data. This makes the base business rules readable and testable.

## REST Instead Of GraphQL

The task only needs a small and easy-to-check API surface. REST is simpler to review under time constraints.
