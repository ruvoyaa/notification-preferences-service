import { evaluatePreference } from "../../domain/preferences.js";
import type { EvaluateInput, EvaluateResult } from "../../domain/models.js";
import type { GlobalPolicyRepository, Logger, UserPreferencesRepository } from "../ports.js";

export class EvaluateNotificationUseCase {
  constructor(
    private readonly preferencesRepository: UserPreferencesRepository,
    private readonly policyRepository: GlobalPolicyRepository,
    private readonly logger: Logger,
  ) {}

  async execute(input: EvaluateInput): Promise<EvaluateResult> {
    await this.preferencesRepository.ensureUser(input.userId);

    const [overrides, quietHours, policies] = await Promise.all([
      this.preferencesRepository.getUserOverrides(input.userId),
      this.preferencesRepository.getQuietHours(input.userId),
      this.policyRepository.listPolicies(input.region),
    ]);

    const result = evaluatePreference(input, overrides, quietHours, policies);

    this.logger.info(
      {
        userId: input.userId,
        notificationType: input.notificationType,
        channel: input.channel,
        region: input.region,
        decision: result.decision,
        reason: result.reason,
      },
      "notification evaluated",
    );

    return result;
  }
}
