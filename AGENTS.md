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

## Project rules

- The whole experience is one page (`src/routes/index.tsx`) driven by a step machine in `src/hooks/use-mission.ts`; add a step there rather than a new route. Why: the flow is linear and progress is kept in the browser between visits.
- The certificate, pass and experience card are drawn on a canvas in `src/lib/cards.ts` and the same image is shown and downloaded. Why: preview and file can never differ. Text positions there are measured on the artwork templates in `src/assets`; re-measure when artwork changes.
- The mission password lives in the `MISSION_PASSWORD` secret and is checked in a server function, which is also the only source of the poster URL. Why: neither should ship in browser code.
- Experiences are written only by the server (service role); the table has no browser access. Why: visitors have no accounts.
