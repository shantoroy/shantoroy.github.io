# Daily Challenge

`/resources/challenge/` shows one multiple-choice question a day. `scripts/daily_challenge.py` runs as a step of the
AI & Cybersecurity Hub workflow, right after the hub data is refreshed, and does nothing once the day's question exists.

1. It takes up to 20 AI security and cybersecurity stories from the last two days, skipping stories already used.
2. One `gpt-6-luna` call picks a story and writes the question, options, notes and explanation.
3. The script checks the structure, rejects a correct option that is much longer than the others, and shuffles the options.
4. A second call answers the question without seeing the key. If it picks another option or finds the question unclear,
   the draft is dropped. There are two tries per run, and the next hub run tries again.

Cost is roughly 0.1 to 0.35 AI credits a day. Days start at midnight US Central standard time (06:00 UTC).
Questions are stored newest first in `assets/data/daily-challenge/challenges.json` (last 365 days). To remove a bad
question, delete its entry; if it is today's, the next hub run writes a replacement.

Visitors' answers and streak are kept only in their own browser (`localStorage`, key `challenge`).
