import { AccountControls } from "@/integrations/auth/auth-controls";

import { Logo } from "./logo";

export function AppHeader() {
  return (
    <header className="border-b border-border bg-card/60">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Logo to="/dashboard" />
        <AccountControls locale="en" className="flex flex-wrap items-center gap-2" />
      </div>
    </header>
  );
}
