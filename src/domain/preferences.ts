import { notificationDefinitionList, notificationDefinitions } from "./catalog.js";
import { isWithinQuietHours } from "./quiet-hours.js";

import type {
  EvaluateInput,
  EvaluateResult,
  GlobalPolicy,
  UserPreferenceOverride,
  UserPreferencesView,
} from "./models.js";

export const buildEffectivePreferences = (
  userId: string,
  overrides: UserPreferenceOverride[],
  quietHours: UserPreferencesView["quietHours"],
): UserPreferencesView => {
  const overrideMap = new Map(
    overrides.map((override) => [
      `${override.notificationType}:${override.channel}`,
      override,
    ]),
  );

  return {
    userId,
    preferences: notificationDefinitionList.map((definition) => {
      const override = overrideMap.get(`${definition.type}:${definition.channel}`);

      return {
        notificationType: definition.type,
        channel: definition.channel,
        enabled: override?.enabled ?? definition.defaultEnabled,
        source: override ? "user_override" : "default",
      };
    }),
    quietHours,
  };
};

export const evaluatePreference = (
  input: EvaluateInput,
  overrides: UserPreferenceOverride[],
  quietHours: UserPreferencesView["quietHours"],
  policies: GlobalPolicy[],
): EvaluateResult => {
  const definition = notificationDefinitions[input.notificationType];

  if (definition.channel !== input.channel) {
    throw new Error("Notification type/channel mismatch");
  }

  const policy = policies.find(
    (item) =>
      item.region === input.region &&
      item.notificationType === input.notificationType &&
      item.channel === input.channel,
  );

  if (policy?.decision === "deny") {
    return { decision: "deny", reason: "blocked_by_global_policy" };
  }

  const override = overrides.find(
    (item) =>
      item.notificationType === input.notificationType && item.channel === input.channel,
  );
  const enabled = override?.enabled ?? definition.defaultEnabled;

  if (!enabled) {
    return { decision: "deny", reason: "blocked_by_user_preference" };
  }

  if (quietHours && definition.respectsQuietHours && isWithinQuietHours(quietHours, input.datetime)) {
    return { decision: "deny", reason: "blocked_by_quiet_hours" };
  }

  return { decision: "allow", reason: "allowed" };
};
