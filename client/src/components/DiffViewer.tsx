import React from "react";
import { type DiffLine } from "@shared/schema";
import { cn } from "@/lib/utils";

interface DiffViewerProps {
  diffs: DiffLine[];
}

export function DiffViewer({ diffs }: DiffViewerProps) {
  return (
    <div className="w-full font-mono text-sm border border-border rounded-xl overflow-hidden bg-[#1e1e1e] shadow-lg">
      <div className="grid grid-cols-[auto_1fr] divide-x divide-border">
        {/* Header */}
        <div className="col-span-2 grid grid-cols-[50px_1fr_50px_1fr] bg-secondary/30 border-b border-border text-muted-foreground text-xs py-2">
          <div className="text-center">Line</div>
          <div className="px-4">Original</div>
          <div className="text-center">Line</div>
          <div className="px-4">Modified</div>
        </div>

        {/* Content */}
        <div className="col-span-2 divide-y divide-border/20">
          {diffs.map((line, index) => {
            let bgClass = "bg-transparent";
            let textClass = "text-foreground";
            let symbol = " ";

            if (line.type === "added") {
              bgClass = "bg-green-500/10";
              textClass = "text-green-400";
              symbol = "+";
            } else if (line.type === "removed") {
              bgClass = "bg-red-500/10";
              textClass = "text-red-400";
              symbol = "-";
            } else if (line.type === "modified") {
              bgClass = "bg-blue-500/10";
              textClass = "text-blue-400";
              symbol = "~";
            }

            return (
              <div
                key={index}
                className={cn("grid grid-cols-[50px_1fr] group hover:bg-white/5 transition-colors", bgClass)}
              >
                {/* Line Numbers & Symbol */}
                <div className="flex items-center justify-end px-2 text-xs text-muted-foreground/50 border-r border-border/20 select-none">
                  {line.type === "removed" || line.type === "unchanged" || line.type === "modified"
                    ? line.originalLineNumber
                    : ""}
                </div>

                {/* Content */}
                <div className={cn("px-4 py-0.5 whitespace-pre-wrap break-all relative", textClass)}>
                  <span className="absolute left-1 top-0.5 opacity-50 select-none w-3 inline-block text-center">
                    {symbol !== " " && symbol}
                  </span>
                  {line.content || " "}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
