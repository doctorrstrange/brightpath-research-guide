import { createFileRoute } from "@tanstack/react-router";

import { Logo } from "@/components/logo";
import { SignInButtons } from "@/integrations/auth/auth-controls";

export const Route = createFileRoute("/auth-error")({
  validateSearch: (search: Record<string, unknown>): { error?: string; error_description?: string } => {
    const error = search["error"];
    const description = search["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof description === "string" ? { error_description: description } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Sign-in didn't complete — ResearchMind" },
      { name: "description", content: "Sign-in to ResearchMind did not complete. Try again." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthErrorPage,
});

function AuthErrorPage() {
  const search = Route.useSearch();
  const denied = search.error === "access_denied";
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5">
      <div className="w-full max-w-md rounded-md border border-border bg-card p-8">
        <Logo />
        <h1 className="mt-8 font-display text-3xl font-semibold">Sign-in didn't complete</h1>
        <p className="mt-3 text-muted-foreground">
          {search.error_description ??
            (denied
              ? "This account isn't allowed to sign in."
              : "Something interrupted the sign-in. Nothing was changed.")}
        </p>
        <SignInButtons
          locale="en"
          callbackURL="/dashboard"
          errorCallbackURL="/auth-error"
          className="mt-6 flex flex-wrap items-center gap-2"
        />
      </div>
    </main>
  );
}
