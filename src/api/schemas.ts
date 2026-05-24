import { z } from "zod";

import { channels, notificationTypes, regions } from "../domain/types.js";

const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const userIdParamSchema = z.object({
  id: z.string().min(1),
});

export const quietHoursSchema = z.object({
  from: z.string().regex(timePattern),
  to: z.string().regex(timePattern),
  timezone: z.string().min(1),
});

export const updatePreferencesSchema = z.object({
  preferences: z
    .array(
      z.object({
        notificationType: z.enum(notificationTypes),
        channel: z.enum(channels),
        enabled: z.boolean(),
      }),
    )
    .optional(),
  quietHours: quietHoursSchema.optional(),
});

export const evaluateSchema = z.object({
  userId: z.string().min(1),
  notificationType: z.enum(notificationTypes),
  channel: z.enum(channels),
  region: z.enum(regions),
  datetime: z.string().datetime(),
});
