# Changelog

- 2026-12-17 — Star total now comes from a database function `star_total()` (one number instead of every row), with the paged read kept as a fallback; added `supabase/migrations/20261217_star_total.sql`. Failed saves and failed total reloads now show a persistent Thai alert, +/- and redeem buttons are locked while a save is in flight, and the total is re-read from the database after each successful save.
- 2026-12-17 — Fixed the star total freezing after a refresh once `star_logs` passed 1000 rows: Supabase returns at most 1000 rows per request, so the total and the calendar now page through every row.
- 2026-07-25 — Fixed the home-page star total so +/- and direct edits update immediately without a stale focus refresh overwriting the latest value.
- 2026-07-23 — Removed mute controls and persisted mute state so app sounds now always play; documented the standard update, validation, commit, and auto-deploy workflow.
