import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileJson2,
  UploadCloud,
  ClipboardPaste,
  FolderOpen,
  ShieldCheck,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { validateExamJson, type ValidationIssue } from "@/lib/exam/validateExam";
import type { ExamData } from "@/lib/exam/types";

interface JsonLoaderProps {
  onValid: (exam: ExamData) => void;
}

type LoadMode = "paste" | "upload" | "local";

export function JsonLoader({ onValid }: JsonLoaderProps) {
  const [mode, setMode] = useState<LoadMode>("upload");
  const [pasteText, setPasteText] = useState("");
  const [errors, setErrors] = useState<ValidationIssue[] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processJsonText = useCallback(
    (text: string, sourceLabel: string) => {
      setIsProcessing(true);
      setErrors(null);
      try {
        const parsed = JSON.parse(text);
        const result = validateExamJson(parsed);
        if (result.valid && result.data) {
          onValid(result.data);
        } else {
          setErrors(result.errors);
        }
      } catch (e) {
        setErrors([
          {
            path: "$",
            message: `Could not parse ${sourceLabel} as valid JSON: ${
              e instanceof Error ? e.message : "Unknown error"
            }`,
          },
        ]);
      } finally {
        setIsProcessing(false);
      }
    },
    [onValid]
  );

  const handleFile = useCallback(
    (file: File) => {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        processJsonText(String(reader.result ?? ""), `file "${file.name}"`);
      };
      reader.onerror = () => {
        setErrors([{ path: "$", message: `Failed to read file "${file.name}"` }]);
      };
      reader.readAsText(file);
    },
    [processJsonText]
  );

  const handleLocalImport = useCallback(() => {
    setIsProcessing(true);
    setErrors(null);
    fetch("/sample-exam.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => processJsonText(text, "the local demo exam file"))
      .catch((e) => {
        setIsProcessing(false);
        setErrors([
          {
            path: "$",
            message: `Failed to load local demo exam: ${
              e instanceof Error ? e.message : "Unknown error"
            }`,
          },
        ]);
      });
  }, [processJsonText]);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-3xl space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/60 border border-border text-xs font-medium text-muted-foreground tracking-wide uppercase">
            <ShieldCheck className="w-3.5 h-3.5 text-[hsl(var(--success))]" />
            Fixed JSON v1.0 Schema Only
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            JEE Simulator
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Load an exam paper using the fixed JEE_MAIN JSON contract to begin a
            computer-based test experience identical to the official NTA interface.
          </p>
        </div>

        <Card className="border-border/80 shadow-xl">
          <CardHeader className="pb-2">
            <div className="flex gap-2 flex-wrap">
              <ModeButton
                active={mode === "upload"}
                icon={<UploadCloud className="w-4 h-4" />}
                label="Upload File"
                onClick={() => setMode("upload")}
              />
              <ModeButton
                active={mode === "paste"}
                icon={<ClipboardPaste className="w-4 h-4" />}
                label="Paste JSON"
                onClick={() => setMode("paste")}
              />
              <ModeButton
                active={mode === "local"}
                icon={<FolderOpen className="w-4 h-4" />}
                label="Local Import (Demo)"
                onClick={() => setMode("local")}
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {mode === "upload" && (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop}
                className="border-2 border-dashed border-border rounded-lg p-10 text-center space-y-3 hover:border-primary/40 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
                data-testid="dropzone-upload"
              >
                <FileJson2 className="w-10 h-10 mx-auto text-muted-foreground" />
                <p className="text-sm text-foreground font-medium">
                  {fileName ?? "Drag & drop your exam .json file here, or click to browse"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Accepts a single JSON file matching the fixed v1.0 schema
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  data-testid="input-file-upload"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(file);
                    e.target.value = "";
                  }}
                />
              </div>
            )}

            {mode === "paste" && (
              <div className="space-y-3">
                <Textarea
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder='Paste your exam JSON here, e.g. { "schemaVersion": "1.0", ... }'
                  className="min-h-[260px] font-mono text-xs bg-secondary/30"
                  data-testid="textarea-paste-json"
                />
                <Button
                  onClick={() => processJsonText(pasteText, "the pasted text")}
                  disabled={!pasteText.trim() || isProcessing}
                  className="w-full"
                  data-testid="button-load-pasted-json"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ClipboardPaste className="w-4 h-4" />
                  )}
                  Validate & Load
                </Button>
              </div>
            )}

            {mode === "local" && (
              <div className="border border-border rounded-lg p-8 text-center space-y-4 bg-secondary/20">
                <FolderOpen className="w-10 h-10 mx-auto text-muted-foreground" />
                <div>
                  <p className="text-sm text-foreground font-medium">
                    Load the bundled demo exam
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Uses a locally shipped sample paper (Physics, Chemistry &amp;
                    Mathematics) that already conforms to the v1.0 schema.
                  </p>
                </div>
                <Button
                  onClick={handleLocalImport}
                  disabled={isProcessing}
                  data-testid="button-load-local-demo"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <FolderOpen className="w-4 h-4" />
                  )}
                  Import Local Demo Exam
                </Button>
              </div>
            )}

            {errors && errors.length > 0 && (
              <div
                className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 space-y-2"
                data-testid="section-validation-errors"
              >
                <div className="flex items-center gap-2 text-destructive font-semibold text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  JSON failed schema validation ({errors.length}{" "}
                  {errors.length === 1 ? "issue" : "issues"})
                </div>
                <ul className="text-xs text-destructive/90 space-y-1 max-h-48 overflow-y-auto pr-1">
                  {errors.map((err, i) => (
                    <li key={i} className="font-mono">
                      <Badge variant="outline" className="mr-1.5 border-destructive/40 text-destructive">
                        {err.path}
                      </Badge>
                      {err.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Only schemaVersion "1.0" is supported. Marking scheme is fixed: +4 / -1 / 0.
        </p>
      </div>
    </div>
  );
}

function ModeButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      variant={active ? "default" : "outline"}
      size="sm"
      onClick={onClick}
      className="gap-1.5"
      data-testid={`button-mode-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      {icon}
      {label}
    </Button>
  );
}
