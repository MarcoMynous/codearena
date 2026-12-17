"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Play,
  XCircle,
} from "lucide-react";
import type { PracticeProblem } from "@/lib/problems";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#141416] font-mono text-[12px] text-[#A1A1AA]">
      Loading Monaco Editor…
    </div>
  ),
});

interface TestResult {
  name: string;
  passed: boolean;
  got: string;
  expected: string;
}

export function PracticeWorkspaceClient({
  problem,
}: {
  problem: PracticeProblem;
}) {
  const [code, setCode] = useState(problem.starterJs);
  const [hintLevel, setHintLevel] = useState(0);
  const [results, setResults] = useState<TestResult[] | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  function runTests() {
    setRunError(null);
    try {
      // Execute user's pure `solve` function against the curated sample tests
      const factory = new Function(`${code}\nreturn solve;`);
      const solveFn = factory() as (...args: unknown[]) => unknown;
      if (typeof solveFn !== "function") {
        setRunError("Expected a function named `solve(...)`.");
        return;
      }

      const evaluated: TestResult[] = problem.testCases.map((tc) => {
        const clonedArgs = JSON.parse(JSON.stringify(tc.args)) as unknown[];
        const actual = solveFn(...clonedArgs);
        const passed = JSON.stringify(actual) === JSON.stringify(tc.expected);
        return {
          name: tc.name,
          passed,
          got: JSON.stringify(actual),
          expected: JSON.stringify(tc.expected),
        };
      });
      setResults(evaluated);
    } catch (err) {
      setRunError(err instanceof Error ? err.message : "Runtime error");
      setResults(null);
    }
  }

  const allPassed =
    results !== null && results.length > 0 && results.every((r) => r.passed);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F3] text-[#111111]">
      {/* Focused IDE Top Bar (hides floating dock per S03 spec) */}
      <header className="flex h-14 items-center justify-between border-b border-[#E5E5E0] bg-white px-4">
        <div className="flex items-center gap-3">
          <Link
            href="/studio/problems"
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5E5E0] px-2.5 py-1 font-mono text-[12px] font-semibold text-[#52525B] hover:bg-[#FAF9F6] hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Problems
          </Link>
          <span className="font-display text-[16px] font-bold">
            {problem.title}
          </span>
          <span className="rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#EA580C]">
            {problem.difficulty} · {problem.topic}
          </span>
        </div>

        <button
          type="button"
          onClick={runTests}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F97316] px-4 text-[13px] font-semibold text-white hover:bg-[#EA580C]"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          Run Sample Tests
        </button>
      </header>

      {/* Split Workspace */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left: Statement + 4-Level Progressive AI Hints (S04) */}
        <aside className="border-r border-[#E5E5E0] bg-white p-6 lg:col-span-5">
          <div className="font-mono text-[11px] font-bold uppercase text-[#71717A]">
            Problem Statement
          </div>
          <p className="mt-2 text-[14px] leading-relaxed text-[#27272A]">
            {problem.statement}
          </p>

          <div className="mt-5 space-y-3">
            <div className="font-mono text-[11px] font-bold uppercase text-[#71717A]">
              Examples
            </div>
            {problem.examples.map((ex, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3.5 font-mono text-[12px]"
              >
                <div>
                  <span className="text-[#71717A]">Input:</span> {ex.input}
                </div>
                <div className="mt-1">
                  <span className="text-[#71717A]">Output:</span>{" "}
                  <strong className="text-[#111111]">{ex.output}</strong>
                </div>
                {ex.explanation && (
                  <div className="mt-1 text-[11.5px] text-[#52525B]">
                    {ex.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* 4-Level Progressive Hints (Confirmed Spec) */}
          <div className="mt-6 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#2563EB]">
                <Lightbulb className="h-4 w-4" />
                Progressive AI Coach ({hintLevel}/4)
              </div>
              {hintLevel < 4 && (
                <button
                  type="button"
                  onClick={() => setHintLevel((h) => Math.min(4, h + 1))}
                  className="rounded-lg bg-[#2563EB] px-2.5 py-1 font-mono text-[11px] font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Reveal Level {hintLevel + 1} Hint
                </button>
              )}
            </div>
            {hintLevel === 0 ? (
              <p className="mt-2 text-[12.5px] text-[#3F3F46]">
                Stuck? Reveal hints progressively — Conceptual → Algorithmic →
                Implementation → Full Explanation — without silently rewriting
                your code.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {problem.hints.slice(0, hintLevel).map((h, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-[#BFDBFE] bg-white p-2.5 text-[12.5px] text-[#1E3A8A]"
                  >
                    {h}
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right: Monaco Editor + Test Results */}
        <div className="flex flex-col lg:col-span-7">
          <div className="h-[420px] flex-1 bg-[#141416]">
            <MonacoEditor
              height="100%"
              defaultLanguage="javascript"
              theme="vs-dark"
              value={code}
              onChange={(val) => setCode(val ?? "")}
              options={{
                fontSize: 13.5,
                minimap: { enabled: false },
                padding: { top: 14 },
              }}
            />
          </div>

          <div className="border-t border-[#E5E5E0] bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase text-[#71717A]">
                Test Case Output (Practice — Non-ELO)
              </span>
              {allPassed && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#059669]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  All Sample Tests Accepted
                </span>
              )}
            </div>

            {runError && (
              <div className="mt-2.5 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] p-3 font-mono text-[12px] text-[#E11D48]">
                {runError}
              </div>
            )}

            {results && (
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {results.map((r) => (
                  <div
                    key={r.name}
                    className={`flex items-start gap-2 rounded-xl border p-2.5 font-mono text-[11.5px] ${
                      r.passed
                        ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                        : "border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239]"
                    }`}
                  >
                    {r.passed ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                    ) : (
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E11D48]" />
                    )}
                    <div>
                      <strong>{r.name}</strong>
                      <div className="text-[11px] opacity-85">
                        got {r.got} · expected {r.expected}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
