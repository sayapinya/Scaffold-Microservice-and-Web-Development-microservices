import { Elysia } from "elysia";
import { config } from "./config";
import { checkDatabaseReady } from "./db/client";

export const app = new Elysia().get("/health", ({ set }) => {
  try {
    const dbReady = checkDatabaseReady();
    if (!dbReady) {
      set.status = 503;
      return {
        status: "error",
        service: config.serviceName,
        database: config.databasePath,
        dbReady: false,
      };
    }

    return {
      status: "ok",
      service: config.serviceName,
      database: config.databasePath,
      dbReady: true,
    };
  } catch {
    set.status = 503;
    return {
      status: "error",
      service: config.serviceName,
      database: config.databasePath,
      dbReady: false,
    };
  }
});