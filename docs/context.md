# Project Context

## Goal

Build a compact production-like backend service that acts as a single source of truth for notification preferences.

## Scope

- REST API for reading user preferences
- idempotent updates for user preference overrides
- quiet hours handling with timezone awareness
- evaluation endpoint with machine-readable reason
- PostgreSQL schema with migrations-ready Prisma setup
- behavior tests for core business rules

## Out Of Scope

- authentication and authorization
- admin UI
- asynchronous delivery pipeline
- metrics backend and tracing backend
- advanced policy DSL

## Constraints

- keep the solution lightweight enough for a test assignment;
- still show clear separation between domain, application, API, and infrastructure;
- keep original requirement artifacts inside project docs, but out of git history.
