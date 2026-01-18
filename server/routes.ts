import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.analyze.path, async (req, res) => {
    try {
      const { previousCode, currentCode, language } = api.analyze.input.parse(req.body);

      const prompt = `
        You are an expert code analyst. Compare the following two code snippets and provide a detailed analysis in JSON format.
        
        Previous Code:
        ${previousCode}
        
        Current Code:
        ${currentCode}
        
        Language: ${language || "Auto-detect"}
        
        Return a JSON object with the following structure:
        {
          "summary": "High-level summary of changes",
          "similarity": 0-100 (number),
          "diffs": [
            { "originalLineNumber": number (or null), "modifiedLineNumber": number (or null), "type": "added"|"removed"|"modified"|"unchanged", "content": "line content" }
          ],
          "features": { "added": [], "removed": [], "modified": [], "missing": [] },
          "modifications": { "refactored": [], "optimized": [], "renamed": [], "restructured": [] },
          "stats": { "previousLines": number, "currentLines": number, "netChange": number, "blankLines": number, "codeLines": number },
          "bugs": { "previous": [], "current": [], "stability": "previous"|"current"|"equal", "reason": "why" },
          "quality": { "readability": "score/analysis", "maintainability": "score/analysis", "performance": "score/analysis", "complexity": "score/analysis", "bestPractices": "score/analysis" },
          "impact": { "performance": "analysis", "security": "analysis", "scalability": "analysis", "backwardCompatibility": "analysis" },
          "suggestions": ["suggestion 1", "suggestion 2"]
        }
        
        CRITICAL: The "stats.codeLines" field MUST be a single number representing total lines of code across both, or just the current version. Do not return an object for "codeLines".
        Ensure valid JSON. Do not include markdown formatting.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // Changed from gpt-5.1 to gpt-4o for better availability
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_completion_tokens: 4096,
      });

      const content = response.choices[0].message.content;
      if (!content) {
        console.error("Empty content from OpenAI");
        throw new Error("No response from AI");
      }

      const analysisResult = JSON.parse(content);

      // Optional: Store analysis history
      // await storage.createAnalysis({
      //   language: language || "unknown",
      //   summary: analysisResult.summary,
      //   result: analysisResult
      // });

      res.json(analysisResult);

    } catch (err) {
      console.error(err);
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Failed to analyze code" });
      }
    }
  });

  return httpServer;
}
