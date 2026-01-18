import { useMutation } from "@tanstack/react-query";
import { api, type AnalysisRequest, type AnalysisResponse } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useAnalyzeCode() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: AnalysisRequest) => {
      // Validate input before sending using the shared Zod schema
      const validatedInput = api.analyze.input.parse(data);

      const res = await fetch(api.analyze.path, {
        method: api.analyze.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedInput),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = await res.json();
          // Try to parse with our known error schema, or fallback
          try {
             const parsedError = api.analyze.responses[400].parse(error);
             throw new Error(parsedError.message);
          } catch {
             throw new Error(error.message || "Validation failed");
          }
        }
        if (res.status === 500) {
          const error = await res.json();
          try {
             const parsedError = api.analyze.responses[500].parse(error);
             throw new Error(parsedError.message);
          } catch {
             throw new Error("Internal server error");
          }
        }
        throw new Error("Failed to analyze code");
      }

      const rawData = await res.json();
      return api.analyze.responses[200].parse(rawData);
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
