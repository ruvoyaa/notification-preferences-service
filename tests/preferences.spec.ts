import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { EvaluateNotificationUseCase } from "../src/application/use-cases/evaluate-notification.js";
import { GetUserPreferencesUseCase } from "../src/application/use-cases/get-user-preferences.js";
import { UpdateUserPreferencesUseCase } from "../src/application/use-cases/update-user-preferences.js";
import {
  InMemoryGlobalPolicyRepository,
  InMemoryUserPreferencesRepository,
  noopLogger,
} from "./helpers.js";

describe("Notification preferences service", () => {
  it("returns defaults for a new user", async () => {
    const repository = new InMemoryUserPreferencesRepository();
    const useCase = new GetUserPreferencesUseCase(repository);

    const result = await useCase.execute("user-1");

    assert.deepEqual(result.preferences, [
      {
        notificationType: "transactional_email",
        channel: "email",
        enabled: true,
        source: "default",
      },
      {
        notificationType: "marketing_email",
        channel: "email",
        enabled: false,
        source: "default",
      },
      {
        notificationType: "marketing_sms",
        channel: "sms",
        enabled: false,
        source: "default",
      },
      {
        notificationType: "marketing_push",
        channel: "push",
        enabled: true,
        source: "default",
      },
    ]);
    assert.equal(result.quietHours, null);
  });

  it("updates user preferences idempotently", async () => {
    const repository = new InMemoryUserPreferencesRepository();
    const updateUseCase = new UpdateUserPreferencesUseCase(repository, noopLogger);
    const getUseCase = new GetUserPreferencesUseCase(repository);

    await updateUseCase.execute({
      userId: "user-1",
      preferences: [
        {
          notificationType: "marketing_email",
          channel: "email",
          enabled: true,
        },
      ],
    });

    await updateUseCase.execute({
      userId: "user-1",
      preferences: [
        {
          notificationType: "marketing_email",
          channel: "email",
          enabled: true,
        },
      ],
    });

    const result = await getUseCase.execute("user-1");
    const marketingEmail = result.preferences.find(
      (item) => item.notificationType === "marketing_email",
    );

    assert.ok(marketingEmail);
    assert.equal(marketingEmail.enabled, true);
    assert.equal(marketingEmail.source, "user_override");
  });

  it("blocks marketing notifications during quiet hours", async () => {
    const repository = new InMemoryUserPreferencesRepository();
    const policyRepository = new InMemoryGlobalPolicyRepository();
    const updateUseCase = new UpdateUserPreferencesUseCase(repository, noopLogger);
    const evaluateUseCase = new EvaluateNotificationUseCase(
      repository,
      policyRepository,
      noopLogger,
    );

    await updateUseCase.execute({
      userId: "user-1",
      quietHours: {
        from: "22:00",
        to: "08:00",
        timezone: "Europe/Amsterdam",
      },
    });

    const result = await evaluateUseCase.execute({
      userId: "user-1",
      notificationType: "marketing_push",
      channel: "push",
      region: "EU",
      datetime: "2026-05-24T21:30:00Z",
    });

    assert.deepEqual(result, {
      decision: "deny",
      reason: "blocked_by_quiet_hours",
    });
  });

  it("keeps transactional email allowed during quiet hours", async () => {
    const repository = new InMemoryUserPreferencesRepository();
    const policyRepository = new InMemoryGlobalPolicyRepository();
    const updateUseCase = new UpdateUserPreferencesUseCase(repository, noopLogger);
    const evaluateUseCase = new EvaluateNotificationUseCase(
      repository,
      policyRepository,
      noopLogger,
    );

    await updateUseCase.execute({
      userId: "user-1",
      quietHours: {
        from: "22:00",
        to: "08:00",
        timezone: "Europe/Amsterdam",
      },
    });

    const result = await evaluateUseCase.execute({
      userId: "user-1",
      notificationType: "transactional_email",
      channel: "email",
      region: "EU",
      datetime: "2026-05-24T21:30:00Z",
    });

    assert.deepEqual(result, {
      decision: "allow",
      reason: "allowed",
    });
  });

  it("applies global policies before user preferences", async () => {
    const repository = new InMemoryUserPreferencesRepository();
    const policyRepository = new InMemoryGlobalPolicyRepository();
    const updateUseCase = new UpdateUserPreferencesUseCase(repository, noopLogger);
    const evaluateUseCase = new EvaluateNotificationUseCase(
      repository,
      policyRepository,
      noopLogger,
    );

    policyRepository.seed({
      region: "EU",
      notificationType: "marketing_sms",
      channel: "sms",
      decision: "deny",
    });

    await updateUseCase.execute({
      userId: "user-1",
      preferences: [
        {
          notificationType: "marketing_sms",
          channel: "sms",
          enabled: true,
        },
      ],
    });

    const result = await evaluateUseCase.execute({
      userId: "user-1",
      notificationType: "marketing_sms",
      channel: "sms",
      region: "EU",
      datetime: "2026-05-24T10:00:00Z",
    });

    assert.deepEqual(result, {
      decision: "deny",
      reason: "blocked_by_global_policy",
    });
  });

  it("blocks notifications disabled by user preference", async () => {
    const repository = new InMemoryUserPreferencesRepository();
    const policyRepository = new InMemoryGlobalPolicyRepository();
    const updateUseCase = new UpdateUserPreferencesUseCase(repository, noopLogger);
    const evaluateUseCase = new EvaluateNotificationUseCase(
      repository,
      policyRepository,
      noopLogger,
    );

    await updateUseCase.execute({
      userId: "user-1",
      preferences: [
        {
          notificationType: "marketing_push",
          channel: "push",
          enabled: false,
        },
      ],
    });

    const result = await evaluateUseCase.execute({
      userId: "user-1",
      notificationType: "marketing_push",
      channel: "push",
      region: "EU",
      datetime: "2026-05-24T10:00:00Z",
    });

    assert.deepEqual(result, {
      decision: "deny",
      reason: "blocked_by_user_preference",
    });
  });
});
