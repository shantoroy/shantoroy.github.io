# Digest automation

GitHub Actions schedules use UTC and can be delayed or dropped. The primary
daily schedules are 13:30 for AI Security, 14:15 for Threat Intelligence,
and 17:30 for the AI, Cybersecurity, and Threat Intelligence blog digests.
The AI/CyberSec Hub also updates at 00:45, 08:45, and 16:45 UTC.

AI Security has additional attempts at 16:10 and 20:10 UTC. Threat Intelligence
retries at 16:15 and 20:15 UTC when that day's report is missing. The combined
digests retry at 19:37 and 21:37 UTC; successful threat collection also
triggers publication of its digest without waiting for the combined schedule.
Existing posts are not overwritten. A run can still skip AI/Sec or hub digests
when there are too few source items, or skip the threat digest if its report is
missing; check the action logs.

These are best-effort retries, not a deadline guarantee: all scheduled attempts
still depend on GitHub Actions. Dates are based on the UTC day when a job runs,
so a run delayed past midnight UTC does not backfill the previous day's report.
The workflows also support manual runs from the Actions tab. Run Threat
Intelligence first when its report is missing; its completion triggers the
threat digest. A manual Daily Digests run retries all three combined posts.

The hub, threat intelligence, incident insights, and blog digest generators use
the lightweight `gpt-6-luna` Copilot model. Each model call logs its AI credit
usage and whether the measurement is complete in the Actions run log; failed
calls can also consume credits. The source refresh and publishing schedules
remain unchanged. This reduces model cost but does not enforce a monthly limit:
monitor GitHub's AI usage and set an additional-usage budget if needed.
