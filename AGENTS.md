<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project workflow

For every code change, feature, or bug fix:

1. Update `README.md` so it accurately describes the current app features, setup steps, and required environment variables.
2. Append a dated summary to `CHANGELOG.md`. Never remove or rewrite older entries.
3. Run `npx tsc --noEmit`, `npm run lint`, and `npm run build`, and resolve all failures before committing.
4. Commit with a message that summarizes the change, then immediately push the commit to `origin main`. Vercel deploys automatically from `main`; do not trigger a manual deployment.
