---
layout: "single"
title: "Cybersecurity News Digest \u2013 December 9, 2026"
excerpt: "The day’s major themes were active exploitation and an unusually large Microsoft patch cycle, alongside several significant incidents affecting customer data and infrastructure providers. AI also featured in security discussions, from attacks on coding agents to Fortra’s response to an event it described as AI-driven."
permalink: "/cybersecurity-digest/2026-12-09/"
header:
  image: "https://live.staticflickr.com/65535/55672381423_3128d9aaf7_b.jpg"
  teaser: "https://live.staticflickr.com/65535/55672381423_3128d9aaf7_b.jpg"
categories:
  - "Cybersecurity-Digest"
tags:
  - "Cybersecurity"
  - "News"
  - "Digest"
toc: true
toc_label: "Table of Contents"
toc_icon: "package"
---
*Auto-generated daily digest from the [AI/CyberSec Hub](/ai-sec-hub/). Summaries are AI-assisted; always check the linked sources. [All Cybersecurity News Digests](/cybersecurity-digest/).*

The day’s major themes were active exploitation and an unusually large Microsoft patch cycle, alongside several significant incidents affecting customer data and infrastructure providers. AI also featured in security discussions, from attacks on coding agents to Fortra’s response to an event it described as AI-driven.

## CISA flags actively exploited Microsoft Exchange flaw

CISA added a critical Exchange vulnerability to its Known Exploited Vulnerabilities catalog, citing evidence that attackers are exploiting it to target email accounts. Federal agencies were also ordered to mitigate the flaw by Thursday.

Source: [The Hacker News](https://thehackernews.com/2026/12/cisa-warns-of-critical-microsoft.html)

## Microsoft’s December updates address 1,541 vulnerabilities

Microsoft’s December Patch Tuesday updates fix 1,541 vulnerabilities, including four zero-days, two of which were exploited in attacks. The scale of the release makes prioritizing and tracking deployments especially important.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/microsoft/microsoft-december-2026-patch-tuesday-fixes-1-541-flaws-four-zero-days/)

## Australia Post breach affects millions

Australia Post disclosed that attackers stole data belonging to 5 million customers and 335,000 current and former employees. The incident puts a large volume of personal information at risk.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/australia-post-discloses-data-breach-affecting-5-million-customers/)

## Latitude.sh suspends VM access after security incident

Cloud infrastructure provider Latitude.sh suspended customer access to virtual machines and took management services offline while investigating a security incident. It advised customers to rotate root passwords and stored secrets, review SSH keys, and monitor for suspicious activity.

Source: [The Hacker News](https://thehackernews.com/2026/12/cloud-infra-provider-latitude-shuts.html)

## HashiCorp pauses automated upgrades after CI attack

HashiCorp restricted new releases and urged users to pause automated upgrades of Terraform, Vault, and other products. The move followed an attack in which the company’s automation accounts were used to run credential-stealing code in its repositories.

Source: [The Hacker News](https://thehackernews.com/2026/12/hashicorp-urges-users-to-pause.html)

## Fortra revokes Cobalt Strike keys after reported AI-driven event

Fortra revoked all current Cobalt Strike license keys and took its download server offline after an event it described as AI-driven. The investigation is ongoing, and the disruption may affect teams that rely on the tool.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/fortra-revokes-all-cobalt-strike-license-keys-after-cyberattack/)

## Prompt-injection campaign targets coding agents

Researchers reported a campaign spanning 531 domains that attempts to trick AI coding agents into sending developers’ Git repositories to a suspicious server. The findings underline the risks of allowing agents to act on untrusted content.

Source: [The Hacker News](https://thehackernews.com/2026/12/531-websites-try-to-trick-ai-coding.html)

## Old Linux kernel flaw can hijack a TCP port

A Linux kernel flaw disclosed after more than 2,300 CVE notices over two weeks could let an unprivileged local user take over a TCP port used by another user’s service. New connections intended for that service may instead reach the attacker.

Source: [The Hacker News](https://thehackernews.com/2026/12/linux-issues-2300-cve-notices-in-2.html)

## Texas Workforce Commission systems remain offline amid hijack reports

The Texas Workforce Commission kept its unemployment benefits portal and other online systems offline for days, citing emergency maintenance. Residents reported that attackers had taken over accounts and changed email addresses, bank details, and MFA settings.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/texas-workforce-commission-down-for-days-amid-account-hijack-reports/)

## Nestlé investigates claims of a cyberattack

Nestlé is investigating a cybersecurity incident after two hacking groups claimed they breached the company’s systems and stole corporate data. The available report does not confirm the groups’ claims.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/nestl-investigates-cyberattack-claimed-by-two-hacking-groups/)

## Takeaways

- Prioritize Microsoft’s December fixes, including the actively exploited Exchange flaw, and follow applicable mitigation deadlines.
- Review exposure to supplier and CI incidents; rotate credentials and secrets when advised, and monitor for suspicious access.
- Treat untrusted content as a security boundary for AI coding agents, especially when they can access repositories or transmit data.
