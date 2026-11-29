# Incident Insights

The [dashboard](/incident-insights/) collects matching reports from six existing security news feeds and the GitHub, OpenAI and Cloudflare public status APIs. Collection starts on the first successful run; it does not backfill older years. News uses publication dates and vendor status uses report creation dates, as provided by the sources. Coverage is selective, some sources only expose recent items, and multiple reports can describe the same incident.

The daily GitHub Actions workflow runs `python scripts/incident_insights.py` with the existing `COPILOT_PAT` secret. Source failures are shown on the dashboard; a failed AI batch or failure of every source stops the run without replacing the dataset. Previously collected reports are retained. The model classifies reports, summarizes only the supplied source snippets, and estimates significance on a 1–10 scale using reported impact and scale. Details and scores are not independently verified. Unknown information must remain unknown.

On Mondays the same workflow publishes a blog post for the preceding Monday–Sunday UTC week if reports are available. Subsequent runs that week retry a missing post. The post links to the original sources and uses the saved AI-assisted incident summaries. The data and posts are committed by the workflow. Use workflow dispatch to retry a failed run.
