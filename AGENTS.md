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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## App architecture
- Keep typed game rules and opponent models in browser-safe pure logic, separate from presentation, so behavior is independently testable.
- Hold the ephemeral local match in a root React provider shared by both content routes; the match itself is never persisted and needs no server or external model.
- Keep optional music/SFX/haptics in a separate provider that only observes match phase and history, so feedback can never change game logic; only these feedback preferences persist (localStorage), and media is bundled locally under `public/audio/` while effects are synthesized with Web Audio.
- Bundle all app images as real files under `public/images/` referenced by root-relative paths, never CDN pointer files, so the source export is portable outside Lovable.
- Render gestures from transparent hand-cutout image assets normalised to one orientation (forearm entering from the left) and mirror the opponent in CSS; use semantic CSS tokens for all other presentation, so gestures and palette stay coherent.
