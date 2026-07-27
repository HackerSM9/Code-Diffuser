import type { Express } from "express";
import { type Server } from "http";

/**
 * The JEE Exam Simulator is a fully client-side application.
 * It loads, validates, and grades exams entirely in the browser using
 * the fixed v1.0 JSON schema, and persists progress in localStorage.
 * No backend/database endpoints are required for core functionality.
 *
 * A lightweight health check route is kept for deployment platforms
 * that expect an API surface.
 */
export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  return httpServer;
}
