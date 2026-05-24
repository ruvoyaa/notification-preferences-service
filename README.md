# Notification Preferences Service

Сервис управления предпочтениями уведомлений на `TypeScript + Node.js + PostgreSQL`.

Цель сервиса: быть единым источником правды для проверки, можно ли отправлять пользователю конкретное уведомление с учетом:

- дефолтных настроек;
- пользовательских overrides;
- quiet hours;
- глобальных политик по региону, типу уведомления и каналу.

## Стек

- TypeScript
- Node.js
- Fastify
- Prisma
- PostgreSQL
- Luxon
- Pino
- `node:test` + `tsx` loader
- Docker Compose

## Что реализовано

- `GET /users/:id/preferences` для получения effective preferences;
- `POST /users/:id/preferences` для обновления пользовательских настроек и quiet hours;
- `POST /evaluate` для принятия решения `allow/deny` с machine-readable reason;
- хранение user preferences, quiet hours и global policies в PostgreSQL;
- идемпотентное обновление настроек через unique constraints и upsert;
- timezone-aware обработка quiet hours;
- базовое structured logging;
- поведенческие тесты на ключевые бизнес-сценарии.

## Архитектура

- `src/domain` — доменные типы, каталог notification types, quiet hours logic, evaluate pipeline.
- `src/application` — use cases и repository ports.
- `src/infrastructure` — Prisma repositories и logger.
- `src/api` — Fastify routes и request validation.

Порядок проверки в `evaluate`:

1. глобальная политика;
2. пользовательский override;
3. quiet hours;
4. финальное решение.

## Структура данных

Основные сущности в базе:

- `User`
- `UserPreference`
- `QuietHours`
- `GlobalPolicy`

Ключевые enum-значения:

- `NotificationType`: `transactional_email`, `marketing_email`, `marketing_sms`, `marketing_push`
- `Channel`: `email`, `sms`, `push`, `messenger`
- `Region`: `EU`, `US`, `RU`, `OTHER`

## Локальный запуск

### Вариант 1. PostgreSQL уже есть на машине

1. Создать `.env`:

```bash
cp .env.example .env
```

2. Установить зависимости:

```bash
npm install
```

3. Подготовить PostgreSQL и базу.

Пример `DATABASE_URL`:

```env
DATABASE_URL="postgresql://notification_preferences:notification_preferences@127.0.0.1:5432/notification_preferences?schema=public"
PORT=3000
```

4. Сгенерировать Prisma client и применить схему:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

5. Собрать проект:

```bash
npm run build
```

6. Запустить сервис:

```bash
npm start
```

Сервис должен слушать:

```text
http://0.0.0.0:3000
```

### Вариант 2. Через Docker Compose

Если на машине доступен Docker:

```bash
docker compose up -d postgres
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run build
npm start
```

## Тесты

Запуск:

```bash
npm test
```

Фактически пройденный набор:

- defaults for a new user;
- idempotent update;
- quiet hours blocking;
- transactional email allowed outside quiet-hours restriction;
- global policy precedence;
- user preference blocking.

Текущий результат:

```text
6 tests passed
```

## Примеры API

### `GET /users/:id/preferences`

Пример:

```text
GET /users/user-1/preferences
```

### `POST /users/:id/preferences`

Пример тела:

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

Пример запроса:

```json
{
  "userId": "user-1",
  "notificationType": "marketing_push",
  "channel": "push",
  "region": "EU",
  "datetime": "2026-05-24T21:30:00Z"
}
```

Пример ответа:

```json
{
  "decision": "deny",
  "reason": "blocked_by_quiet_hours"
}
```

Поддерживаемые reasons:

- `allowed`
- `blocked_by_global_policy`
- `blocked_by_user_preference`
- `blocked_by_quiet_hours`

## Ключевые инженерные решения

- Дефолтные настройки вынесены в domain catalog, чтобы базовые правила были читаемыми и тестируемыми.
- Идемпотентность сделана через repository-level upsert и уникальные индексы.
- Quiet hours считаются в timezone пользователя через `Luxon`.
- Бизнес-логика отделена от HTTP-слоя и persistence.
- Тесты сделаны как behavior tests, а не snapshot tests.

## Чек-лист соответствия ТЗ

- [x] TypeScript по backend-коду
- [x] Node.js + PostgreSQL
- [x] Разделение domain / application / infrastructure / api
- [x] Дефолтные предпочтения для новых пользователей
- [x] Индивидуальные настройки пользователя
- [x] Global policies по региону / типу / каналу
- [x] Quiet hours с учетом timezone
- [x] Идемпотентность операций изменения настроек
- [x] `GET /users/:id/preferences`
- [x] `POST /users/:id/preferences`
- [x] `POST /evaluate`
- [x] Решение `allow / deny` и machine-readable reason
- [x] Доменные типы для notification type / channel / region
- [x] Базовое structured logging
- [x] Тесты на ключевое поведение
- [x] README с запуском, тестами, архитектурой и решениями
- [x] Docker-окружение подготовлено

## Что можно улучшить дальше

- добавить authN/authZ;
- добавить endpoints для управления global policies;
- добавить OpenAPI/Swagger;
- добавить audit trail изменений;
- добавить metrics и tracing;
- добавить интеграционные тесты с реальной БД.
