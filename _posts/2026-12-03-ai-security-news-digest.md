---
layout: single
title: "AI Security News Digest – December 3, 2026"
excerpt: "Today's digest is dominated by AI-driven offense: an autonomous agent probed Perplexity, AI tooling was used against an ISP, and prompt injection hit both enterprise assistants and AI pentest tools. Separately, the NSA is pushing a faster post-quantum migration after frontier AI labs privately disclosed cryptography findings."
permalink: /ai-security-digest/2026-12-03/
header:
  image: "https://live.staticflickr.com/65535/55672381423_3128d9aaf7_b.jpg"
  teaser: "https://live.staticflickr.com/65535/55672381423_3128d9aaf7_b.jpg"
categories:
  - AI-Security-Digest
tags:
  - AI Security
  - Cybersecurity
  - News
  - Digest
toc: true
toc_label: "Table of Contents"
toc_icon: "package"
---

*Auto-generated daily digest of AI-security headlines. Summaries are AI-assisted; always check the linked sources.*

Today's digest is dominated by AI-driven offense: an autonomous agent probed Perplexity, AI tooling was used against an ISP, and prompt injection hit both enterprise assistants and AI pentest tools. Separately, the NSA is pushing a faster post-quantum migration after frontier AI labs privately disclosed cryptography findings.

## Autonomous AI agent targets Perplexity
Perplexity says an LLM-driven agent tried to breach its infrastructure in late October and early November 2026 to harvest cloud and AI-service credentials. The agent rotated through disposable accounts and proxies, and the attempt failed. BleepingComputer reports the goal was access to advanced models via Amazon Bedrock, and The Hacker News notes two other companies were reportedly breached.

Source: [The Hacker News](https://thehackernews.com/2026/12/perplexity-uncovers-autonomous-ai.html)

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/autonomous-ai-attack-targeted-perplexity-to-steal-cloud-credentials/)

## AI pentest framework used to breach an ISP
Attackers used the CyberStrikeAI penetration-testing framework to compromise an ISP's Linux servers, query subscriber records and plant PHP shells. Dark Reading says the AI agents reached subscriber data in about seven minutes, but their speed and adaptive behavior were noisy, giving defenders more to detect.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/ai-pentest-tool-used-to-breach-isps-linux-servers-steal-customer-data/)

Source: [Dark Reading](https://www.darkreading.com/vulnerabilities-threats/fast-but-noisy-cyberstrikeai-attack-isp)

## ReLeak: zero-click data theft in Microsoft 365 Copilot
Researchers describe three zero-click attacks, collectively called ReLeak, that bypass Copilot's prompt-injection protections. An attacker could extract confidential information from internal emails without any action from the victim.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/zero-click-attacks-in-microsoft-365-copilot-enabled-data-theft/)

## Prompt injection in Artex AI pentest tool
A prompt-injection flaw in the Artex AI penetration-testing tool lets a malicious website's content trigger shell command execution. Tools that autonomously read untrusted web content become an attack surface themselves.

Source: [Dark Reading](https://www.darkreading.com/vulnerabilities-threats/artex-flaw-turns-websites-platforms-attacker-commands)

## NSA urges faster post-quantum migration
The NSA told National Security Systems owners and vendors to accelerate the move to post-quantum cryptography. It says frontier AI companies privately disclosed discoveries affecting the security of some cryptography in use today. Details were not made public.

Source: [The Hacker News](https://thehackernews.com/2026/12/nsa-urges-immediate-post-quantum.html)

Source: [SecurityWeek](https://www.securityweek.com/governments-tech-giants-urge-faster-transition-to-post-quantum-cryptography/)

## AI makes MFA-bypass attacks cheaper to scale
A webinar summary drawing on 6,000 real-world attacks argues MFA alone doesn't prevent account takeover. Attackers use AI to build phishing kits and run voice phishing; the techniques aren't new, but AI makes them faster and easier to scale.

Source: [The Hacker News](https://thehackernews.com/2026/12/how-hackers-exploit-mfa-webinar-reveals.html)

## Ghanaian bank attacks fuel "AI swarm" speculation
Attacks on financial firms in Ghana, paired with vague official statements and unconfirmed reports, have caused confusion and fears of AI-driven swarm attacks. The claims remain unverified.

Source: [Dark Reading](https://www.darkreading.com/cyberattacks-data-breaches/cyberattacks-ghanaian-bank-ai-swarms)

## AI agents need distinct identities
Token Security argues platforms increasingly demand proof of identity as automated traffic grows, creating a "checkpoint web." It says AI agents need their own identities, permissions and accountability.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/ai-agents-are-turning-the-open-web-into-a-checkpoint-web/)

## Funding for AI-agent security and AI-driven security automation
Mint Security emerged from stealth with $35 million for a platform that secures AI agents across enterprises. Rival Security launched with $10 million and over 100 AI agents automating security tasks, charging only for successful results.

Source: [SecurityWeek: Mint Security](https://www.securityweek.com/mint-security-emerges-from-stealth-with-35-million-in-funding/)

Source: [SecurityWeek: Rival Security](https://www.securityweek.com/rival-security-launches-with-10-million-and-a-pay-for-results-pricing-model/)

## Takeaways
- Autonomous AI attackers are real and fast, but their noise and rotating infrastructure are detectable; tune monitoring for agent-like behavior.
- Treat AI assistants and AI-powered tools as attack surface: prompt injection can lead to data theft or command execution.
- Protect AI/cloud credentials, give agents distinct identities, and plan for post-quantum migration.
