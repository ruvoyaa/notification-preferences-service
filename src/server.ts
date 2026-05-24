import { buildApp } from "./api/app.js";

const port = Number(process.env.PORT ?? 3000);
const host = "0.0.0.0";

const app = buildApp();

app
  .listen({ port, host })
  .catch(async (error) => {
    app.log.error(error);
    await app.close();
    process.exit(1);
  });
