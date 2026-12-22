<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture

- **Stack.** TanStack Start + Lovable Cloud replace the concept document's MERN stack (Express, MongoDB, JWT, LangChain); that stack cannot run here. Sign-in is Lovable Auth.
- **Research pipeline is staged and browser-driven.** Each stage (search, read, write, review) is its own server function that advances `research_reports.status`; the report page calls the next one. Why: one long request would outlast the server's request limit and hide progress.
- **Stage logic lives in `src/lib/research.server.ts`**, pure helpers and shared types in `src/lib/research.ts`, provider calls for search and page reading in `src/lib/search.server.ts`. Why: swapping the search provider touches one file.
- **Extracted page text is temporary.** `source_notes` is cleared when a report completes. Why: the concept forbids keeping scraped content.
