import Fastify from "fastify";
import sensible from "@fastify/sensible";
import { ZodError } from "zod";

import { GetUserPreferencesUseCase } from "../application/use-cases/get-user-preferences.js";
import { UpdateUserPreferencesUseCase } from "../application/use-cases/update-user-preferences.js";
import { EvaluateNotificationUseCase } from "../application/use-cases/evaluate-notification.js";
import { logger } from "../infrastructure/logger.js";
import { PrismaGlobalPolicyRepository } from "../infrastructure/persistence/prisma-global-policy-repository.js";
import { PrismaUserPreferencesRepository } from "../infrastructure/persistence/prisma-user-preferences-repository.js";
import {
  evaluateSchema,
  updatePreferencesSchema,
  userIdParamSchema,
} from "./schemas.js";

export const buildApp = () => {
  const app = Fastify({
    loggerInstance: logger,
  });

  const preferencesRepository = new PrismaUserPreferencesRepository();
  const policyRepository = new PrismaGlobalPolicyRepository();

  const getUserPreferences = new GetUserPreferencesUseCase(preferencesRepository);
  const updateUserPreferences = new UpdateUserPreferencesUseCase(
    preferencesRepository,
    logger,
  );
  const evaluateNotification = new EvaluateNotificationUseCase(
    preferencesRepository,
    policyRepository,
    logger,
  );

  app.register(sensible);

  app.get("/health", async () => ({ status: "ok" }));

  app.get("/users/:id/preferences", async (request) => {
    const params = userIdParamSchema.parse(request.params);

    return getUserPreferences.execute(params.id);
  });

  app.post("/users/:id/preferences", async (request, reply) => {
    const params = userIdParamSchema.parse(request.params);
    const body = updatePreferencesSchema.parse(request.body);

    await updateUserPreferences.execute({
      userId: params.id,
      preferences: body.preferences,
      quietHours: body.quietHours,
    });

    reply.code(204);
  });

  app.post("/evaluate", async (request) => {
    const body = evaluateSchema.parse(request.body);

    return evaluateNotification.execute(body);
  });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError || error.message.includes("mismatch")) {
      reply.status(400).send({
        message: error.message,
      });
      return;
    }

    reply.status(500).send({
      message: "Internal Server Error",
    });
  });

  return app;
};
