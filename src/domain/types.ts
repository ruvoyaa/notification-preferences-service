export const channels = ["email", "sms", "push", "messenger"] as const;
export type Channel = (typeof channels)[number];

export const notificationTypes = [
  "transactional_email",
  "marketing_email",
  "marketing_sms",
  "marketing_push",
] as const;
export type NotificationType = (typeof notificationTypes)[number];

export const regions = ["EU", "US", "RU", "OTHER"] as const;
export type Region = (typeof regions)[number];

export const preferenceDecisions = ["allow", "deny"] as const;
export type PreferenceDecision = (typeof preferenceDecisions)[number];

export const decisionReasons = [
  "allowed",
  "blocked_by_global_policy",
  "blocked_by_user_preference",
  "blocked_by_quiet_hours",
] as const;
export type DecisionReason = (typeof decisionReasons)[number];
