import { Check, Loader2, X } from "lucide-react";

import { STAGES, STAGE_LABELS, type ReportStatus, type Stage } from "@/lib/research";
import { cn } from "@/lib/utils";

type StepState = "done" | "active" | "failed" | "pending";

function stepState(stage: Stage, status: ReportStatus, failedAt: Stage | null): StepState {
  const index = STAGES.indexOf(stage);
  if (status === "completed") return "done";
  const current = status === "failed" ? failedAt : status;
  const currentIndex = current ? STAGES.indexOf(current) : -1;
  if (index < currentIndex) return "done";
  if (index > currentIndex) return "pending";
  return status === "failed" ? "failed" : "active";
}

export function StageTracker({
  status,
  failedAt,
}: {
  status: ReportStatus;
  failedAt: Stage | null;
}) {
  return (
    <ol className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-4">
      {STAGES.map((stage, i) => {
        const state = stepState(stage, status, failedAt);
        const label = STAGE_LABELS[stage];
        return (
          <li
            key={stage}
            data-state={state}
            aria-current={state === "active" ? "step" : undefined}
            className={cn("flex items-start gap-3 bg-card p-4", state === "pending" && "opacity-55")}
          >
            <span
              className={cn(
                "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                state === "done" && "border-success bg-success text-primary-foreground",
                state === "active" && "border-ember text-ember",
                state === "failed" && "border-destructive bg-destructive text-destructive-foreground",
                state === "pending" && "border-input text-muted-foreground",
              )}
            >
              {state === "done" && <Check className="size-4" />}
              {state === "active" && <Loader2 className="size-4 animate-spin" />}
              {state === "failed" && <X className="size-4" />}
              {state === "pending" && i + 1}
            </span>
            <span className="min-w-0">
              <span className="block font-medium">{label.name}</span>
              <span className="block text-sm text-muted-foreground">
                {state === "done" && label.done}
                {state === "active" && `${label.doing}…`}
                {state === "failed" && "Stopped here"}
                {state === "pending" && "Waiting"}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
