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

## Project rules
- Order prices are recomputed server-side from `src/lib/catalog.ts` (`priceCart`); never trust client prices.
- Orders are written/read via server functions in `src/lib/orders.functions.ts` using the service-role client keyed on the Lovable Auth session user id (simpler than token plumbing; RLS still restricts direct reads).
- Telegram notifications call api.telegram.org server-side with the user's own `TELEGRAM_BOT_TOKEN` secret (not a connector).
- Single-route app shell (`EsPrintApp`) with in-memory tab/screen state for a native-app feel.
- Tiered catalog definitions live in `service-catalog.ts`; cart edits and server checkout both use `priceCart` so quantity discounts and optional booklet design stay consistent.
- Self-selected customer/brand roles only unlock own services; admin roles come from a one-time database invitation, and privileged server functions verify roles through the authenticated Cloud client.
- Brand uploads use a private image bucket with owner-folder write policies and signed read URLs; catalog management and onboarding are focused screen modules within the single-route shell.
- Music release metadata lives in a shared catalog and the Music screen uses native audio controls; only one track plays at a time to prevent overlapping playback.
- The Humo welcome overlay starts only once the signed-in account roles are ready, blocks navigation during its short sequence, and respects reduced-motion preferences.
- Admin-managed catalog items live in `admin_products` (tiers jsonb, cart id `p:<uuid>`); checkout re-reads active rows server-side and prices them via `catalogOption` + `priceCart`, so admin prices are never trusted from the client.
- Admin catalog items belong to a named section per category (`admin_products.section`) with their own add button, and keep an `image_paths` gallery (first path mirrored to `image_path`).
