# Incident Insights

The [dashboard](/incident-insights/) shows breaches, ransomware attacks and outages reported in the news, one entry per incident, grouped by the kind of organization hit. Vendor status pages are not used. An outage appears only if a news site covered it.

**Data.** `assets/data/incident-insights/news.json` holds one record per incident: organization, country (ISO code of where the organization or the affected part is based, `null` if international or unclear), sector, type, people affected, days of disruption, reported cost, ransom demand, attacker, third party, summary and source articles. `null` means not reported. `people_note` is set when the count is alleged or is not people (accounts, payment cards); those are left out of the people totals. `seen` lists article URLs already analyzed. Amounts are in US dollars as stated in the article, with the original currency in `loss_note`.

**Map.** `world.json` holds country outlines keyed by ISO code, converted from Natural Earth 1:110m (public domain, via world-atlas 2.0.2) to an Equal Earth projection. Places too small for that scale are drawn as dots or listed under the map.

**Sources.** The Hacker News, BleepingComputer, Dark Reading, SecurityWeek, Krebs on Security and The Record. Coverage starts on 2026-11-18, is selective, and leans toward the US, Europe and large organizations. The first 106 incidents were compiled in one pass on 2026-12-21 from articles already collected by this site.

**Daily update.** The workflow runs `python scripts/incident_insights.py` with the `COPILOT_PAT` secret. New articles that pass a keyword screen are read (or the feed snippet, if the site refuses), and the model extracts the fields in batches of eight. Each article is analyzed once. Follow-up articles about the same organization within 45 days are merged into the existing incident, so two separate incidents at one organization in that window need splitting by hand. A failed AI batch, or failure of every source, stops the run without changing the data. The next run retries.

**Weekly post.** On Mondays the same workflow publishes a post for incidents first reported in the preceding Monday–Sunday UTC week. Later runs that week retry a missing post.

Details are AI-extracted and not independently verified.
