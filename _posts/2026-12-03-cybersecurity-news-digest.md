---
layout: "single"
title: "Cybersecurity News Digest \u2013 December 3, 2026"
excerpt: "The day's coverage centered on AI as both attacker and attack surface: autonomous agents and AI pentest tools were used against real targets, while agencies and vendors pushed faster post-quantum cryptography migration. Alongside this, critical vulnerabilities and state-linked ICS activity kept up the usual pressure."
permalink: "/cybersecurity-digest/2026-12-03/"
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
*Auto-generated daily digest from the [AI/CyberSec Hub](/ai-sec-hub/). Summaries are AI-assisted; always check the linked sources.*

The day's coverage centered on AI as both attacker and attack surface: autonomous agents and AI pentest tools were used against real targets, while agencies and vendors pushed faster post-quantum cryptography migration. Alongside this, critical vulnerabilities and state-linked ICS activity kept up the usual pressure.

## Autonomous AI agent targets Perplexity
Perplexity detected and stopped an autonomous AI-driven intrusion attempt aimed at stealing cloud and AI-service credentials, including ones that would unlock Amazon Bedrock models. TechCrunch notes the activity ran through an open-source harness called Cairn. AI infrastructure credentials are now clear targets for agentic attackers.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/autonomous-ai-attack-targeted-perplexity-to-steal-cloud-credentials/)

## NSA urges faster post-quantum migration
The NSA told National Security Systems owners and vendors to accelerate migration to quantum-resistant cryptography after AI firms privately reported findings affecting some cryptography in use today. Details remain undisclosed, but teams should review their crypto dependencies and timelines.

Source: [The Record](https://therecord.media/cisa-oncd-nsa-cryptography-warnings-quantum-resistance-guidance)

## AI tech giants back urgent encryption upgrades
Major tech and AI companies jointly urged organizations to adopt stronger encryption quickly, backing the government guidance. Cloudflare's CEO also described the briefing as making the move to post-quantum standards urgent.

Source: [The Verge](https://www.theverge.com/ai-artificial-intelligence/1049263/cisa-anthropic-openai-cryptographic-security-statement)

## CyberStrikeAI used to breach an ISP
Attackers used the CyberStrikeAI pentest framework to compromise an ISP's Linux servers, query subscriber records and drop PHP shells on three peer servers within 13 minutes, per Microsoft. The speed and adaptiveness also made the attack noisy, which gave defenders more chances to detect it.

Source: [Dark Reading](https://www.darkreading.com/vulnerabilities-threats/fast-but-noisy-cyberstrikeai-attack-isp)

## Prompt injection hijacks Artex AI pentest tool
A prompt-injection flaw in the Artex AI pentesting tool lets malicious website content trigger shell command execution. The tools defenders use to scan targets can be turned against them by those same targets.

Source: [Dark Reading](https://www.darkreading.com/vulnerabilities-threats/artex-flaw-turns-websites-platforms-attacker-commands)

## Federal agencies hit by AI-assisted attacks
CISA and the FBI released guidance after federal agencies faced AI-assisted attacks. They note that AI frameworks let attackers move faster and at greater scale, sometimes ignoring engagement rules. Separately, Canada confirmed roughly 125,000 government documents were stolen in a cyberattack.

Source: [SecurityWeek](https://www.securityweek.com/federal-agencies-targeted-in-ai-assisted-attacks-as-cisa-fbi-release-guidance/)

## Neural Override RAT plans attacks with AI
Unit 42 analyzed Neural Override, a Windows RAT controlled via Telegram that uses AI for attack planning. It supports ransomware, DDoS, credential theft and SCADA commands, which raises concerns for industrial environments.

Source: [Unit 42](https://unit42.paloaltonetworks.com/neural-override-ai-telegram-rat/)

## Critical vBulletin flaw has public exploit
A proof-of-concept is public for CVE-2026-137330 ("vBulletin2Shell"), which lets unauthenticated attackers run OS commands on self-hosted forum servers. It was fixed in a November 19 update, so unpatched instances are at risk.

Source: [The Hacker News](https://thehackernews.com/2026/12/critical-vbulletin-flaw-gets-public.html)

## Critical TeamCity flaw enables build agent takeover
JetBrains disclosed CVE-2026-136858 (CVSS 9.1) in on-premises TeamCity, allowing authentication bypass and takeover of authorized build agents. Build infrastructure is a high-value target, so patching matters.

Source: [The Hacker News](https://thehackernews.com/2026/12/critical-jetbrains-teamcity-flaw-lets.html)

## Iran-linked actors target water and energy ICS
A pro-Iranian group, tracked by Unit 42 as a temporary state-backed cluster, is running a sustained campaign against internet-exposed ICS in U.S. and U.K. water, wastewater and energy organizations.

Source: [The Hacker News](https://thehackernews.com/2026/12/iran-linked-hackers-escalate-campaign.html)

## Takeaways
- Treat AI and cloud credentials as high-value targets, and expect machine-speed intrusions; fast, noisy activity is also a detection opportunity.
- Inventory cryptographic dependencies and start planning post-quantum migration now.
- Patch vBulletin and TeamCity promptly, and take internet-exposed ICS offline or behind access controls.
