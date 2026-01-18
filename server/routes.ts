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
        You are an elite software architect and static analysis expert. Your task is to perform the most accurate semantic and structural code comparison possible between two versions of code.
        
        Previous Code:
        ${previousCode}
        
        Current Code:
        ${currentCode}
        
        Language: ${language === "auto" ? "Auto-detect" : language}
        
        ANALYSIS REQUIREMENTS:
        1. High-Level Summary: Provide a professional, concise, yet technically deep explanation of the primary objective of the changes. Avoid generic phrasing.
        2. Stats Overview: Precisely count total lines, blank lines, and logical lines of code.
        3. Diff Analysis: Generate a PERFECT line-by-line diff.
           - "added": line exists only in Current.
           - "removed": line exists only in Previous.
           - "modified": line exists in both but has semantic changes.
           - "unchanged": line is identical.
           - Use null for line numbers that don't exist in that version.
        4. Feature & Modification Analysis: Identify exactly which functions, classes, or logical blocks were refactored, optimized, or renamed. Be specific.
        5. Bugs & Stability: Analyze both versions for logic errors, race conditions, or security flaws. Determine with absolute certainty which version is more robust.
        
        Return a JSON object with the following structure:
        {
          "summary": "Elite technical summary",
          "similarity": 0-100,
          "diffs": [
            { "originalLineNumber": number|null, "modifiedLineNumber": number|null, "type": "added"|"removed"|"modified"|"unchanged", "content": "line content" }
          ],
          "features": { "added": [], "removed": [], "modified": [], "missing": [] },
          "modifications": { "refactored": [], "optimized": [], "renamed": [], "restructured": [] },
          "stats": { "previousLines": number, "currentLines": number, "netChange": number, "blankLines": number, "codeLines": number },
          "bugs": { "previous": [], "current": [], "stability": "previous"|"current"|"equal", "reason": "Detailed stability justification" },
          "quality": { "readability": "Technical depth analysis", "maintainability": "Technical depth analysis", "performance": "Technical depth analysis", "complexity": "Technical depth analysis", "bestPractices": "Technical depth analysis" },
          "impact": { "performance": "Analysis", "security": "Analysis", "scalability": "Analysis", "backwardCompatibility": "Analysis" },
          "suggestions": ["Highly actionable optimization suggestions"]
        }
        
        CRITICAL: 
        - Accuracy is paramount. Do not hallucinate line numbers or changes.
        - "stats.codeLines" must be a single number (total SLOC of current version).
        - Ensure valid JSON. Do not include markdown formatting.
      `;

      const response = await openai.chat.completions.create({
        model: "o3-mini", // Switching to o3-mini for maximum reasoning accuracy in analysis
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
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
