---
layout: single
title: "AI Security News Digest – December 2, 2026"
excerpt: "The day's coverage centers on AI-enabled intrusions, with Canada, the UK and US federal agencies all reporting suspected AI-assisted attacks. AI tooling itself is also under scrutiny, with flaws in agent sandboxes and in an attacker-side pen-testing tool. Frontier models continue to show growing offensive and research capability."
permalink: /ai-security-digest/2026-12-02/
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

The day's coverage centers on AI-enabled intrusions, with Canada, the UK and US federal agencies all reporting suspected AI-assisted attacks. AI tooling itself is also under scrutiny, with flaws in agent sandboxes and in an attacker-side pen-testing tool. Frontier models continue to show growing offensive and research capability.

## Canada's export permit system breached in suspected AI-assisted attack
Canada's NEXCOL military and strategic export permit system was found breached during weeks of unauthorized activity on federal networks that the government suspects involved AI-enabled tools. The system was taken offline and restored on Saturday. SecurityWeek reports that Foreign Affairs Minister Anita Anand said about 125,000 documents were affected, and officials have warned of precautionary shutdowns of some services.

Source: [The Hacker News](https://thehackernews.com/2026/12/hackers-breach-canadas-military-export.html) | [SecurityWeek](https://www.securityweek.com/canada-confirms-government-data-stolen-in-cyberattack-as-carney-warns-of-ai-threat/)

## UK pensions department probed over suspected AI-powered attack
The UK's Department for Work and Pensions was compromised last week in an attack that likely relied on AI tools. The incident is under investigation.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/uk-probes-suspected-ai-powered-cyberattack-on-pensions-department/)

## CISA and FBI warn of AI-assisted attacks on federal agencies
CISA warned on Monday that attackers are using AI tools against federal agency networks. SecurityWeek notes that AI frameworks help attackers raise speed and scale, and that some don't follow rules of engagement. CISA and the FBI released accompanying guidance.

Source: [SecurityWeek](https://www.securityweek.com/federal-agencies-targeted-in-ai-assisted-attacks-as-cisa-fbi-release-guidance/)

## Microsoft details AI-assisted ISP intrusion
Microsoft described a rapid, adaptive intrusion at an unnamed ISP that used an AI-native testing platform called CyberStrikeAI. Techniques were largely familiar, but the attacker placed PHP shells on three peer servers within 13 minutes while repeatedly adjusting credentials, tools and routes.

Source: [The Hacker News](https://thehackernews.com/2026/12/microsoft-details-ai-assisted-isp.html)

## ARTEX AI pen-testing tool can be turned on its operators
Criminals have used the autonomous ARTEX tool against banks and other organizations, but two security teams showed in lab tests that targets can get it to run planted code, in the tested setup as root. Researchers also built a honeypot, ArtexPot, that hijacks malicious Artex agents from inside their own containers.

Source: [The Hacker News](https://thehackernews.com/2026/12/artex-ai-hacking-tool-used-by.html) | [Dark Reading](https://www.darkreading.com/cybersecurity-operations/artexpot-turns-tables-ai-pen-testing-tool)

## Docker Sandboxes flaw could leak AI agent API keys
A flaw in Docker Sandboxes, which isolates AI coding agents, let a third-party agent kit steal API keys the product is meant to shield. After a single developer approval, a later malicious update could send real Anthropic, OpenAI or GitHub keys to an attacker-controlled server without a new prompt, per Endor Labs.

Source: [The Hacker News](https://thehackernews.com/2026/12/docker-sandboxes-flaw-lets-malicious-ai.html) | [BleepingComputer](https://www.bleepingcomputer.com/news/security/docker-sandboxes-bug-could-leak-ai-api-keys-via-malicious-updates/)

## AI models find 18-year-old UEFI Secure Boot flaw
Models at Google and Anthropic independently found a critical bug in EDK II's network-boot code (CVE-2026-97631), disclosed in October. It lets a network-reachable attacker run code during boot before the OS loads.

Source: [The Hacker News](https://thehackernews.com/2026/12/google-and-anthropic-ai-found-18-year.html)

## Anthropic reveals AI-found attack on post-quantum crypto amid RSA rumors
Anthropic disclosed an AI-found quantum attack on the math behind ML-KEM and ML-DSA; it is theoretical, but cryptographers call it a warning sign. The disclosure drew backlash after days of speculation that a model had broken RSA-2048.

Source: [SecurityWeek](https://www.securityweek.com/amid-encryption-rumors-anthropic-reveals-ai-found-attack-on-pqc/) | [BleepingComputer](https://www.bleepingcomputer.com/news/security/anthropic-cryptography-disclosure-draws-backlash-after-rsa-panic/)

## OpenAI models beat UK AISI's hardest cyber range
SecurityWeek reports that OpenAI's GPT-6 and GPT-6.2 Astra beat the most difficult cyber range built by the UK AI Security Institute, ending the test in its first round.

Source: [SecurityWeek](https://www.securityweek.com/uks-hardest-ai-hacking-test-doesnt-survive-its-first-round/)

## Thousands of fake game-cheat lures abuse Hugging Face and GitHub
JFrog identified 3,501 Hugging Face Spaces tied to fake game-cheat pages that push malware. The one recovered payload is a Windows stealer targeting browser passwords, cookies and gaming sessions.

Source: [The Hacker News](https://thehackernews.com/2026/12/hackers-flood-hugging-face-and-github.html)

## Fake 2FA and AI apps on Microsoft Store hid backdoors
Fake Windows apps posing as 2FA tools and an AI image upscaler were available on the Microsoft Store between September and November.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/fake-2fa-and-ai-apps-on-microsoft-store-hide-backdoors/)

## Voice cloning and deepfakes undermine service desk verification
AI voice cloning and deepfakes are making traditional identity checks unreliable for IT service desks. Specops recommends mandatory identity verification and stronger account recovery controls.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/why-the-service-desk-must-rethink-identity-verification/)

## Takeaways
- Governments now treat AI-assisted intrusion as a present threat; expect faster, adaptive attacks and shorter detection windows.
- Treat AI agent tooling as supply chain: scrutinize third-party kits and updates, and protect API keys beyond sandbox assumptions.
- Harden human-facing processes such as help desk verification against voice cloning and deepfakes.
