import type { GlobalPolicyRepository } from "../../application/ports.js";
import type { Channel, NotificationType, Region } from "../../domain/types.js";
import type { GlobalPolicy } from "../../domain/models.js";

import { prisma } from "./prisma-client.js";

export class PrismaGlobalPolicyRepository implements GlobalPolicyRepository {
  async listPolicies(region: Region): Promise<GlobalPolicy[]> {
    const rows = await prisma.globalPolicy.findMany({
      where: { region },
    });

    return rows.map((row) => ({
      region: row.region as Region,
      notificationType: row.notificationType as NotificationType,
      channel: row.channel as Channel,
      decision: row.decision,
    }));
  }
}
