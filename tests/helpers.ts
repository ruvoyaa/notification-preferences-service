import type {
  GlobalPolicy,
  QuietHours,
  UserPreferenceOverride,
} from "../src/domain/models.js";
import type { Channel, NotificationType, Region } from "../src/domain/types.js";
import type {
  GlobalPolicyRepository,
  Logger,
  UserPreferencesRepository,
} from "../src/application/ports.js";

export class InMemoryUserPreferencesRepository implements UserPreferencesRepository {
  private readonly users = new Set<string>();
  private readonly overrides = new Map<string, UserPreferenceOverride>();
  private readonly quietHours = new Map<string, QuietHours>();

  async ensureUser(userId: string): Promise<void> {
    this.users.add(userId);
  }

  async getUserOverrides(userId: string): Promise<UserPreferenceOverride[]> {
    return [...this.overrides.values()].filter((item) => item.userId === userId);
  }

  async upsertUserPreference(input: {
    userId: string;
    notificationType: NotificationType;
    channel: Channel;
    enabled: boolean;
  }): Promise<void> {
    const key = `${input.userId}:${input.notificationType}:${input.channel}`;
    this.overrides.set(key, { ...input });
  }

  async getQuietHours(userId: string): Promise<QuietHours | null> {
    return this.quietHours.get(userId) ?? null;
  }

  async upsertQuietHours(userId: string, quietHours: QuietHours): Promise<void> {
    this.quietHours.set(userId, quietHours);
  }
}

export class InMemoryGlobalPolicyRepository implements GlobalPolicyRepository {
  private readonly policies: GlobalPolicy[] = [];

  seed(policy: GlobalPolicy): void {
    this.policies.push(policy);
  }

  async listPolicies(region: Region): Promise<GlobalPolicy[]> {
    return this.policies.filter((item) => item.region === region);
  }
}

export const noopLogger: Logger = {
  info: () => undefined,
};
