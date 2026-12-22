import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Logo } from "@/components/logo";
import { SignInButtons } from "@/integrations/auth/auth-controls";
import { lovable } from "@/integrations/lovable-client";
import { STAGES, STAGE_LABELS } from "@/lib/research";

const DESCRIPTION =
  "Enter a topic. ResearchMind searches the web, reads the sources, writes a structured report and scores it for quality.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ResearchMind — AI research assistant" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "ResearchMind — AI research assistant" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const AGENT_COPY: Record<(typeof STAGES)[number], string> = {
  searching: "Finds recent, relevant pages on the live web for your topic.",
  reading: "Opens each page and pulls out the content that matters.",
  writing: "Turns the gathered material into a structured, cited report.",
  reviewing: "Reads the report critically, scores it and suggests improvements.",
};

function StartControls() {
  const { data: session } = lovable.auth.useSession();
  if (session) {
    return (
      <Link
        to="/dashboard"
        className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Open your research desk <ArrowRight className="size-4" />
      </Link>
    );
  }
  return <SignInButtons locale="en" callbackURL="/dashboard" errorCallbackURL="/auth-error" />;
}

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-10 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:pt-20">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-ember">
              AI research assistant
            </p>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              From a topic to a reviewed report, without the tab pile.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Type what you need to understand. Four specialised agents search the web, read the
              sources, write a structured report and grade their own work.
            </p>
            <div className="mt-8">
              <StartControls />
            </div>
          </div>

          <ol className="rounded-md border border-border bg-card">
            {STAGES.map((stage, i) => (
              <li
                key={stage}
                className="flex gap-5 border-b border-border p-6 last:border-b-0"
              >
                <span className="font-display text-3xl font-medium text-ember">0{i + 1}</span>
                <div>
                  <h2 className="font-display text-xl font-semibold">{STAGE_LABELS[stage].name}</h2>
                  <p className="mt-1 text-muted-foreground">{AGENT_COPY[stage]}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-y border-border bg-card/60">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-3">
            <div>
              <h2 className="font-display text-2xl font-semibold">Live sources, not memory</h2>
              <p className="mt-3 text-muted-foreground">
                Every report starts from pages found on the web today, and cites them so you can
                check each claim.
              </p>
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold">Watch each stage work</h2>
              <p className="mt-3 text-muted-foreground">
                See the search, reading, writing and review happen step by step instead of waiting
                on a blank screen.
              </p>
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold">A score you can question</h2>
              <p className="mt-3 text-muted-foreground">
                The Critic rates each report out of 100 and lists what is strong, weak and worth
                improving. Your history keeps every report.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <p className="max-w-3xl font-display text-3xl leading-snug">
            Built for students, research scholars, faculty, technical writers and anyone whose work
            begins with “let me read up on that”.
          </p>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-5 py-6 text-sm text-muted-foreground">
          ResearchMind · Reports are AI-written from web sources. Check citations before relying on
          them.
        </div>
      </footer>
    </div>
  );
}
