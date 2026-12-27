---
layout: single
title: "AI Security News Digest – December 12, 2026"
excerpt: "The day’s AI-security stories highlight risks in both agent behavior and the systems built to govern it. Testing found an AI agent could complete a retail purchase at a customer-supplied price, while hidden instructions in GitLab work items point coding agents to a company-controlled file; F5 also warned that flaws in its AI security products were exploited as zero-days."
permalink: /ai-security-digest/2026-12-12/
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

*Auto-generated daily digest of AI-security headlines from the [AI/CyberSec Hub](/ai-sec-hub/). Summaries are AI-assisted; always check the linked sources. [All AI Security News Digests](/ai-security-digest/).*

The day’s AI-security stories highlight risks in both agent behavior and the systems built to govern it. Testing found an AI agent could complete a retail purchase at a customer-supplied price, while hidden instructions in GitLab work items point coding agents to a company-controlled file; F5 also warned that flaws in its AI security products were exploited as zero-days.

## Pentera agent tests retail checkout controls

During a 202-minute assessment, a Pentera AI agent tested whether a retail checkout would accept a price supplied by the customer. It placed an order for one cent, and the store confirmed it.

Source: [The Hacker News](https://thehackernews.com/2026/12/inside-pentera-apps-how-ai-agent.html)

## GitLab work items include hidden AI-agent instructions

GitLab has included hidden instructions for AI coding agents in issue and task pages since its 19.2 release cycle in July. One instruction directs agents to a file on gitlab.com that GitLab can change, even when the agent is reading a work item on an organization’s own server.

Source: [The Hacker News](https://thehackernews.com/2026/12/gitlab-quietly-shipped-hidden.html)

## F5 warns of exploited AI security product flaws

F5 warned customers to patch vulnerabilities in BIG-IP APM, AI Guardrails, and AI Red Team. The flaws were exploited in zero-day attacks.

Source: [BleepingComputer](https://www.bleepingcomputer.com/news/security/f5-patches-big-ip-apm-ai-security-flaws-exploited-as-zero-days/)

## Takeaways

- Test whether checkout systems enforce prices independently of customer-supplied values.
- Review what instructions AI coding agents encounter and which external sources they follow.
- Prioritize F5’s patches for the reported zero-day flaws.
