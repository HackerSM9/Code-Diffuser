import React from "react";
import { type AnalysisResponse } from "@shared/schema";
import { DiffViewer } from "./DiffViewer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Sparkles, 
  Zap, 
  Shield, 
  Scale, 
  Code2, 
  FileDiff 
} from "lucide-react";
import { motion } from "framer-motion";

interface AnalysisReportProps {
  data: AnalysisResponse;
}

export function AnalysisReport({ data }: AnalysisReportProps) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8 w-full max-w-7xl mx-auto pb-20"
    >
      {/* High-Level Summary */}
      <motion.div variants={item}>
        <Card className="bg-card/50 border-primary/20 shadow-lg shadow-primary/5">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <span className="text-sm font-bold text-primary tracking-wide uppercase">AI Summary</span>
            </div>
            <CardTitle className="text-2xl md:text-3xl font-display leading-tight">
              {data.summary}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="font-semibold text-muted-foreground">Stats Overview</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-secondary/30 p-4 rounded-lg">
                  <p className="text-xs text-muted-foreground uppercase">Similarity</p>
                  <div className="flex items-end gap-2 mt-1">
                    <span className="text-3xl font-bold text-foreground">{data.similarity}%</span>
                  </div>
                  <Progress value={data.similarity} className="h-1 mt-3" />
                </div>
                <div className="bg-secondary/30 p-4 rounded-lg">
                  <p className="text-xs text-muted-foreground uppercase">Net Change</p>
                  <div className="flex items-end gap-2 mt-1">
                    <span className={data.stats.netChange > 0 ? "text-green-400" : "text-red-400"}>
                       {data.stats.netChange > 0 ? "+" : ""}{data.stats.netChange}
                    </span>
                    <span className="text-sm text-muted-foreground mb-1">lines</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-4">
               <h4 className="font-semibold text-muted-foreground flex items-center gap-2">
                 <Zap className="w-4 h-4 text-yellow-400" />
                 Code Quality
               </h4>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                 <div className="p-3 rounded-lg bg-secondary/30 border border-border/50 hover-elevate transition-all">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-1">Readability</p>
                    <p className="text-sm font-medium text-primary">{data.quality.readability}</p>
                 </div>
                 <div className="p-3 rounded-lg bg-secondary/30 border border-border/50 hover-elevate transition-all">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-1">Maintainability</p>
                    <p className="text-sm font-medium text-primary">{data.quality.maintainability}</p>
                 </div>
                 <div className="p-3 rounded-lg bg-secondary/30 border border-border/50 hover-elevate transition-all">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-1">Performance</p>
                    <p className="text-sm font-medium text-primary">{data.quality.performance}</p>
                 </div>
                 <div className="p-3 rounded-lg bg-secondary/30 border border-border/50 hover-elevate transition-all">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-1">Complexity</p>
                    <p className="text-sm font-medium text-primary">{data.quality.complexity}</p>
                 </div>
               </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Analysis Tabs */}
      <Tabs defaultValue="diff" className="w-full">
        <div className="flex justify-center mb-8">
          <TabsList className="grid grid-cols-3 w-full max-w-md bg-secondary/50">
            <TabsTrigger value="diff">Diff View</TabsTrigger>
            <TabsTrigger value="analysis">Deep Analysis</TabsTrigger>
            <TabsTrigger value="bugs">Bugs & Risks</TabsTrigger>
          </TabsList>
        </div>

        {/* Tab: Visual Diff */}
        <TabsContent value="diff" className="mt-0">
          <motion.div variants={item}>
            <DiffViewer diffs={data.diffs} />
          </motion.div>
        </TabsContent>

        {/* Tab: Deep Analysis (Features & Modifications) */}
        <TabsContent value="analysis" className="mt-0 space-y-6">
          <motion.div variants={item} className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                   <Code2 className="w-5 h-5 text-blue-400" />
                   Feature Changes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {data.features.added.length > 0 && (
                  <div>
                    <h5 className="text-sm font-medium text-green-400 mb-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Added Features
                    </h5>
                    <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                      {data.features.added.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  </div>
                )}
                {data.features.removed.length > 0 && (
                  <div>
                    <h5 className="text-sm font-medium text-red-400 mb-2 flex items-center gap-1">
                      <XCircle className="w-3 h-3" /> Removed Features
                    </h5>
                    <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                      {data.features.removed.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  </div>
                )}
                {data.features.missing.length > 0 && (
                   <div className="p-3 rounded bg-yellow-500/10 border border-yellow-500/20">
                     <h5 className="text-sm font-medium text-yellow-500 mb-1">Missing Functionality</h5>
                     <p className="text-xs text-muted-foreground">
                        {data.features.missing.join(", ")}
                     </p>
                   </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                   <FileDiff className="w-5 h-5 text-purple-400" />
                   Modifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 {data.modifications.refactored.length > 0 && (
                    <div className="space-y-1">
                       <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Refactored</span>
                       <div className="flex flex-wrap gap-2">
                         {data.modifications.refactored.map((m, i) => (
                           <Badge key={i} variant="secondary" className="font-mono text-xs">{m}</Badge>
                         ))}
                       </div>
                    </div>
                 )}
                 {data.modifications.optimized.length > 0 && (
                    <div className="space-y-1">
                       <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Optimized</span>
                       <div className="flex flex-wrap gap-2">
                         {data.modifications.optimized.map((m, i) => (
                           <Badge key={i} variant="secondary" className="bg-green-500/10 text-green-400 hover:bg-green-500/20 font-mono text-xs">{m}</Badge>
                         ))}
                       </div>
                    </div>
                 )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={item}>
            <Card className="bg-gradient-to-br from-secondary/50 to-background border-border">
              <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-yellow-400" />
                    AI Suggestions
                 </CardTitle>
              </CardHeader>
              <CardContent>
                 <ul className="grid gap-3">
                   {data.suggestions.map((suggestion, i) => (
                     <li key={i} className="flex gap-3 text-sm text-muted-foreground bg-background/50 p-3 rounded-lg border border-border/50 hover:border-border transition-colors">
                       <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-yellow-400/10 text-yellow-400 text-xs font-bold">
                         {i + 1}
                       </span>
                       {suggestion}
                     </li>
                   ))}
                 </ul>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Tab: Bugs & Impact */}
        <TabsContent value="bugs" className="mt-0">
          <motion.div variants={item} className="grid md:grid-cols-2 gap-6">
             {/* Bugs */}
             <Card className="border-red-500/20 bg-red-500/5">
                <CardHeader>
                   <CardTitle className="flex items-center gap-2 text-red-400">
                      <AlertTriangle className="w-5 h-5" />
                      Detected Issues
                   </CardTitle>
                   <CardDescription>Potential bugs and stability risks</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.bugs.current.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                       <CheckCircle2 className="w-12 h-12 text-green-500/50 mx-auto mb-3" />
                       No critical bugs detected in current code.
                    </div>
                  ) : (
                    <ul className="space-y-2">
                       {data.bugs.current.map((bug, i) => (
                          <li key={i} className="flex gap-2 text-sm text-red-200/80 items-start">
                             <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                             {bug}
                          </li>
                       ))}
                    </ul>
                  )}
                  <div className="mt-6 pt-6 border-t border-red-500/20">
                     <p className="text-sm font-medium mb-2">Stability Assessment</p>
                     <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        The 
                        <Badge variant={data.bugs.stability === "current" ? "default" : "destructive"}>
                           {data.bugs.stability}
                        </Badge>
                        code is more stable.
                     </div>
                     <p className="text-xs text-muted-foreground mt-2 italic">{data.bugs.reason}</p>
                  </div>
                </CardContent>
             </Card>

             {/* Impact Analysis */}
             <Card>
                <CardHeader>
                   <CardTitle className="flex items-center gap-2">
                      <Scale className="w-5 h-5 text-blue-400" />
                      Impact Analysis
                   </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                   <div className="flex gap-4 items-start p-3 bg-secondary/30 rounded-lg">
                      <Zap className="w-5 h-5 text-yellow-400 mt-0.5" />
                      <div>
                         <p className="text-sm font-bold">Performance</p>
                         <p className="text-xs text-muted-foreground">{data.impact.performance}</p>
                      </div>
                   </div>
                   <div className="flex gap-4 items-start p-3 bg-secondary/30 rounded-lg">
                      <Shield className="w-5 h-5 text-green-400 mt-0.5" />
                      <div>
                         <p className="text-sm font-bold">Security</p>
                         <p className="text-xs text-muted-foreground">{data.impact.security}</p>
                      </div>
                   </div>
                   <div className="flex gap-4 items-start p-3 bg-secondary/30 rounded-lg">
                      <Scale className="w-5 h-5 text-purple-400 mt-0.5" />
                      <div>
                         <p className="text-sm font-bold">Scalability</p>
                         <p className="text-xs text-muted-foreground">{data.impact.scalability}</p>
                      </div>
                   </div>
                </CardContent>
             </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
