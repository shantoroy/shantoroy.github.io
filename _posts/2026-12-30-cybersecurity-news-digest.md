---
layout: "single"
title: "Cybersecurity News Digest \u2013 December 30, 2026"
excerpt: "Today\u2019s most urgent themes are active exploitation of critical flaws and breaches affecting cloud services and software supply chains. AI-related stories also raise concerns about securing development environments, protecting users\u2019 device data, and managing risks from autonomous agents."
permalink: "/cybersecurity-digest/2026-12-30/"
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

Today’s most urgent themes are active exploitation of critical flaws and breaches affecting cloud services and software supply chains. AI-related stories also raise concerns about securing development environments, protecting users’ device data, and managing risks from autonomous agents.

## Attackers Exploit Critical ByteDance UI-TARS Flaw

Attackers are exploiting an unpatched, maximum-severity authentication flaw in ByteDance’s UI-TARS AI agent. The flaw could allow unauthenticated command execution, putting affected deployments at urgent risk.

Source: [The Hacker News](https://thehackernews.com/2026/12/hackers-exploit-cvss-100-bytedance-ui.html)

## CISA Flags Actively Exploited Vulnerabilities

CISA added flaws affecting Movable Type, SonicWall SMA 1000, and Rocket Terminal Emulator to its Known Exploited Vulnerabilities catalog. The agency also confirmed active attacks exploiting a patched SonicWall authentication bypass, underscoring the need to prioritize remediation.

Source: [The Hacker News](https://thehackernews.com/2026/12/cisa-warns-of-active-exploitation-of.html)

## Red Hat Takes Ansible Galaxy Offline After Breach

Red Hat took Ansible Galaxy offline while investigating a breach involving a zero-day that could execute code during collection imports. The incident also exposed tokens and administrator credentials in public logs, highlighting risks to automation supply chains.

Source: [SecurityWeek](https://www.securityweek.com/red-hat-investigating-ansible-galaxy-hack/)

## Citrix Customers Urged to Rotate Credentials After Cloud Breach

An attacker reportedly exploited a known Apache Axis flaw in Citrix Endpoint Management’s cloud service to steal customer data and access materials. Citrix urged customers to rotate API keys and access tokens.

Source: [SecurityWeek](https://www.securityweek.com/citrix-cloud-service-hacked-via-known-apache-vulnerability/)

## Google Reports Theft of Gemini Model Code

A threat actor reportedly accessed a Google cloud testing environment using an employee credential flaw and stole code from two Gemini models. The incident highlights the need to protect infrastructure used to develop and test AI systems.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/google-confirms-hackers-stole-gemini-ai-model-code-in-breach/)

## HaloPSA Zero-Day Targeted After Disclosure

Halo2Shell was exploited one day after disclosure, and attackers are targeting self-hosted HaloPSA deployments. Halo patched hosted instances, so operators should verify patch status for their environments.

Source: [SecurityWeek](https://www.securityweek.com/halopsa-zero-day-halo2shell-exploited-one-day-after-disclosure/)

## PaperCut Patches Exploited Zero-Days

PaperCut released fixes for seven flaws after attackers chained as many as four to achieve remote code execution. Administrators should treat the exploited vulnerabilities as a priority.

Source: [SecurityWeek](https://www.securityweek.com/papercut-rolls-out-patches-for-exploited-zero-days/)

## QEMU Flaw May Enable Virtual-Machine Escape

A high-severity QEMU flaw may allow virtual-machine administrators to execute code on the host. Hosting provider netcup says customers must power-cycle virtual servers to apply the fix; a reboot alone is not enough.

Source: [The Hacker News](https://thehackernews.com/2026/12/qemu-vm-escape-flaw-forces-vps-power.html)

## Phoenix Contact Takes IT Systems Offline After Cyberattack

Phoenix Contact took IT systems offline following data theft that may precede ransomware. The incident underscores the disruption and extortion risks facing industrial technology providers.

Source: [SecurityWeek](https://www.securityweek.com/industrial-automation-giant-phoenix-contact-hit-by-cyberattack/)

## Anthropic Removes Hidden Claude Device-Collection Module

Anthropic removed a Claude Desktop module that collected some device information without users’ knowledge and plans to remove similar mobile code. The disclosure raises privacy and transparency concerns around app data collection.

Source: [The Hacker News](https://thehackernews.com/2026/12/anthropic-removes-hidden-claude-desktop.html)

## Takeaways

- Prioritize remediation for actively exploited flaws, including those in SonicWall, UI-TARS, HaloPSA, and PaperCut.
- Review exposure of credentials, tokens, and automation systems after the Ansible Galaxy and Citrix incidents.
- Reassess protections around AI development infrastructure and the data collected by AI applications.
