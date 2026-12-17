# Changelog

- 2026-12-17 — Fixed the star total freezing after a refresh once `star_logs` passed 1000 rows: Supabase returns at most 1000 rows per request, so the total and the calendar now page through every row.
- 2026-07-25 — Fixed the home-page star total so +/- and direct edits update immediately without a stale focus refresh overwriting the latest value.
- 2026-07-23 — Removed mute controls and persisted mute state so app sounds now always play; documented the standard update, validation, commit, and auto-deploy workflow.
