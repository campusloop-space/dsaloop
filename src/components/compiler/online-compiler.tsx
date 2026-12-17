"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { Play, RotateCcw, Copy, Check, Terminal, FileText, Clock, Cpu, CheckCircle2, AlertTriangle, XCircle, Share2, BookOpen } from "lucide-react";
import { CodeEditor } from "./code-editor";
import { SUPPORTED_LANGUAGES, getLanguageById, type LanguageDefinition } from "@/lib/compiler/languages";
import { executeCode, type ExecutionResult } from "@/lib/compiler/execute";

interface OnlineCompilerProps {
  initialLanguageId: string;
}

export function OnlineCompiler({ initialLanguageId }: OnlineCompilerProps) {
  const currentLang = useMemo(() => {
    return getLanguageById(initialLanguageId) ?? SUPPORTED_LANGUAGES[0];
  }, [initialLanguageId]);

  const [selectedLang, setSelectedLang] = useState<LanguageDefinition>(currentLang);
  const [code, setCode] = useState<string>(currentLang.starterCode);
  const [stdin, setStdin] = useState<string>(currentLang.sampleStdin);
  const [activeRightTab, setActiveRightTab] = useState<"output" | "stdin">("output");
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  // When changing language from selector
  const handleLanguageChange = useCallback((newId: string) => {
    const lang = getLanguageById(newId);
    if (!lang) return;
    setSelectedLang(lang);
    setCode(lang.starterCode);
    setStdin(lang.sampleStdin);
    setResult(null);
  }, []);

  // Run code handler
  const handleRun = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    setActiveRightTab("output");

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
  }, [selectedLang]);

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
    <div className="space-y-6">
      {/* Top Controls Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <label htmlFor="compiler-language-select" className="text-xs font-semibold text-muted-foreground">
              Language
            </label>
            <select
              id="compiler-language-select"
              value={selectedLang.id}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="h-10 rounded-xl bg-surface border border-border-strong px-3 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <span className="hidden sm:inline-block text-xs font-mono text-muted-foreground bg-surface-muted px-2.5 py-1 rounded-full border border-border tabular-nums">
            v{selectedLang.version}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyShareUrl}
            className="flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-surface hover:bg-surface-muted text-xs font-semibold text-muted-foreground hover:text-foreground border border-border transition-ui cursor-pointer"
            title="Share compiler URL"
          >
            {copiedShare ? <Check className="size-3.5 text-success-text" /> : <Share2 className="size-3.5" />}
            <span className="hidden md:inline">{copiedShare ? "Copied Link" : "Share"}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-surface hover:bg-surface-muted text-xs font-semibold text-muted-foreground hover:text-foreground border border-border transition-ui cursor-pointer"
            title="Reset code to default boilerplate"
          >
            <RotateCcw className="size-3.5" />
            <span className="hidden md:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={handleRun}
            disabled={isRunning}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-primary hover:bg-primary-hover press-scale text-xs font-semibold text-primary-foreground transition-ui disabled:opacity-50 cursor-pointer"
          >
            <Play className={`size-3.5 fill-current ${isRunning ? "animate-spin" : ""}`} />
            <span>{isRunning ? "Running..." : "Run Code"}</span>
            <span className="hidden lg:inline text-[10px] opacity-80 font-mono font-normal">
              (Ctrl+Enter)
            </span>
          </button>
        </div>
      </div>

      {/* Editor & Output Split Layout */}
      <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-4 items-start">
        {/* Left: Code Editor */}
        <div className="w-full min-w-0">
          <CodeEditor
            value={code}
            onChange={setCode}
            language={selectedLang.id}
            height="460px"
            onRun={handleRun}
            onReset={handleReset}
            storageKey={`dsaloop:compiler:${selectedLang.id}`}
          />
        </div>

        {/* Right: Output & Stdin Panel */}
        <div className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden h-[504px]">
          {/* Tabs bar */}
          <div className="flex items-center justify-between border-b border-border bg-surface-muted px-3 py-2 text-xs select-none">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveRightTab("output")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-ui cursor-pointer ${
                  activeRightTab === "output"
                    ? "bg-card text-foreground border border-border"
                    : "text-muted-foreground hover:text-foreground hover:bg-card/60"
                }`}
              >
                <Terminal className="size-3.5" />
                <span>Console Output</span>
                {result && (
                  <span
                    className={`size-2 rounded-full ${
                      result.status === "success"
                        ? "bg-success"
                        : result.status === "compile_error"
                        ? "bg-warning"
                        : "bg-danger"
                    }`}
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveRightTab("stdin")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-ui cursor-pointer ${
                  activeRightTab === "stdin"
                    ? "bg-card text-foreground border border-border"
                    : "text-muted-foreground hover:text-foreground hover:bg-card/60"
                }`}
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
                className="flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground transition-ui cursor-pointer"
                title="Copy output text"
              >
                {copiedOutput ? <Check className="size-3 text-success-text" /> : <Copy className="size-3" />}
                <span>{copiedOutput ? "Copied" : "Copy Output"}</span>
              </button>
            )}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-auto p-4 flex flex-col justify-between">
            {activeRightTab === "output" ? (
              <div className="space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  {/* Status & Benchmark Header */}
                  {result && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-border text-xs">
                      <div className="flex items-center gap-1.5">
                        {result.status === "success" && (
                          <span className="inline-flex items-center gap-1 font-semibold text-success-text">
                            <CheckCircle2 className="size-3.5" />
                            Success (Exit 0)
                          </span>
                        )}
                        {result.status === "compile_error" && (
                          <span className="inline-flex items-center gap-1 font-semibold text-warning-text">
                            <AlertTriangle className="size-3.5" />
                            Compilation Error
                          </span>
                        )}
                        {result.status === "runtime_error" && (
                          <span className="inline-flex items-center gap-1 font-semibold text-danger-text">
                            <XCircle className="size-3.5" />
                            Runtime Error (Exit {result.exitCode})
                          </span>
                        )}
                        {result.status === "time_limit_exceeded" && (
                          <span className="inline-flex items-center gap-1 font-semibold text-warning-text">
                            <Clock className="size-3.5" />
                            Time Limit Exceeded
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3" />
                          {result.executionTimeMs}ms
                        </span>
                        {result.memoryKb && (
                          <span className="inline-flex items-center gap-1">
                            <Cpu className="size-3" />
                            {(result.memoryKb / 1024).toFixed(1)}MB
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Output Terminal Stream */}
                  {isRunning ? (
                    <div className="flex flex-col items-center justify-center py-16 space-y-2 text-xs text-muted-foreground">
                      <div className="size-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                      <span>Compiling and executing {selectedLang.name}...</span>
                    </div>
                  ) : result ? (
                    <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap select-text text-foreground max-h-[320px] overflow-y-auto">
                      {result.output}
                    </pre>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-center text-xs text-muted-foreground space-y-1">
                      <Terminal className="size-8 text-fg-subtle/50 mb-2" />
                      <p className="font-semibold text-foreground">Program output will appear here</p>
                      <p className="max-w-xs">
                        Click Run Code or press <kbd className="font-mono px-1.5 py-0.5 rounded bg-surface-muted border border-border">Ctrl+Enter</kbd> to execute.
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-border text-xs text-fg-subtle flex items-center justify-between">
                  <span>DSALoop Sandbox Execution</span>
                </div>
              </div>
            ) : (
              /* Stdin Editor Tab */
              <div className="flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5 flex-1 flex flex-col">
                  <label htmlFor="stdin-textarea" className="text-xs font-bold text-foreground flex items-center justify-between">
                    <span>Input arguments / test inputs:</span>
                    <span className="text-[10px] font-normal text-muted-foreground">Passed to stdin stream</span>
                  </label>
                  <textarea
                    id="stdin-textarea"
                    value={stdin}
                    onChange={(e) => setStdin(e.target.value)}
                    placeholder="Enter input text here (line by line)..."
                    className="flex-1 w-full p-3 rounded-xl border border-border/80 bg-card font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none min-h-[300px]"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Programs using <code className="font-mono text-primary font-bold">scanf</code>, <code className="font-mono text-primary font-bold">cin &gt;&gt;</code>, <code className="font-mono text-primary font-bold">input()</code>, or <code className="font-mono text-primary font-bold">Scanner</code> will read from this buffer.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Language Guide */}
      <section className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">
            Online {selectedLang.name} Compiler Guide
          </h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-3xl leading-relaxed">
            {selectedLang.description} Write standard programs directly inside your browser without local toolchains.
          </p>
        </div>

        {/* Features Checklist */}
        <div className="grid sm:grid-cols-2 gap-3 pt-2">
          {selectedLang.features.map((feat, idx) => (
            <div key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-surface-muted border border-border text-xs">
              <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
              <span className="text-foreground font-medium">{feat}</span>
            </div>
          ))}
        </div>

        {/* Quick Language Switcher */}
        <div className="pt-4 border-t border-border">
          <p className="text-xs font-semibold text-muted-foreground mb-3">
            Switch language compiler
          </p>
          <div className="flex flex-wrap gap-2">
            {SUPPORTED_LANGUAGES.map((l) => (
              <Link
                key={l.id}
                href={l.route}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-ui ${
                  l.id === selectedLang.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface-muted hover:bg-surface-sunken text-muted-foreground hover:text-foreground border border-border"
                }`}
              >
                {l.name}
              </Link>
            ))}
          </div>
        </div>

        {/* FAQs */}
        {selectedLang.faq.length > 0 && (
          <div className="pt-4 border-t border-border space-y-3">
            <h3 className="font-heading text-base font-bold text-foreground">
              Frequently asked questions
            </h3>
            <div className="space-y-2.5">
              {selectedLang.faq.map((item, i) => (
                <details
                  key={i}
                  className="rounded-xl border border-border bg-surface-muted/40 p-4 group"
                >
                  <summary className="font-heading font-semibold text-sm cursor-pointer list-none flex justify-between items-center text-foreground">
                    <span>{item.question}</span>
                    <span className="text-muted-foreground group-open:rotate-45 transition-ui text-base">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
