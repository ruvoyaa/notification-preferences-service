import { buildEffectivePreferences } from "../../domain/preferences.js";
import type { UserPreferencesView } from "../../domain/models.js";
import type { UserPreferencesRepository } from "../ports.js";

export class GetUserPreferencesUseCase {
  constructor(private readonly repository: UserPreferencesRepository) {}

  async execute(userId: string): Promise<UserPreferencesView> {
    await this.repository.ensureUser(userId);

    const [overrides, quietHours] = await Promise.all([
      this.repository.getUserOverrides(userId),
      this.repository.getQuietHours(userId),
    ]);

    return buildEffectivePreferences(userId, overrides, quietHours);
  }
}
