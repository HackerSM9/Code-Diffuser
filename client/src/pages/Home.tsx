import React, { useState } from "react";
import { useAnalyzeCode } from "@/hooks/use-analysis";
import { CodeInput } from "@/components/CodeInput";
import { AnalysisReport } from "@/components/AnalysisReport";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ArrowRightLeft, GitCompare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "css", label: "CSS" },
  { value: "json", label: "JSON" },
];

// Example code to populate the editors for demo purposes
const EXAMPLE_PREV = `function calculateTotal(items) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].price;
  }
  return total;
}`;

const EXAMPLE_CURR = `const calculateTotal = (items) => {
  return items.reduce((sum, item) => sum + item.price, 0);
};`;

export default function Home() {
  const [previousCode, setPreviousCode] = useState(EXAMPLE_PREV);
  const [currentCode, setCurrentCode] = useState(EXAMPLE_CURR);
  const [language, setLanguage] = useState("javascript");
  
  const analyzeMutation = useAnalyzeCode();

  const handleAnalyze = () => {
    analyzeMutation.mutate({
      previousCode,
      currentCode,
      language,
    });
  };

  const handleReset = () => {
    analyzeMutation.reset();
    setPreviousCode("");
    setCurrentCode("");
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      {/* Header */}
      <header className="border-b border-border/50 sticky top-0 z-50 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/20">
              <GitCompare className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">PreVode</span>
          </div>
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="sm" onClick={() => window.open('https://github.com', '_blank')}>
                GitHub
             </Button>
             <Button variant="outline" size="sm" onClick={handleReset}>
                New Analysis
             </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <AnimatePresence mode="wait">
          {!analyzeMutation.isSuccess ? (
            <motion.div
              key="editor"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Hero Section */}
              <div className="text-center space-y-4 mb-12">
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                  Intelligent Code Comparison
                </h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                  Go beyond simple diffs. Understand the semantic impact of your code changes with AI-powered analysis.
                </p>
              </div>

              {/* Controls */}
              <div className="flex justify-between items-center bg-card p-4 rounded-xl border border-border shadow-sm">
                 <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">Language:</span>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="w-[180px] bg-secondary/50 border-border">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        {LANGUAGES.map(l => (
                          <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                 </div>
                 <Button 
                    size="lg" 
                    onClick={handleAnalyze} 
                    disabled={analyzeMutation.isPending || !previousCode || !currentCode}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 min-w-[200px]"
                 >
                    {analyzeMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        Tell the Difference
                        <ArrowRightLeft className="ml-2 h-4 w-4" />
                      </>
                    )}
                 </Button>
              </div>

              {/* Editors Grid */}
              <div className="grid lg:grid-cols-2 gap-6 h-[500px]">
                <CodeInput
                  label="Previous Code"
                  value={previousCode}
                  onChange={setPreviousCode}
                  language={language}
                  placeholder="// Paste original code here..."
                  className="h-full"
                />
                <CodeInput
                  label="Current Code"
                  value={currentCode}
                  onChange={setCurrentCode}
                  language={language}
                  placeholder="// Paste new code here..."
                  className="h-full"
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="report"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
               <AnalysisReport data={analyzeMutation.data} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
