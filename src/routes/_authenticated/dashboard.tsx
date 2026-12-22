import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { ArrowRight, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { lovable } from "@/integrations/lovable-client";
import { ownedRuns } from "@/lib/active-runs";
import { createReport, listReports } from "@/lib/research.functions";
import { STAGE_LABELS, isStage, type ReportSummary } from "@/lib/research";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Research desk — ResearchMind" },
      { name: "description", content: "Start a new research report and revisit earlier ones." },
      { property: "og:title", content: "Research desk — ResearchMind" },
      { property: "og:description", content: "Start a new research report and revisit earlier ones." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

function statusText(report: ReportSummary): string {
  if (report.status === "completed") return "Completed";
  if (report.status === "failed") return "Stopped";
  return isStage(report.status) ? `${STAGE_LABELS[report.status].name} working` : report.status;
}

function Dashboard() {
  const { data: session } = lovable.auth.useSession();
  const navigate = useNavigate();
  const [topic, setTopic] = useState("");
  const create = useServerFn(createReport);
  const list = useServerFn(listReports);

  const history = useQuery({
    queryKey: ["reports"],
    queryFn: () => list(),
    enabled: !!session,
  });

  const start = useMutation({
    mutationFn: (value: string) => create({ data: { topic: value } }),
    onSuccess: ({ id }) => {
      ownedRuns.add(id);
      void navigate({ to: "/reports/$reportId", params: { reportId: id } });
    },
  });

  const trimmed = topic.trim();
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (trimmed.length >= 3 && !start.isPending) start.mutate(trimmed);
  };

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <section>
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          What do you want to research?
        </h1>
        <form onSubmit={onSubmit} className="mt-6 rounded-md border border-border bg-card p-5">
          <label htmlFor="topic" className="text-sm font-medium">
            Research topic
          </label>
          <Textarea
            id="topic"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            maxLength={300}
            rows={3}
            placeholder="e.g. How are perovskite solar cells progressing toward commercial use?"
            className="mt-2 bg-background text-base"
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              A report usually takes one to three minutes.
            </p>
            <Button type="submit" disabled={trimmed.length < 3 || start.isPending}>
              {start.isPending ? <Loader2 className="animate-spin" /> : null}
              Start research
            </Button>
          </div>
          {start.isError && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              The research could not be started. Try again.
            </p>
          )}
        </form>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-semibold">Research history</h2>
        <div className="mt-4">
          {history.isError ? (
            <p role="alert" className="text-destructive">
              Your history could not be loaded.{" "}
              <button type="button" className="underline" onClick={() => void history.refetch()}>
                Try again
              </button>
            </p>
          ) : !history.data ? (
            <p className="text-muted-foreground">Loading your reports…</p>
          ) : history.data.length === 0 ? (
            <p className="rounded-md border border-dashed border-input p-8 text-center text-muted-foreground">
              No reports yet. Your first one will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-md border border-border bg-card">
              {history.data.map((report) => (
                <li key={report.id}>
                  <Link
                    to="/reports/$reportId"
                    params={{ reportId: report.id }}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4 transition-colors hover:bg-accent/50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{report.topic}</span>
                      <span className="block text-sm text-muted-foreground">
                        {format(new Date(report.createdAt), "d MMM yyyy, HH:mm")} ·{" "}
                        {statusText(report)}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      {report.score !== null && (
                        <span className="font-display text-2xl font-semibold text-ember">
                          {report.score}
                          <span className="text-sm text-muted-foreground">/100</span>
                        </span>
                      )}
                      <ArrowRight className="size-4 text-muted-foreground" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
