import type {
  Channel,
  DecisionReason,
  NotificationType,
  PreferenceDecision,
  Region,
} from "./types.js";

export type QuietHours = {
  from: string;
  to: string;
  timezone: string;
};

export type NotificationDefinition = {
  type: NotificationType;
  channel: Channel;
  defaultEnabled: boolean;
  respectsQuietHours: boolean;
};

export type UserPreferenceOverride = {
  userId: string;
  notificationType: NotificationType;
  channel: Channel;
  enabled: boolean;
};

export type GlobalPolicy = {
  region: Region;
  notificationType: NotificationType;
  channel: Channel;
  decision: PreferenceDecision;
};

export type EffectivePreference = {
  notificationType: NotificationType;
  channel: Channel;
  enabled: boolean;
  source: "default" | "user_override";
};

export type UserPreferencesView = {
  userId: string;
  preferences: EffectivePreference[];
  quietHours: QuietHours | null;
};

export type EvaluateInput = {
  userId: string;
  notificationType: NotificationType;
  channel: Channel;
  region: Region;
  datetime: string;
};

export type EvaluateResult = {
  decision: PreferenceDecision;
  reason: DecisionReason;
};
