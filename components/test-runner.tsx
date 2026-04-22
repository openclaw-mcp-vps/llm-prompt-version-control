"use client";

import { useMemo, useState } from "react";
import { PlayCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type VersionOption = {
  id: string;
  versionNumber: number;
  label: string;
  createdAt: string;
};

type TestRunnerProps = {
  promptId: string;
  versions: VersionOption[];
};

type TestResult = {
  id: string;
  versionId: string;
  provider: "openai" | "anthropic" | "google";
  model: string;
  output: string;
  error: string | null;
  latencyMs: number;
  createdAt: string;
};

const providers = [
  { id: "openai", label: "GPT" },
  { id: "anthropic", label: "Claude" },
  { id: "google", label: "Gemini" }
] as const;

export function TestRunner({ promptId, versions }: TestRunnerProps) {
  const [input, setInput] = useState(
    "A user asks for a same-day refund after violating the no-refund policy. Return a concise but empathetic response."
  );
  const [selectedVersions, setSelectedVersions] = useState<string[]>(
    versions.slice(0, Math.min(2, versions.length)).map((version) => version.id)
  );
  const [selectedProviders, setSelectedProviders] = useState<Array<(typeof providers)[number]["id"]>>(
    providers.map((provider) => provider.id)
  );
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<TestResult[]>([]);

  const versionLookup = useMemo(() => {
    return new Map(versions.map((version) => [version.id, version]));
  }, [versions]);

  function toggleVersion(versionId: string) {
    setSelectedVersions((current) => {
      if (current.includes(versionId)) {
        return current.filter((value) => value !== versionId);
      }

      return [...current, versionId];
    });
  }

  function toggleProvider(providerId: (typeof providers)[number]["id"]) {
    setSelectedProviders((current) => {
      if (current.includes(providerId)) {
        return current.filter((value) => value !== providerId);
      }

      return [...current, providerId];
    });
  }

  async function runTest() {
    setRunning(true);
    setError(null);

    try {
      const response = await fetch(`/api/prompts/${promptId}/test`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          input,
          versionIds: selectedVersions,
          providers: selectedProviders
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Failed to run prompt test.");
      }

      setResults(payload.results as TestResult[]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unknown test error.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Prompt A/B Test Runner</CardTitle>
          <CardDescription>
            Send one input across multiple prompt versions and providers to pinpoint regressions quickly.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm text-[var(--text-muted)]">Test Input</p>
            <Textarea
              className="min-h-32 [font-family:var(--font-mono)]"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <p className="text-sm text-[var(--text-muted)]">Prompt Versions</p>
              <div className="space-y-2">
                {versions.map((version) => {
                  const selected = selectedVersions.includes(version.id);

                  return (
                    <button
                      type="button"
                      key={version.id}
                      onClick={() => toggleVersion(version.id)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-sm transition",
                        selected
                          ? "border-[var(--primary)] bg-[var(--primary)]/10"
                          : "border-[var(--border)] hover:border-[var(--primary)]"
                      )}
                    >
                      <span>
                        {version.label} <span className="text-[var(--text-muted)]">(v{version.versionNumber})</span>
                      </span>
                      {selected ? <Badge>Selected</Badge> : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-[var(--text-muted)]">Providers</p>
              <div className="space-y-2">
                {providers.map((provider) => {
                  const selected = selectedProviders.includes(provider.id);

                  return (
                    <button
                      type="button"
                      key={provider.id}
                      onClick={() => toggleProvider(provider.id)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-sm transition",
                        selected
                          ? "border-[var(--primary)] bg-[var(--primary)]/10"
                          : "border-[var(--border)] hover:border-[var(--primary)]"
                      )}
                    >
                      <span>{provider.label}</span>
                      {selected ? <Badge>Selected</Badge> : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={runTest}
              disabled={running || selectedProviders.length === 0 || selectedVersions.length === 0}
            >
              {running ? (
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <PlayCircle className="mr-2 h-4 w-4" />
              )}
              {running ? "Running Tests..." : "Run Prompt Matrix"}
            </Button>
            {error ? <span className="text-sm text-[var(--danger)]">{error}</span> : null}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {results.map((result) => {
          const version = versionLookup.get(result.versionId);

          return (
            <Card key={result.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">
                    {version?.label ?? "Unknown Version"} · {result.provider.toUpperCase()}
                  </CardTitle>
                  <Badge variant={result.error ? "danger" : "success"}>
                    {result.error ? "Failed" : `${result.latencyMs} ms`}
                  </Badge>
                </div>
                <CardDescription>Model: {result.model}</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-md border border-[var(--border)] bg-[var(--surface)] p-3 text-sm [font-family:var(--font-mono)]">
                  {result.error ?? result.output}
                </pre>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
