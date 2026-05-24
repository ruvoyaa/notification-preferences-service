import type {
  GlobalPolicy,
  QuietHours,
  UserPreferenceOverride,
} from "../domain/models.js";
import type { Channel, NotificationType, Region } from "../domain/types.js";

export interface UserPreferencesRepository {
  ensureUser(userId: string): Promise<void>;
  getUserOverrides(userId: string): Promise<UserPreferenceOverride[]>;
  upsertUserPreference(input: {
    userId: string;
    notificationType: NotificationType;
    channel: Channel;
    enabled: boolean;
  }): Promise<void>;
  getQuietHours(userId: string): Promise<QuietHours | null>;
  upsertQuietHours(userId: string, quietHours: QuietHours): Promise<void>;
}

export interface GlobalPolicyRepository {
  listPolicies(region: Region): Promise<GlobalPolicy[]>;
}

export interface Logger {
  info(payload: Record<string, unknown>, message: string): void;
}
