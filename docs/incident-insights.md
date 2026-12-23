# Incident Insights

The [dashboard](/incident-insights/) shows breaches, ransomware attacks and outages reported in the news, one entry per incident, grouped by the kind of organization hit. Vendor status pages are not used. An outage appears only if a news site covered it.

**Data.** `assets/data/incident-insights/news.json` holds one record per incident: organization, country (ISO code of where the organization or the affected part is based, `null` if international or unclear), sector, type, people affected, days of disruption, reported cost, ransom demand, attacker, third party, summary and source articles. `null` means not reported. `people_note` is set when the count is alleged or is not people (accounts, payment cards); those are left out of the people totals. `seen` lists article URLs already analyzed. Amounts are in US dollars as stated in the article, with the original currency in `loss_note`.

**Map.** `world.json` holds country outlines keyed by ISO code, converted from Natural Earth 1:110m (public domain, via world-atlas 2.0.2) to an Equal Earth projection. Places too small for that scale are drawn as dots or listed under the map.

**Sources.** 26 news feeds. The first six (The Hacker News, BleepingComputer, Dark Reading, SecurityWeek, Krebs on Security, The Record) are shared with the AI/CyberSec Hub. `REGIONAL` in the script adds the rest, including German, French, Japanese, Chinese, Portuguese and Spanish ones; to add a feed, add a line there with its region. If its language is new, add keywords to `INCIDENT_WORDS` too. The regional feeds were added on 2026-12-23 (`WIDER_SINCE`), so counts rise from then partly because of wider coverage, and the Overview says so. Coverage starts on 2026-11-18, is selective, and still leans toward the US, Europe and large organizations. The first 106 incidents were compiled in one pass on 2026-12-21 from articles already collected by this site.

**Daily update.** The workflow runs `python scripts/incident_insights.py` with the `COPILOT_PAT` secret. New articles that pass a keyword screen are read (or the feed snippet, if the site refuses), and the model extracts the fields in batches of eight. Each article is analyzed once. Follow-up articles about the same organization within 45 days are merged into the existing incident, so two separate incidents at one organization in that window need splitting by hand. Incidents that became public more than 60 days before the article (settlements, year-end reviews) are left out. At most 48 articles are read per run, newest first; the rest wait. An article the AI gets wrong is skipped and retried on the next run. If every article fails, or every source does, the run stops without changing the data.

**Briefings.** The same run makes one AI call for the two boxes at the top of the Overview, covering the last 7 and 30 days up to the run date (`briefs` in `news.json`). The AI receives only calculated statistics (`stats` in the script) without organization names, and a bullet containing a number that is not in them is dropped. Comparisons with the previous period are left out while that period predates `WIDER_SINCE`. Page filters do not affect them. If the call fails, the previous text stays, with its dates.

**Overview.** Charts are drawn in the browser from `news.json`. Periods end on the date of the last update. The comparison with the previous period appears only when collection had started by then. One date filter, starting at the last 7 days, applies to every tab except the weekly summaries.

**Weekly post.** On Mondays the same workflow publishes a post for incidents first reported in the preceding Monday–Sunday UTC week. Later runs that week retry a missing post.

Details are AI-extracted and not independently verified.
