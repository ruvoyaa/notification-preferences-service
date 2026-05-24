# Short Plan

1. Settle the core domain model for notification types, channels, defaults, overrides, policies, and quiet hours.
2. Implement deterministic evaluation logic with explicit reasons.
3. Expose a small REST API with validation and structured logging.
4. Back the service with PostgreSQL via Prisma and use upserts for idempotency.
5. Cover key scenarios with behavior-oriented tests.
