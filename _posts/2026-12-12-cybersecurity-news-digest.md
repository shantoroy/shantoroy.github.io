---
layout: "single"
title: "Cybersecurity News Digest \u2013 December 12, 2026"
excerpt: "Today’s stories are dominated by actively exploited vulnerabilities in enterprise infrastructure and developer-facing software, alongside fresh reports of customer and personal-data exposure. Several incidents also highlight risks from trusted suppliers, browser extensions, and AI-agent instructions."
permalink: "/cybersecurity-digest/2026-12-12/"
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

Today’s stories are dominated by actively exploited vulnerabilities in enterprise infrastructure and developer-facing software, alongside fresh reports of customer and personal-data exposure. Several incidents also highlight risks from trusted suppliers, browser extensions, and AI-agent instructions.

## Fortinet flaw exploited in the wild

A critical authentication-bypass flaw affecting FortiManager and FortiAnalyzer is under active exploitation. The reported vulnerability carries a CVSS score of 9.6.  
Source: [The Hacker News](https://thehackernews.com/2026/12/critical-fortinet-flaw-allowing.html)

## F5 zero-days under attack

F5 says attackers have exploited zero-day flaws in BIG-IP APM, AI Guardrails, and AI Red Team. Affected customers should prioritize applying the available patches.  
Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/f5-patches-big-ip-apm-ai-security-flaws-exploited-as-zero-days/)

## Microsoft issues emergency IIS patch

Microsoft released an out-of-band update for CVE-2026-105519, an IIS remote code execution flaw exploited in the wild. The vulnerability stems from improper path-equivalence resolution.  
Source: [The Hacker News](https://thehackernews.com/2026/12/microsoft-releases-emergency-patch-for.html)

## Vite flaw used to deploy Havoc

Attackers are exploiting a critical Vite vulnerability to deliver a Rust-based shellcode loader designed to deploy the Havoc command-and-control framework. The reported flaw, CVE-2026-140097, has a CVSS score of 9.1.  
Source: [The Hacker News](https://thehackernews.com/2026/12/hackers-exploit-critical-vite-flaw-to.html)

## IIS2Bleed probing and NemesIIS attacks

Threat actors have begun probing Microsoft’s IIS2Bleed vulnerability, while NemesIIS attacks have hit more than 3,200 servers. The reports cover multiple recently disclosed IIS and ASP.NET flaws, including vulnerabilities described as actively exploited.  
Source: [The Hacker News](https://thehackernews.com/2026/12/hackers-begin-probing-microsoft.html)

## GitHub reports enterprise customer data exposure

GitHub says the May supply-chain attack exposed information supplied by some enterprise customers. The theft involved about 4,300 internal repositories, roughly 500 more than initially reported.  
Source: [The Hacker News](https://thehackernews.com/2026/12/github-confirms-enterprise-customer.html)

## SharePoint zero-day exploited before patching

A suspected China-nexus espionage cluster exploited a SharePoint Server flaw as a zero-day two months before Microsoft patched it, according to Google Threat Intelligence Group and Mandiant. The reports also describe a NetScaler bootkit designed to resist firmware updates.  
Source: [The Hacker News](https://thehackernews.com/2026/12/sharepoint-0-day-exploited-2-months-pre.html)

## Critical orjson flaws remain unpatched

Researchers found severe vulnerabilities in orjson, a Python library used to process JSON, and no patched release is reported. The flaws could put systems that parse untrusted JSON at risk, including through code execution.  
Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/unpatched-critical-orjson-python-library-flaws-allow-code-execution/)

## Malicious Chrome extension reroutes bank transfers

A malicious Chrome extension called WalletLink can take over online banking sessions and alter payment recipients on victims’ Windows computers. The fraud-prevention company Cleafy reported the activity.  
Source: [The Hacker News](https://thehackernews.com/2026/12/hackers-use-malicious-chrome-extension.html)

## Takeaways

- Prioritize patches for actively exploited flaws in Fortinet, F5, IIS, and Vite deployments.
- Review exposure to unpatched libraries and browser-based payment threats, especially where untrusted input or financial workflows are involved.
- Assess potential impact from third-party and supply-chain incidents, including the GitHub and Ryanair disclosures.
