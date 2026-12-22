import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { ReportMarkdown } from "@/components/report-markdown";
import { StageTracker } from "@/components/stage-tracker";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable-client";
import { ownedRuns } from "@/lib/active-runs";
import {
  deleteReport,
  getReport,
  retryReport,
  runCritic,
  runRead,
  runSearch,
  runWrite,
} from "@/lib/research.functions";
import { isStage, resumeStage, type Critic, type ReportDetail } from "@/lib/research";

// A stage another tab may still be running is left alone for this long.
const STALE_MS = 150_000;

export const Route = createFileRoute("/_authenticated/reports/$reportId")({
  head: () => ({
    meta: [
      { title: "Research report — ResearchMind" },
      { name: "description", content: "A research report with its sources and quality review." },
      { property: "og:title", content: "Research report — ResearchMind" },
      { property: "og:description", content: "A research report with its sources and quality review." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReportPage,
});

function ReportPage() {
  const { reportId } = Route.useParams();
  const { data: session } = lovable.auth.useSession();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const queryKey = ["report", reportId];

  const fetchReport = useServerFn(getReport);
  const search = useServerFn(runSearch);
  const read = useServerFn(runRead);
  const write = useServerFn(runWrite);
  const review = useServerFn(runCritic);
  const retry = useServerFn(retryReport);
  const remove = useServerFn(deleteReport);

  const started = useRef<string | null>(null);
  const [runFailed, setRunFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const query = useQuery({
    queryKey,
    queryFn: () => fetchReport({ data: { id: reportId } }),
    enabled: !!session,
    refetchInterval: (q) => {
      const current = q.state.data;
      return current && isStage(current.status) && !ownedRuns.has(current.id) ? 4000 : false;
    },
  });
  const report = query.data;

  // Drives the pipeline: each stage is one request, started when the report reaches it.
  useEffect(() => {
    if (!report || !isStage(report.status)) return;
    const key = `${report.id}:${report.status}:${attempt}`;
    if (started.current === key) return;
    const stale = Date.now() - new Date(report.updatedAt).getTime() > STALE_MS;
    if (!ownedRuns.has(report.id) && !stale) return;
    ownedRuns.add(report.id);
    started.current = key;
    setRunFailed(false);
    const run = { searching: search, reading: read, writing: write, reviewing: review }[
      report.status
    ];
    run({ data: { id: report.id } })
      .then((next) => {
        queryClient.setQueryData(queryKey, next);
        if (next && !isStage(next.status)) {
          void queryClient.invalidateQueries({ queryKey: ["reports"] });
        }
      })
      .catch(() => setRunFailed(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report, attempt]);

  const retryMutation = useMutation({
    mutationFn: () => retry({ data: { id: reportId } }),
    onSuccess: (next) => {
      ownedRuns.add(reportId);
      queryClient.setQueryData(queryKey, next);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => remove({ data: { id: reportId } }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["reports"] });
      queryClient.removeQueries({ queryKey });
      void navigate({ to: "/dashboard" });
    },
  });

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Research desk
      </Link>

      {query.isError ? (
        <p role="alert" className="mt-8 text-destructive">
          This report could not be loaded.{" "}
          <button type="button" className="underline" onClick={() => void query.refetch()}>
            Try again
          </button>
        </p>
      ) : report === undefined ? (
        <p className="mt-8 text-muted-foreground">Loading the report…</p>
      ) : report === null ? (
        <div className="mt-8">
          <h1 className="font-display text-3xl font-semibold">Report not found</h1>
          <p className="mt-2 text-muted-foreground">
            It may have been deleted, or it belongs to another account.
          </p>
        </div>
      ) : (
        <ReportView
          report={report}
          runFailed={runFailed}
          retrying={retryMutation.isPending}
          onRetryRun={() => setAttempt((n) => n + 1)}
          onRetryFailed={() => retryMutation.mutate()}
          deleting={deleteMutation.isPending}
          deleteFailed={deleteMutation.isError}
          onDelete={() => deleteMutation.mutate()}
        />
      )}
    </main>
  );
}

function ReportView(props: {
  report: ReportDetail;
  runFailed: boolean;
  retrying: boolean;
  onRetryRun: () => void;
  onRetryFailed: () => void;
  deleting: boolean;
  deleteFailed: boolean;
  onDelete: () => void;
}) {
  const { report } = props;
  const failedAt =
    report.status === "failed"
      ? resumeStage({
          sourceCount: report.sources.length,
          hasNotes: report.hasNotes,
          hasReport: !!report.reportMd,
        })
      : null;

  return (
    <>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">
            {format(new Date(report.createdAt), "d MMM yyyy, HH:mm")}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {report.topic}
          </h1>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" disabled={props.deleting}>
              <Trash2 /> Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this report?</AlertDialogTitle>
              <AlertDialogDescription>
                The report, its sources and its review are removed from your history for good.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep it</AlertDialogCancel>
              <AlertDialogAction onClick={props.onDelete}>Delete report</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      {props.deleteFailed && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          The report could not be deleted. Try again.
        </p>
      )}

      <section className="mt-8" aria-label="Research progress">
        <StageTracker status={report.status} failedAt={failedAt} />
        {report.status === "failed" && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-4"
          >
            <p>{report.error ?? "This step didn't finish."}</p>
            <Button onClick={props.onRetryFailed} disabled={props.retrying}>
              Try again
            </Button>
          </div>
        )}
        {props.runFailed && report.status !== "failed" && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-4"
          >
            <p>The connection dropped while this step was running.</p>
            <Button onClick={props.onRetryRun}>Continue</Button>
          </div>
        )}
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <article className="min-w-0">
          {report.reportMd ? (
            <ReportMarkdown markdown={report.reportMd} />
          ) : (
            <p className="rounded-md border border-dashed border-input p-8 text-center text-muted-foreground">
              {report.status === "failed"
                ? "No report was written."
                : "The report will appear here once the Writer finishes."}
            </p>
          )}
        </article>

        <aside className="space-y-8">
          {report.critic && <CriticCard critic={report.critic} />}
          {report.sources.length > 0 && (
            <section>
              <h2 className="font-display text-xl font-semibold">Sources</h2>
              <ol className="mt-3 space-y-3 text-sm">
                {report.sources.map((source, i) => (
                  <li key={source.url} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
                    <span className="text-muted-foreground">[{i + 1}]</span>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="break-words underline decoration-input underline-offset-2 hover:decoration-ember"
                    >
                      {source.title}
                    </a>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}

function CriticCard({ critic }: { critic: Critic }) {
  const groups = [
    { title: "Strengths", items: critic.strengths },
    { title: "Weaknesses", items: critic.weaknesses },
    { title: "Suggestions", items: critic.suggestions },
  ];
  return (
    <section className="rounded-md border border-border bg-card p-5">
      <h2 className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
        Critic's review
      </h2>
      <p className="mt-2 font-display text-6xl font-semibold text-ember" data-testid="critic-score">
        {critic.score}
        <span className="text-xl text-muted-foreground">/100</span>
      </p>
      <p className="mt-2">{critic.verdict}</p>
      {groups.map(
        (group) =>
          group.items.length > 0 && (
            <div key={group.title} className="mt-5">
              <h3 className="font-medium">{group.title}</h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ),
      )}
    </section>
  );
}
