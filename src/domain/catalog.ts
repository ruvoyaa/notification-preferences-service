import type { NotificationDefinition, NotificationType } from "./models.js";

export const notificationDefinitions: Record<NotificationType, NotificationDefinition> = {
  transactional_email: {
    type: "transactional_email",
    channel: "email",
    defaultEnabled: true,
    respectsQuietHours: false,
  },
  marketing_email: {
    type: "marketing_email",
    channel: "email",
    defaultEnabled: false,
    respectsQuietHours: true,
  },
  marketing_sms: {
    type: "marketing_sms",
    channel: "sms",
    defaultEnabled: false,
    respectsQuietHours: true,
  },
  marketing_push: {
    type: "marketing_push",
    channel: "push",
    defaultEnabled: true,
    respectsQuietHours: true,
  },
};

export const notificationDefinitionList = Object.values(notificationDefinitions);
