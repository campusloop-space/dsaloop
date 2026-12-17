"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Terminal,
  FileText,
  Clock,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Share2,
  Trash2,
  Code2,
} from "lucide-react";
import { CodeEditor } from "./code-editor";
import {
  SUPPORTED_LANGUAGES,
  getLanguageById,
  type LanguageDefinition,
} from "@/lib/compiler/languages";
import { executeCode, type ExecutionResult } from "@/lib/compiler/execute";
import { ThemeToggle } from "@/components/theme-toggle";
import { CampusLoopUserButton } from "@/components/auth/campusloop-user-button";
import { cn } from "@/lib/utils/cn";

interface FullscreenCompilerProps {
  initialLanguageId?: string;
}

export function FullscreenCompiler({
  initialLanguageId = "python",
}: FullscreenCompilerProps) {
  const router = useRouter();

  const currentLang = useMemo(() => {
    return getLanguageById(initialLanguageId) ?? SUPPORTED_LANGUAGES[0];
  }, [initialLanguageId]);

  const [selectedLang, setSelectedLang] = useState<LanguageDefinition>(currentLang);

  // Restore draft or initial starter code
  const getInitialCode = useCallback((lang: LanguageDefinition) => {
    if (typeof window !== "undefined") {
      try {
        const draft = localStorage.getItem(`dsaloop:compiler:draft:${lang.id}`);
        if (draft && draft.trim()) return draft;
      } catch {
        // ignore
      }
    }
    return lang.starterCode;
  }, []);

  const [code, setCode] = useState<string>(() => getInitialCode(currentLang));
  const [stdin, setStdin] = useState<string>(currentLang.sampleStdin);
  const [activeRightTab, setActiveRightTab] = useState<"output" | "stdin">("output");
  const [mobileTab, setMobileTab] = useState<"code" | "console" | "stdin">("code");
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Sync if initialLanguageId prop changes
  useEffect(() => {
    const lang = getLanguageById(initialLanguageId);
    if (lang && lang.id !== selectedLang.id) {
      setSelectedLang(lang);
      setCode(getInitialCode(lang));
      setStdin(lang.sampleStdin);
      setResult(null);
    }
  }, [initialLanguageId, selectedLang.id, getInitialCode]);

  // Handle language switch
  const handleLanguageChange = useCallback(
    (newId: string) => {
      const lang = getLanguageById(newId);
      if (!lang) return;
      setSelectedLang(lang);
      setCode(getInitialCode(lang));
      setStdin(lang.sampleStdin);
      setResult(null);
      // Update URL route smoothly
      router.push(`/online-compiler/${lang.id}`);
    },
    [router, getInitialCode]
  );

  const handleCodeChange = useCallback(
    (newVal: string) => {
      setCode(newVal);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(`dsaloop:compiler:draft:${selectedLang.id}`, newVal);
        } catch {
          // ignore
        }
      }
    },
    [selectedLang.id]
  );

  // Execute Code
  const handleRun = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    setActiveRightTab("output");
    setMobileTab("console");

    try {
      const res = await executeCode({
        language: selectedLang.id,
        code,
        stdin,
        timeoutMs: 15000,
      });
      setResult(res);
    } catch (err: unknown) {
      setResult({
        status: "error",
        stdout: "",
        stderr: err instanceof Error ? err.message : "Execution failed",
        output: `Error: ${err instanceof Error ? err.message : "Execution failed"}`,
        exitCode: 1,
        executionTimeMs: 0,
        provider: "error",
      });
    } finally {
      setIsRunning(false);
    }
  }, [isRunning, selectedLang.id, code, stdin]);

  const handleReset = useCallback(() => {
    setCode(selectedLang.starterCode);
    setStdin(selectedLang.sampleStdin);
    setResult(null);
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(`dsaloop:compiler:draft:${selectedLang.id}`);
      } catch {
        // ignore
      }
    }
  }, [selectedLang]);

  const handleClear = useCallback(() => {
    setCode("");
    setResult(null);
  }, []);

  const copyOutput = useCallback(async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.output);
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 1500);
    } catch {
      setCopiedOutput(false);
    }
  }, [result]);

  const copyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1500);
    } catch {
      setCopiedCode(false);
    }
  }, [code]);

  const copyShareUrl = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1500);
    } catch {
      setCopiedShare(false);
    }
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-foreground select-none overflow-hidden">
      {/* Top Navbar */}
      <header className="h-14 border-b border-border bg-surface px-3 sm:px-5 flex items-center justify-between gap-2.5 shrink-0 z-20">
        {/* Left: Brand & Language Picker */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-2 shrink-0 transition-ui hover:opacity-90"
            title="DSALoop Home"
          >
            <Image
              src="/campusloop-icon.svg"
              alt=""
              width={24}
              height={24}
              className="size-6 shrink-0"
            />
            <span className="font-heading font-extrabold text-sm tracking-tight text-foreground hidden sm:inline">
              DSA<span className="text-primary">Loop</span>
            </span>
          </Link>

          <span className="text-border hidden sm:inline" aria-hidden>/</span>

          {/* Language Selector */}
          <div className="relative">
            <select
              value={selectedLang.id}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="h-9 pl-3 pr-8 rounded-full border border-border bg-surface text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer transition-ui appearance-none"
              aria-label="Select Programming Language"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.name} ({lang.version})
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-muted-foreground text-[10px]">
              ▼
            </div>
          </div>

          <Link
            href="/problems"
            className="hidden md:inline-flex h-9 items-center gap-1.5 px-3 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-surface-muted transition-ui"
          >
            <Code2 className="size-3.5" />
            <span>Problems</span>
          </Link>
        </div>

        {/* Center: Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRun}
            disabled={isRunning}
            className="h-9 px-4 rounded-full bg-primary text-primary-foreground hover:bg-primary-hover text-xs font-semibold inline-flex items-center gap-1.5 transition-ui press-scale disabled:opacity-50 cursor-pointer"
            title="Run code (Ctrl+Enter)"
          >
            <Play className={cn("size-3.5 fill-current", isRunning && "animate-spin")} />
            <span>{isRunning ? "Running..." : "Run"}</span>
            <kbd className="hidden lg:inline text-[10px] px-1.5 py-0.5 rounded bg-black/20 text-white/90 font-mono">
              Ctrl+↵
            </kbd>
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={isRunning}
            className="h-9 px-3 rounded-full border border-border bg-surface hover:bg-surface-muted text-xs font-medium text-muted-foreground hover:text-foreground transition-ui cursor-pointer inline-flex items-center gap-1.5"
            title="Reset to starter boilerplate"
          >
            <RotateCcw className="size-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={isRunning}
            className="size-9 rounded-full border border-border bg-surface hover:bg-surface-muted text-xs font-medium text-muted-foreground hover:text-foreground transition-ui cursor-pointer hidden sm:inline-flex items-center justify-center"
            title="Clear editor code"
            aria-label="Clear editor code"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>

        {/* Right: Tools & Theme */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={copyCode}
            className="h-9 px-3 rounded-full border border-border bg-surface hover:bg-surface-muted text-xs font-medium text-muted-foreground hover:text-foreground transition-ui cursor-pointer hidden md:inline-flex items-center gap-1.5"
            title="Copy source code"
          >
            {copiedCode ? <Check className="size-3.5 text-success-text" /> : <Copy className="size-3.5" />}
            <span>{copiedCode ? "Copied" : "Copy"}</span>
          </button>

          <button
            type="button"
            onClick={copyShareUrl}
            className="h-9 px-3 rounded-full border border-border bg-surface hover:bg-surface-muted text-xs font-medium text-muted-foreground hover:text-foreground transition-ui cursor-pointer hidden lg:inline-flex items-center gap-1.5"
            title="Share compiler URL"
          >
            {copiedShare ? <Check className="size-3.5 text-success-text" /> : <Share2 className="size-3.5" />}
            <span>{copiedShare ? "Copied" : "Share"}</span>
          </button>

          <ThemeToggle />

          <CampusLoopUserButton variant="compact" />
        </div>
      </header>

      {/* Mobile Tab Selector */}
      <div className="flex md:hidden border-b border-border bg-surface-muted px-2 py-1.5 gap-1 text-xs shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab("code")}
          className={cn(
            "flex-1 min-h-10 py-2 text-center font-semibold rounded-lg transition-ui cursor-pointer",
            mobileTab === "code" ? "bg-surface text-foreground border border-border" : "text-muted-foreground"
          )}
        >
          Code Editor
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("console")}
          className={cn(
            "flex-1 min-h-10 py-2 text-center font-semibold rounded-lg transition-ui flex items-center justify-center gap-1.5 cursor-pointer",
            mobileTab === "console" ? "bg-surface text-foreground border border-border" : "text-muted-foreground"
          )}
        >
          <span>Output</span>
          {result && (
            <span
              className={cn(
                "size-2 rounded-full",
                result.status === "success" ? "bg-success" : "bg-danger"
              )}
            />
          )}
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("stdin")}
          className={cn(
            "flex-1 min-h-10 py-2 text-center font-semibold rounded-lg transition-ui cursor-pointer",
            mobileTab === "stdin" ? "bg-surface text-foreground border border-border" : "text-muted-foreground"
          )}
        >
          Stdin
        </button>
      </div>

      {/* Main Split Body */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border overflow-hidden">
        {/* Left: CodeMirror Editor */}
        <div
          className={cn(
            "flex flex-col flex-1 md:h-[calc(100vh-3.5rem)] overflow-hidden bg-surface",
            mobileTab !== "code" && "hidden md:flex"
          )}
        >
          {/* Editor Sub-header */}
          <div className="flex items-center justify-between border-b border-border bg-surface-muted px-3 py-2 text-xs text-muted-foreground shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-foreground">
                main{selectedLang.extension}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-surface border border-border text-muted-foreground">
                {selectedLang.name}
              </span>
            </div>
            <span className="text-xs text-fg-subtle hidden sm:inline">
              Autosaved locally
            </span>
          </div>

          {/* Editor Container */}
          <div className="flex-1 overflow-hidden relative">
            <CodeEditor
              value={code}
              onChange={handleCodeChange}
              language={selectedLang.id}
              className="h-full w-full rounded-none border-none"
            />
          </div>
        </div>

        {/* Right: Terminal & Stdin Panel */}
        <div
          className={cn(
            "flex flex-col flex-1 md:h-[calc(100vh-3.5rem)] overflow-hidden bg-surface",
            mobileTab === "code" && "hidden md:flex"
          )}
        >
          {/* Panel Tabs Header */}
          <div className="flex items-center justify-between border-b border-border bg-surface-muted px-3 py-2 text-xs shrink-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setActiveRightTab("output");
                  setMobileTab("console");
                }}
                className={cn(
                  "h-8 px-3 rounded-lg font-medium transition-ui flex items-center gap-1.5 cursor-pointer",
                  activeRightTab === "output"
                    ? "bg-surface text-foreground font-semibold border border-border"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Terminal className="size-3.5" />
                <span>Output</span>
                {result && (
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      result.status === "success" ? "bg-success" : "bg-danger"
                    )}
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveRightTab("stdin");
                  setMobileTab("stdin");
                }}
                className={cn(
                  "h-8 px-3 rounded-lg font-medium transition-ui flex items-center gap-1.5 cursor-pointer",
                  activeRightTab === "stdin"
                    ? "bg-surface text-foreground font-semibold border border-border"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <FileText className="size-3.5" />
                <span>Standard Input</span>
                {stdin.trim() && (
                  <span className="size-1.5 rounded-full bg-primary" />
                )}
              </button>
            </div>

            {activeRightTab === "output" && result && (
              <button
                type="button"
                onClick={copyOutput}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer transition-ui"
                title="Copy terminal output"
              >
                {copiedOutput ? (
                  <Check className="size-3.5 text-success-text" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                <span>{copiedOutput ? "Copied" : "Copy"}</span>
              </button>
            )}
          </div>

          {/* Panel Body */}
          <div className="flex-1 overflow-auto p-3.5 sm:p-4 font-mono text-xs">
            {activeRightTab === "output" ? (
              <div className="h-full flex flex-col space-y-3">
                {/* Benchmark Metrics Bar */}
                {result && (
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-muted border border-border text-xs">
                    <div className="flex items-center gap-2">
                      {result.status === "success" ? (
                        <span className="inline-flex items-center gap-1.5 text-success-text font-semibold">
                          <CheckCircle2 className="size-3.5" />
                          <span>Exit 0 · Finished</span>
                        </span>
                      ) : result.status === "compile_error" ? (
                        <span className="inline-flex items-center gap-1.5 text-warning-text font-semibold">
                          <AlertTriangle className="size-3.5" />
                          <span>Compile Error</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-danger-text font-semibold">
                          <XCircle className="size-3.5" />
                          <span>Runtime Error</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-muted-foreground tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" />
                        <span>{result.executionTimeMs} ms</span>
                      </span>
                      {result.memoryKb && (
                        <span className="inline-flex items-center gap-1">
                          <Cpu className="size-3" />
                          <span>{(result.memoryKb / 1024).toFixed(1)} MB</span>
                        </span>
                      )}
                      <span className="text-xs px-2 py-0.5 rounded-full bg-surface border border-border text-muted-foreground">
                        {result.provider}
                      </span>
                    </div>
                  </div>
                )}

                {/* Terminal Screen */}
                <div className="flex-1 min-h-[220px] rounded-xl bg-code-bg text-[#f5f3fa] p-4 font-mono text-xs overflow-auto border border-border">
                  {isRunning ? (
                    <div className="flex items-center gap-2 text-[#cbc6d9] py-4">
                      <div className="size-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                      <span>Compiling and executing code...</span>
                    </div>
                  ) : result ? (
                    <div className="space-y-2 whitespace-pre-wrap leading-relaxed">
                      {result.stdout && (
                        <div className="text-[#f5f3fa]">{result.stdout}</div>
                      )}
                      {result.stderr && (
                        <div className="text-[#ff7a85]">{result.stderr}</div>
                      )}
                      {!result.stdout && !result.stderr && (
                        <div className="text-[#a7a1ba] italic">
                          (Process completed with no output)
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-[#a7a1ba] space-y-1.5 py-6 text-center sm:text-left">
                      <p className="font-semibold text-[#f5f3fa]">
                        Ready to run {selectedLang.name}.
                      </p>
                      <p>
                        Click <strong>Run</strong> or press <strong>Ctrl+Enter</strong> to execute your code.
                      </p>
                      <p className="text-[#6c6780]">
                        DSALoop execution sandbox with stdin support.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <label htmlFor="fullscreen-stdin">Standard input (stdin)</label>
                  <button
                    type="button"
                    onClick={() => setStdin(selectedLang.sampleStdin)}
                    className="text-xs font-semibold text-brand-text hover:underline cursor-pointer"
                  >
                    Load Sample Input
                  </button>
                </div>
                <textarea
                  id="fullscreen-stdin"
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  placeholder="Enter input here (each line will be fed to stdin)..."
                  className="flex-1 w-full min-h-[200px] p-3.5 rounded-xl border border-border bg-surface font-mono text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
