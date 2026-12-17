"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Cpu,
  Send,
  BookOpen,
  ChevronLeft,
  FileText,
  Layers,
  Plus,
  Trash2,
  Code2,
  Maximize2,
  Minimize2,
  ExternalLink,
  History,
} from "lucide-react";
import { CodeEditor } from "@/components/compiler/code-editor";
import {
  SUPPORTED_LANGUAGES,
  getLanguageById,
  type LanguageDefinition,
} from "@/lib/compiler/languages";
import { executeCode, type ExecutionResult } from "@/lib/compiler/execute";
import {
  extractSampleTestCases,
  submitAuthoritativeJudge,
  compareOutputs,
} from "@/lib/judge/runner";
import { getProblemStarterTemplate } from "@/lib/judge/starter-code";
import type { TestCase, JudgeSubmissionResult } from "@/lib/judge/types";
import type { Problem, SolutionFile } from "@/lib/schema/types";
import { DifficultyBadge, Badge } from "@/components/ui/badge";
import { CodeTabs } from "@/components/problem/code-tabs";
import { MarkdownBody } from "@/components/markdown-body";
import Image from "next/image";
import { ThemeToggle } from "@/components/theme-toggle";
import { CampusLoopUserButton } from "@/components/auth/campusloop-user-button";
import { cn } from "@/lib/utils/cn";

interface LeetCodeWorkspaceProps {
  problem: Problem;
  sectionsHtml: { id: string; title: string; html: string }[];
}

