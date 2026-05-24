import { notificationDefinitions } from "../../domain/catalog.js";
import type { QuietHours } from "../../domain/models.js";
import type { Channel, NotificationType } from "../../domain/types.js";
import type { Logger, UserPreferencesRepository } from "../ports.js";

export type PreferenceToggle = {
  notificationType: NotificationType;
  channel: Channel;
  enabled: boolean;
};

export type UpdateUserPreferencesCommand = {
  userId: string;
  preferences?: PreferenceToggle[];
  quietHours?: QuietHours;
};

export class UpdateUserPreferencesUseCase {
  constructor(
    private readonly repository: UserPreferencesRepository,
    private readonly logger: Logger,
  ) {}

  async execute(command: UpdateUserPreferencesCommand): Promise<void> {
    await this.repository.ensureUser(command.userId);

    for (const preference of command.preferences ?? []) {
      const definition = notificationDefinitions[preference.notificationType];

      if (definition.channel !== preference.channel) {
        throw new Error("Notification type/channel mismatch");
      }

      await this.repository.upsertUserPreference({
        userId: command.userId,
        notificationType: preference.notificationType,
        channel: preference.channel,
        enabled: preference.enabled,
      });
    }

    if (command.quietHours) {
      await this.repository.upsertQuietHours(command.userId, command.quietHours);
    }

    this.logger.info(
      {
        userId: command.userId,
        preferencesUpdated: command.preferences?.length ?? 0,
        quietHoursUpdated: Boolean(command.quietHours),
      },
      "user preferences updated",
    );
  }
}
