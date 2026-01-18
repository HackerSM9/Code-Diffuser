import React from "react";
import Editor from "react-simple-code-editor";
import { highlight, languages } from "prismjs";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-css";
import "prismjs/components/prism-json";
import "prismjs/components/prism-python";
import { cn } from "@/lib/utils";

interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  className?: string;
  language?: string;
}

export function CodeInput({
  value,
  onChange,
  label,
  placeholder,
  className,
  language = "javascript",
}: CodeInputProps) {
  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="flex items-center justify-between px-4 py-2 bg-secondary/50 border-x border-t border-border rounded-t-xl">
        <span className="text-sm font-medium text-muted-foreground font-mono">{label}</span>
        <div className="flex gap-2">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/20" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/20" />
          </div>
        </div>
      </div>
      <div className="flex-1 relative bg-background border border-border rounded-b-xl overflow-hidden min-h-[300px] shadow-sm group hover:border-primary/30 transition-colors duration-200">
        <div className="absolute inset-0 overflow-auto custom-scrollbar">
          <Editor
            value={value}
            onValueChange={onChange}
            highlight={(code) => highlight(code, languages[language] || languages.javascript, language)}
            padding={24}
            placeholder={placeholder}
            className="font-mono text-sm min-h-full"
            textareaClassName="focus:outline-none"
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 14,
              backgroundColor: "transparent",
            }}
          />
        </div>
      </div>
    </div>
  );
}