export function LeetCodeWorkspace({
  problem,
  sectionsHtml,
}: LeetCodeWorkspaceProps) {
  const { slug, title, solutions } = problem;

  // Navigation tab for left panel
  const [leftTab, setLeftTab] = useState<"description" | "editorial" | "solutions" | "submissions">("description");

  // Mobile navigation tab
  const [mobileTab, setMobileTab] = useState<"problem" | "code" | "console">("code");

  // Available languages
  const availableLangIds = useMemo(() => {
    const fromSolutions = Object.keys(solutions);
    const defaults = ["python", "cpp", "java", "javascript", "typescript", "go", "rust", "c"];
    return Array.from(new Set([...fromSolutions, ...defaults]));
  }, [solutions]);

  // Initial language selection
  const initialLang = useMemo(() => {
    if (solutions["python"]) return "python";
    const keys = Object.keys(solutions);
    return keys.length > 0 ? keys[0] : "python";
  }, [solutions]);

  const [selectedLang, setSelectedLang] = useState<string>(initialLang);

  // Starter code resolution: Clean function signature, NOT full solution
  const getInitialCode = useCallback(
    (langId: string) => {
      const template = getProblemStarterTemplate(problem, langId);
      if (typeof window !== "undefined") {
        try {
          const draft = localStorage.getItem(`dsaloop:draft:${slug}:${langId}`);
          const sol = solutions[langId] || solutions[langId.toLowerCase()];
          // If draft exists and is not the full reference solution, keep draft
          if (draft && draft.trim() && (!sol?.code || draft.trim() !== sol.code.trim())) {
            return draft;
          }
        } catch {
          // ignore
        }
      }

      return template;
    },
    [problem, slug, solutions]
  );

  const [code, setCode] = useState<string>(() => getInitialCode(initialLang));

  const handleLanguageChange = useCallback(
    (newLang: string) => {
      setSelectedLang(newLang);
      setCode(getInitialCode(newLang));
    },
    [getInitialCode]
  );

  // Test cases
  const initialCases = useMemo(() => {
    return extractSampleTestCases(undefined, slug);
  }, [slug]);

  const [testCases, setTestCases] = useState<TestCase[]>(initialCases);
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    initialCases[0]?.id || "case-1"
  );
  const [consoleTab, setConsoleTab] = useState<"cases" | "run_result" | "judge_result">("cases");

  // Run Code state
  const [isRunning, setIsRunning] = useState(false);
  const [runResult, setRunResult] = useState<{
    testCase: TestCase;
    exec: ExecutionResult;
    passed: boolean;
  } | null>(null);

  // Judge Submission state
  const [isJudging, setIsJudging] = useState(false);
  const [judgeResult, setJudgeResult] = useState<JudgeSubmissionResult | null>(null);
  const [submissionHistory, setSubmissionHistory] = useState<
    { date: string; verdict: string; timeMs: number; memoryKb: number }[]
  >([]);

  const activeTestCase = useMemo(() => {
    return (
      testCases.find((tc) => tc.id === selectedCaseId) ||
      testCases[0] || {
        id: "custom",
        name: "Custom",
        input: "",
        expectedOutput: "",
      }
    );
  }, [testCases, selectedCaseId]);

  const updateActiveTestCase = useCallback(
    (field: "input" | "expectedOutput", val: string) => {
      setTestCases((prev) =>
        prev.map((tc) =>
          tc.id === activeTestCase.id ? { ...tc, [field]: val } : tc
        )
      );
    },
    [activeTestCase.id]
  );

  const addCustomTestCase = useCallback(() => {
    const newId = `custom-${Date.now()}`;
    const newCase: TestCase = {
      id: newId,
      name: `Case ${testCases.length + 1}`,
      input: "",
      expectedOutput: "",
      isCustom: true,
    };
    setTestCases((prev) => [...prev, newCase]);
    setSelectedCaseId(newId);
    setConsoleTab("cases");
  }, [testCases.length]);

  const deleteTestCase = useCallback(
    (id: string) => {
      if (testCases.length <= 1) return;
      setTestCases((prev) => prev.filter((tc) => tc.id !== id));
      if (selectedCaseId === id) {
        setSelectedCaseId(testCases[0].id);
      }
    },
    [testCases, selectedCaseId]
  );

  const loadReferenceSolution = useCallback(() => {
    const sol = solutions[selectedLang] || solutions[selectedLang.toLowerCase()];
    if (sol?.code) {
      setCode(sol.code);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(`dsaloop:draft:${slug}:${selectedLang}`, sol.code);
        } catch {
          // ignore
        }
      }
    }
  }, [solutions, selectedLang, slug]);

  const resetToTemplate = useCallback(() => {
    const template = getProblemStarterTemplate(problem, selectedLang);
    setCode(template);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`dsaloop:draft:${slug}:${selectedLang}`, template);
      } catch {
        // ignore
      }
    }
  }, [problem, selectedLang, slug]);

  // Run code against active test case
  const handleRun = useCallback(async () => {
    if (isRunning || isJudging) return;
    setIsRunning(true);
    setConsoleTab("run_result");
    setMobileTab("console");

    try {
      const exec = await executeCode({
        slug,
        language: selectedLang,
        code,
        stdin: activeTestCase.input,
        timeoutMs: 10000,
      });

      const passed =
        exec.status === "success" &&
        compareOutputs(exec.stdout, activeTestCase.expectedOutput);

      setRunResult({
        testCase: activeTestCase,
        exec,
        passed,
      });
    } catch (err: unknown) {
      setRunResult({
        testCase: activeTestCase,
        exec: {
          status: "error",
          stdout: "",
          stderr: err instanceof Error ? err.message : "Run failed",
          output: `Error: ${err instanceof Error ? err.message : "Run failed"}`,
          exitCode: 1,
          executionTimeMs: 0,
          provider: "error",
        },
        passed: false,
      });
    } finally {
      setIsRunning(false);
    }
  }, [isRunning, isJudging, selectedLang, code, activeTestCase]);

  // Submit code to judge
  const handleSubmit = useCallback(async () => {
    if (isRunning || isJudging) return;
    setIsJudging(true);
    setConsoleTab("judge_result");
    setMobileTab("console");

    try {
      const res = await submitAuthoritativeJudge(slug, selectedLang, code, testCases);
      setJudgeResult(res);

      // Record in local submission history
      setSubmissionHistory((prev) => [
        {
          date: new Date().toLocaleTimeString(),
          verdict: res.verdict,
          timeMs: res.executionTimeMs,
          memoryKb: res.memoryKb,
        },
        ...prev.slice(0, 9),
      ]);
    } catch (err: unknown) {
      setJudgeResult({
        verdict: "INTERNAL_ERROR",
        passedCount: 0,
        totalCount: testCases.length,
        executionTimeMs: 0,
        memoryKb: 0,
        results: [],
        error: err instanceof Error ? err.message : "Judge execution failed",
      });
    } finally {
      setIsJudging(false);
    }
  }, [isRunning, isJudging, slug, selectedLang, code, testCases]);

  const hasReference = Boolean(
    solutions[selectedLang] || solutions[selectedLang.toLowerCase()]
  );

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground select-none">
      {/* Top Workspace Header */}
      <header className="h-14 border-b border-border bg-surface px-3 sm:px-5 flex items-center justify-between gap-3 shrink-0">
        {/* Left: Brand Link, Back Link & Problem Title */}
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-2 shrink-0 mr-1 transition-ui hover:opacity-90"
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

          <Link
            href={`/problems/${slug}`}
            className="inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-muted transition-ui shrink-0"
            title="Return to problem notes"
          >
            <ChevronLeft className="size-4" />
            <span className="hidden md:inline">Notes</span>
          </Link>

          <span className="text-border hidden sm:inline" aria-hidden>/</span>

          <span className="text-xs font-mono text-fg-subtle tabular-nums shrink-0">
            #{problem.number}
          </span>
          <h1 className="font-heading font-bold text-sm tracking-tight text-foreground truncate max-w-[130px] sm:max-w-[260px]">
            {title}
          </h1>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>

        {/* Center: Run & Submit */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRun}
            disabled={isRunning || isJudging}
            className="h-9 px-3.5 rounded-full border border-border bg-surface hover:bg-surface-muted text-xs font-semibold text-foreground inline-flex items-center gap-1.5 transition-ui press-scale disabled:opacity-50 cursor-pointer"
            title="Run code against active testcase (Ctrl+Enter)"
          >
            <Play className={cn("size-3.5 text-success-text", isRunning && "animate-spin")} />
            <span className="hidden sm:inline">{isRunning ? "Running..." : "Run"}</span>
            <kbd className="hidden lg:inline text-[10px] px-1.5 py-0.5 rounded bg-surface-muted text-muted-foreground font-mono">
              Ctrl+↵
            </kbd>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isRunning || isJudging}
            className="h-9 px-4 rounded-full bg-primary text-primary-foreground hover:bg-primary-hover text-xs font-semibold inline-flex items-center gap-1.5 transition-ui press-scale disabled:opacity-50 cursor-pointer"
            title="Submit solution to online judge"
          >
            <Send className={cn("size-3.5", isJudging && "animate-pulse")} />
            <span>{isJudging ? "Judging..." : "Submit"}</span>
          </button>
        </div>

        {/* Right: Theme Toggle & CampusLoop Account */}
        <div className="flex items-center gap-1.5 shrink-0">
          <ThemeToggle />
          <CampusLoopUserButton variant="workspace" />
        </div>
      </header>

      {/* Mobile Tab Switcher */}
      <div className="flex md:hidden border-b border-border bg-surface-muted px-2 py-1.5 gap-1 text-xs">
        <button
          type="button"
          onClick={() => setMobileTab("problem")}
          className={cn(
            "flex-1 min-h-10 py-2 text-center font-semibold rounded-lg transition-ui cursor-pointer",
            mobileTab === "problem" ? "bg-surface text-foreground border border-border" : "text-muted-foreground"
          )}
        >
          Description
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("code")}
          className={cn(
            "flex-1 min-h-10 py-2 text-center font-semibold rounded-lg transition-ui cursor-pointer",
            mobileTab === "code" ? "bg-surface text-foreground border border-border" : "text-muted-foreground"
          )}
        >
          Code
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("console")}
          className={cn(
            "flex-1 min-h-10 py-2 text-center font-semibold rounded-lg transition-ui cursor-pointer",
            mobileTab === "console" ? "bg-surface text-foreground border border-border" : "text-muted-foreground"
          )}
        >
          Console
        </button>
      </div>

      {/* Main Split Layout: Left Problem Details & Right Editor / Console */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border overflow-hidden">
        {/* Left Column: Problem Tabs */}
        <div
          className={cn(
            "flex flex-col flex-1 md:h-[calc(100vh-3.5rem)] overflow-hidden bg-surface",
            mobileTab !== "problem" && "hidden md:flex"
          )}
        >
          {/* Left Panel Tabs Bar */}
          <div className="flex items-center border-b border-border bg-surface-muted px-3 py-2 text-xs gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setLeftTab("description")}
              className={cn(
                "h-8 px-3 rounded-lg font-medium transition-ui flex items-center gap-1.5 cursor-pointer",
                leftTab === "description"
                  ? "bg-surface text-foreground font-semibold border border-border"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <FileText className="size-3.5" />
              <span>Description</span>
            </button>

            <button
              type="button"
              onClick={() => setLeftTab("solutions")}
              className={cn(
                "h-8 px-3 rounded-lg font-medium transition-ui flex items-center gap-1.5 cursor-pointer",
                leftTab === "solutions"
                  ? "bg-surface text-foreground font-semibold border border-border"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <BookOpen className="size-3.5" />
              <span>Solutions</span>
            </button>

            <button
              type="button"
              onClick={() => setLeftTab("submissions")}
              className={cn(
                "h-8 px-3 rounded-lg font-medium transition-ui flex items-center gap-1.5 cursor-pointer",
                leftTab === "submissions"
                  ? "bg-surface text-foreground font-semibold border border-border"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <History className="size-3.5" />
              <span>Submissions</span>
            </button>
          </div>

          {/* Left Panel Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 select-text text-sm leading-relaxed">
            {leftTab === "description" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                    {title}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <DifficultyBadge difficulty={problem.difficulty} />
                    <span className="text-xs text-muted-foreground">
                      Time: <strong className="text-foreground">{problem.timeComplexity}</strong>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Space: <strong className="text-foreground">{problem.spaceComplexity}</strong>
                    </span>
                  </div>
                </div>

                {/* Beginner Explanation & Problem Body */}
                <div className="space-y-4">
                  {sectionsHtml.slice(0, 3).map((sec) => (
                    <div key={sec.id} className="space-y-2">
                      <h3 className="font-heading font-semibold text-foreground text-sm border-b border-border/40 pb-1">
                        {sec.title}
                      </h3>
                      <MarkdownBody html={sec.html} />
                    </div>
                  ))}
                </div>

                {/* Topics & Patterns Tags */}
                <div className="space-y-2 pt-2 border-t border-border/40">
                  <span className="text-xs font-semibold text-muted-foreground block">
                    Tags &amp; Patterns
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {problem.topics.map((t) => (
                      <Badge key={t} variant="default">
                        {t.replace(/-/g, " ")}
                      </Badge>
                    ))}
                    {problem.patterns.map((p) => (
                      <Badge key={p} variant="outline">
                        {p.replace(/-/g, " ")}
                      </Badge>
                    ))}
                    {problem.companies.map((c) => (
                      <Badge key={c} variant="muted">
                        {c}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* LeetCode official statement link */}
                <div className="pt-2">
                  <a
                    href={problem.leetcodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                  >
                    <span>View original statement on LeetCode</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}

            {leftTab === "solutions" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-foreground">
                    Official Reference Solutions
                  </h3>
                  {hasReference && (
                    <button
                      onClick={loadReferenceSolution}
                      className="text-xs text-primary hover:underline font-semibold"
                    >
                      Load into Editor →
                    </button>
                  )}
                </div>
                <CodeTabs solutions={problem.solutions} />
              </div>
            )}

            {leftTab === "submissions" && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Session Submissions
                </h3>
                {submissionHistory.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-6 text-center">
                    No submissions yet. Click <strong>Submit</strong> to evaluate your solution.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {submissionHistory.map((sub, i) => (
                      <div
                        key={i}
                        className={cn(
                          "p-3 rounded-xl border text-xs flex items-center justify-between",
                          sub.verdict === "ACCEPTED"
                            ? "border-success/30 bg-success-subtle text-success-text"
                            : "border-danger/30 bg-danger-subtle text-danger-text"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          {sub.verdict === "ACCEPTED" ? (
                            <CheckCircle2 className="size-4 text-success-text" />
                          ) : (
                            <XCircle className="size-4 text-danger-text" />
                          )}
                          <span className="font-bold">{sub.verdict}</span>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground tabular-nums">
                          <span>{sub.timeMs}ms</span>
                          <span>{sub.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: CodeMirror 6 Editor & Console Drawer */}
        <div
          className={cn(
            "flex flex-col flex-1 md:h-[calc(100vh-3.5rem)] overflow-hidden bg-background",
            mobileTab === "problem" && "hidden md:flex"
          )}
        >
          {/* Editor Header Bar (Language, Template, Reset) */}
          <div className="flex items-center justify-between border-b border-border bg-surface-muted px-3 py-2 text-xs shrink-0">
            <div className="flex items-center gap-2">
              <select
                value={selectedLang}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="h-8 rounded-lg bg-surface border border-border px-2.5 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                aria-label="Editor Language"
              >
                {availableLangIds.map((lid) => {
                  const def = getLanguageById(lid);
                  return (
                    <option key={lid} value={lid}>
                      {def?.name || lid}
                    </option>
                  );
                })}
              </select>

              {hasReference && (
                <button
                  type="button"
                  onClick={loadReferenceSolution}
                  className="h-8 px-2.5 rounded-lg border border-border bg-surface hover:bg-surface-sunken text-xs font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-ui cursor-pointer"
                  title="Load reference solution into editor"
                >
                  <BookOpen className="size-3.5" />
                  <span>Reference</span>
                </button>
              )}

              <button
                type="button"
                onClick={resetToTemplate}
                className="h-8 px-2.5 rounded-lg border border-border bg-surface hover:bg-surface-sunken text-xs font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-ui cursor-pointer"
                title="Reset to starter scaffold template"
              >
                <RotateCcw className="size-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <span className="text-xs font-mono text-fg-subtle hidden sm:inline">
              Ctrl+Enter to run
            </span>
          </div>

          {/* CodeMirror 6 Editor Body */}
          <div className={cn("flex-1 overflow-hidden", mobileTab === "console" && "hidden md:flex")}>
            <CodeEditor
              value={code}
              onChange={setCode}
              language={selectedLang}
              height="100%"
              onRun={handleRun}
              storageKey={`dsaloop:draft:${slug}:${selectedLang}`}
              className="h-full rounded-none border-none"
            />
          </div>

          {/* Bottom Console Drawer */}
          <div className="h-64 sm:h-72 border-t border-border bg-surface flex flex-col shrink-0 overflow-hidden">
            {/* Console Drawer Navigation */}
            <div className="flex items-center justify-between border-b border-border bg-surface-muted px-3 py-2 text-xs shrink-0">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setConsoleTab("cases")}
                  className={cn(
                    "h-8 px-2.5 rounded-lg font-medium transition-ui flex items-center gap-1.5 cursor-pointer",
                    consoleTab === "cases"
                      ? "bg-surface text-foreground font-semibold border border-border"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Layers className="size-3.5" />
                  <span>Test Cases ({testCases.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConsoleTab("run_result")}
                  className={cn(
                    "h-8 px-2.5 rounded-lg font-medium transition-ui flex items-center gap-1.5 cursor-pointer",
                    consoleTab === "run_result"
                      ? "bg-surface text-foreground font-semibold border border-border"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Play className="size-3.5 text-success-text" />
                  <span>Run Result</span>
                  {runResult && (
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        runResult.passed ? "bg-success" : "bg-danger"
                      )}
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setConsoleTab("judge_result")}
                  className={cn(
                    "h-8 px-2.5 rounded-lg font-medium transition-ui flex items-center gap-1.5 cursor-pointer",
                    consoleTab === "judge_result"
                      ? "bg-surface text-foreground font-semibold border border-border"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <CheckCircle2 className="size-3.5 text-primary" />
                  <span>Judge Verdict</span>
                  {judgeResult && (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded text-[10px] font-bold",
                        judgeResult.verdict === "ACCEPTED"
                          ? "bg-success-subtle text-success-text"
                          : "bg-danger-subtle text-danger-text"
                      )}
                    >
                      {judgeResult.verdict}
                    </span>
                  )}
                </button>
              </div>

              <span className="text-xs font-mono text-fg-subtle hidden sm:inline">
                Sandbox Execution
              </span>
            </div>

            {/* Console Content Area */}
            <div className="flex-1 overflow-y-auto p-3.5 text-xs">
              {/* Tab 1: Test Cases */}
              {consoleTab === "cases" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {testCases.map((tc) => (
                      <div key={tc.id} className="inline-flex items-center">
                        <button
                          type="button"
                          onClick={() => setSelectedCaseId(tc.id)}
                          className={cn(
                            "h-8 px-3 rounded-lg text-xs font-medium transition-ui cursor-pointer",
                            selectedCaseId === tc.id
                              ? "bg-primary text-primary-foreground font-semibold"
                              : "bg-surface-muted hover:bg-surface-sunken text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {tc.name}
                        </button>
                        {tc.isCustom && testCases.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteTestCase(tc.id)}
                            aria-label={`Delete ${tc.name}`}
                            className="ml-1 inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:text-danger-text hover:bg-danger-subtle transition-ui cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addCustomTestCase}
                      className="h-8 px-2.5 rounded-lg text-xs border border-dashed border-border text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-ui cursor-pointer"
                    >
                      <Plus className="size-3.5" />
                      <span>Case</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="ws-input" className="text-xs font-semibold text-muted-foreground block mb-1">
                        Input (stdin)
                      </label>
                      <textarea
                        id="ws-input"
                        value={activeTestCase.input}
                        onChange={(e) => updateActiveTestCase("input", e.target.value)}
                        placeholder="Stdin inputs..."
                        rows={3}
                        className="w-full rounded-xl border border-border bg-surface p-2.5 font-mono text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="ws-expected" className="text-xs font-semibold text-muted-foreground block mb-1">
                        Expected output
                      </label>
                      <textarea
                        id="ws-expected"
                        value={activeTestCase.expectedOutput}
                        onChange={(e) => updateActiveTestCase("expectedOutput", e.target.value)}
                        placeholder="Expected stdout..."
                        rows={3}
                        className="w-full rounded-xl border border-border bg-surface p-2.5 font-mono text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Run Result */}
              {consoleTab === "run_result" && (
                <div className="space-y-3">
                  {isRunning ? (
                    <div className="py-6 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <Play className="size-5 animate-spin text-primary" />
                      <span className="text-xs font-mono">Running code in sandbox...</span>
                    </div>
                  ) : runResult ? (
                    <div className="space-y-3">
                      <div
                        className={cn(
                          "flex items-center justify-between p-2.5 rounded-xl border text-xs",
                          runResult.passed
                            ? "bg-success-subtle border-success/30 text-success-text"
                            : "bg-danger-subtle border-danger/30 text-danger-text"
                        )}
                      >
                        <div className="flex items-center gap-1.5 font-semibold">
                          {runResult.passed ? (
                            <CheckCircle2 className="size-4 text-success-text" />
                          ) : (
                            <AlertTriangle className="size-4 text-warning-text" />
                          )}
                          <span>{runResult.passed ? "Passed" : "Wrong Answer"}</span>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                          <span>{runResult.exec.executionTimeMs}ms</span>
                          <span className="opacity-70">{runResult.exec.provider}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs">
                        <div>
                          <span className="text-xs text-muted-foreground block mb-1">Your output</span>
                          <pre className="p-2.5 rounded-xl bg-surface-muted border border-border overflow-x-auto min-h-[48px]">
                            {runResult.exec.stdout || "(empty)"}
                          </pre>
                        </div>
                        <div>
                          <span className="text-xs text-muted-foreground block mb-1">Expected output</span>
                          <pre className="p-2.5 rounded-xl bg-surface-muted border border-border overflow-x-auto min-h-[48px]">
                            {runResult.testCase.expectedOutput || "(not set)"}
                          </pre>
                        </div>
                      </div>

                      {runResult.exec.stderr && (
                        <div className="text-danger-text font-mono text-xs p-2.5 rounded-xl bg-danger-subtle border border-danger/25 whitespace-pre-wrap">
                          {runResult.exec.stderr}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-6">
                      Click <strong>Run</strong> or press <strong>Ctrl+Enter</strong> to execute against the active test case.
                    </p>
                  )}
                </div>
              )}

              {/* Tab 3: Judge Submission */}
              {consoleTab === "judge_result" && (
                <div className="space-y-2.5">
                  {isJudging ? (
                    <div className="py-6 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <Send className="size-5 animate-spin text-primary" />
                      <span className="text-xs font-mono">Judging against all test cases...</span>
                    </div>
                  ) : judgeResult ? (
                    <div className="space-y-3">
                      <div
                        className={cn(
                          "p-3 rounded-xl border flex items-center justify-between",
                          judgeResult.verdict === "ACCEPTED"
                            ? "bg-success-subtle border-success/30 text-success-text"
                            : "bg-danger-subtle border-danger/30 text-danger-text"
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          {judgeResult.verdict === "ACCEPTED" ? (
                            <CheckCircle2 className="size-5 text-success-text shrink-0" />
                          ) : (
                            <XCircle className="size-5 text-danger-text shrink-0" />
                          )}
                          <div>
                            <span className="font-bold text-sm block">
                              {judgeResult.verdict === "ACCEPTED" ? "Accepted" : judgeResult.verdict}
                            </span>
                            <span className="text-xs opacity-85 tabular-nums">
                              Passed {judgeResult.passedCount} / {judgeResult.totalCount} test cases
                            </span>
                          </div>
                        </div>

                        <div className="font-mono text-xs tabular-nums">
                          <span>{judgeResult.executionTimeMs} ms</span>
                        </div>
                      </div>

                      {/* Tests list */}
                      <div className="grid grid-cols-1 gap-1.5 font-mono text-xs">
                        {judgeResult.results.map((tr) => (
                          <div
                            key={tr.testCaseId}
                            className={cn(
                              "p-2.5 rounded-xl border flex items-center justify-between",
                              tr.passed
                                ? "border-success/25 bg-success-subtle/60"
                                : "border-danger/25 bg-danger-subtle/60"
                            )}
                          >
                            <span className="flex items-center gap-1.5 font-sans font-semibold text-foreground">
                              {tr.passed ? (
                                <CheckCircle2 className="size-3.5 text-success-text" />
                              ) : (
                                <XCircle className="size-3.5 text-danger-text" />
                              )}
                              {tr.name}
                            </span>
                            <span className="text-muted-foreground tabular-nums">{tr.executionTimeMs}ms</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-6">
                      Click <strong>Submit</strong> to evaluate your solution against the full test suite.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
