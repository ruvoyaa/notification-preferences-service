import { DateTime } from "luxon";

import type { QuietHours } from "./models.js";

export const isWithinQuietHours = (
  quietHours: QuietHours,
  isoDatetime: string,
): boolean => {
  const datetime = DateTime.fromISO(isoDatetime, { setZone: true });

  if (!datetime.isValid) {
    throw new Error("Invalid datetime");
  }

  const zoned = datetime.setZone(quietHours.timezone);
  if (!zoned.isValid) {
    throw new Error("Invalid quiet hours timezone");
  }

  const [fromHour, fromMinute] = quietHours.from.split(":").map(Number);
  const [toHour, toMinute] = quietHours.to.split(":").map(Number);

  const minutesNow = zoned.hour * 60 + zoned.minute;
  const fromMinutes = fromHour * 60 + fromMinute;
  const toMinutes = toHour * 60 + toMinute;

  if (fromMinutes === toMinutes) {
    return true;
  }

  if (fromMinutes < toMinutes) {
    return minutesNow >= fromMinutes && minutesNow < toMinutes;
  }

  return minutesNow >= fromMinutes || minutesNow < toMinutes;
};
