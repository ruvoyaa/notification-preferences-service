import type { Channel, NotificationType } from "../../domain/types.js";
import type { QuietHours, UserPreferenceOverride } from "../../domain/models.js";
import type { UserPreferencesRepository } from "../../application/ports.js";

import { prisma } from "./prisma-client.js";

export class PrismaUserPreferencesRepository implements UserPreferencesRepository {
  async ensureUser(userId: string): Promise<void> {
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: { id: userId },
    });
  }

  async getUserOverrides(userId: string): Promise<UserPreferenceOverride[]> {
    const rows = await prisma.userPreference.findMany({
      where: { userId },
    });

    return rows.map((row) => ({
      userId: row.userId,
      notificationType: row.notificationType as NotificationType,
      channel: row.channel as Channel,
      enabled: row.enabled,
    }));
  }

  async upsertUserPreference(input: {
    userId: string;
    notificationType: NotificationType;
    channel: Channel;
    enabled: boolean;
  }): Promise<void> {
    await prisma.userPreference.upsert({
      where: {
        userId_notificationType_channel: {
          userId: input.userId,
          notificationType: input.notificationType,
          channel: input.channel,
        },
      },
      update: { enabled: input.enabled },
      create: {
        userId: input.userId,
        notificationType: input.notificationType,
        channel: input.channel,
        enabled: input.enabled,
      },
    });
  }

  async getQuietHours(userId: string): Promise<QuietHours | null> {
    const row = await prisma.quietHours.findUnique({
      where: { userId },
    });

    if (!row) {
      return null;
    }

    return {
      from: row.fromTime,
      to: row.toTime,
      timezone: row.timezone,
    };
  }

  async upsertQuietHours(userId: string, quietHours: QuietHours): Promise<void> {
    await prisma.quietHours.upsert({
      where: { userId },
      update: {
        fromTime: quietHours.from,
        toTime: quietHours.to,
        timezone: quietHours.timezone,
      },
      create: {
        userId,
        fromTime: quietHours.from,
        toTime: quietHours.to,
        timezone: quietHours.timezone,
      },
    });
  }
}
