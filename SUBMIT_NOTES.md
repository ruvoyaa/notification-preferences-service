# Submit Notes

## Что это за проект

`Notification Preferences Service` — компактный backend-сервис, который определяет, можно ли отправлять пользователю конкретное уведомление, с учетом:

- дефолтных настроек;
- пользовательских overrides;
- quiet hours;
- глобальных политик.

## Что реализовано

- REST API для чтения preferences;
- REST API для обновления preferences и quiet hours;
- REST API для `evaluate` c `allow / deny` и reason;
- PostgreSQL schema через Prisma;
- domain-driven разделение на `domain / application / infrastructure / api`;
- идемпотентные обновления через upsert и уникальные ограничения;
- timezone-aware quiet hours;
- behavior tests на ключевые бизнес-сценарии.

## Что проверено

- ключевая бизнес-логика покрыта тестами;
- сценарии defaults / idempotency / quiet hours / global policy / user preference blocking проходят.

## На что обратить внимание при ревью

- evaluate pipeline сделан детерминированным и расширяемым;
- дефолты вынесены в domain catalog;
- типы notification/channel/region не размазаны строками по коду;
- persistence и HTTP-слой отделены от бизнес-логики.

## Что можно было бы добавить дальше

- authN/authZ;
- endpoints для управления global policies;
- OpenAPI/Swagger;
- audit trail;
- integration tests с реальной БД;
- observability beyond basic logging.
