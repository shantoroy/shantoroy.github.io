---
layout: "single"
title: "Cybersecurity News Digest \u2013 December 1, 2026"
excerpt: "This digest covers AI as both attacker tool and attack surface, with several breaches tied to AI-assisted intrusions and a wave of attacks on developer tooling. Critical flaws in widely deployed infrastructure software are also being exploited or need urgent patching."
permalink: "/cybersecurity-digest/2026-12-01/"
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

This digest covers AI as both attacker tool and attack surface, with several breaches tied to AI-assisted intrusions and a wave of attacks on developer tooling. Critical flaws in widely deployed infrastructure software are also being exploited or need urgent patching.

## College Board Breach Tied to AI-Assisted Attack
The College Board, which runs the SAT and AP exams, disclosed an intrusion that reached account-creation and financial-aid systems and triggered some password resets. Exposed data includes names and emails of students and professionals, and the attacker apparently used advanced AI tooling.

Source: [SecurityWeek](https://www.securityweek.com/sat-administrator-college-board-breached-in-ai-assisted-attack/)

## Canada's Military Export Permit System Breached
Canada's online system for military and strategic export permits was found compromised after weeks of unauthorized activity on federal networks. The government suspects AI-enabled tools were involved, and Global Affairs Canada took the system offline.

Source: [The Hacker News](https://thehackernews.com/2026/12/hackers-breach-canadas-military-export.html)

## 'React2Keys' Campaign Harvests Credentials via React2Shell
An attacker automated exploitation of the critical React2Shell flaw in Next.js. The campaign stole tens of thousands of cloud, AI, and CI/CD credentials from more than 400 organizations. Patching and credential rotation are urgent.

Source: [Dark Reading](https://www.darkreading.com/application-security/react2keys-campaign-credentials-react2shell)

## TrojanPony Poisons AI Coding Tool Extensions
The TrojanPony campaign poisons coding-agent skills and plug-ins, spreading malware across more than 400 repositories. MopsStealer infections also continue, making AI developer tooling a live supply chain risk.

Source: [Dark Reading](https://www.darkreading.com/application-security/trojanpony-ai-coding-tools-malware-400-repos)

## easyDNS Breach Exposes AWS Keys
Attackers breached easyDNS's AWS account and took customer personal data, stored AWS keys, and easyMail password hashes. Misuse of keys has been reported, so affected customers should rotate credentials immediately.

Source: [The Hacker News](https://thehackernews.com/2026/11/easydns-breach-exposes-customer-aws.html)

## Critical WP Rocket Flaw Under Active Exploitation
Attackers are exploiting CVE-2026-125812 (CVSS 9.8), an unauthenticated remote code execution bug in the WP Rocket WordPress plugin. All versions before 3.24.2, released November 19, 2026, are affected.

Source: [The Hacker News](https://thehackernews.com/2026/12/hackers-target-critical-wp-rocket-flaw.html)

## Critical RabbitMQ OAuth2 Flaw Allows Credential-Free Admin Access
With OAuth2 login in use, anyone who can reach the management port can forge privileged tokens without credentials. Administrators should upgrade to fixed releases 4.4.1 or 4.3.8.

Source: [The Hacker News](https://thehackernews.com/2026/11/critical-rabbitmq-oauth2-flaw-could.html)

## Critical Erlang/OTP TLS Flaw
CVE-2026-124286 (CVSS 9.1) in Erlang/OTP's TLS client lets attackers impersonate HTTPS/TLS servers and intercept encrypted traffic. Teams running Erlang/OTP should assess exposure and patch.

Source: [The Hacker News](https://thehackernews.com/2026/11/critical-erlangotp-tls-flaw-could-let.html)

## Weight2Shell Shows AI Models Can Hide Hardware-Triggered Backdoors
CertiK's research shows that identical models with identical weights can behave differently on different machines. This undermines the assumption that matching weights mean matching behavior, so model deployments need new verification approaches.

Source: [The Hacker News](https://thehackernews.com/2026/11/new-weight2shell-attack-hides-ai.html)

## Claude Finds Theoretical Quantum Attack on ML-KEM and ML-DSA Math
Anthropic says its unreleased Claude models found a quantum algorithm that could theoretically speed attacks on the math behind ML-KEM and ML-DSA as keys grow. It is far from practical, but post-quantum planners should keep watching it.

Source: [The Hacker News](https://thehackernews.com/2026/12/anthropics-ai-discovers-new-attack-on.html)

## Takeaways
- Treat AI developer tooling (agent skills, plug-ins, models) as supply chain, and verify it accordingly.
- Patch the critical flaws in Erlang/OTP, RabbitMQ, and WP Rocket, and rotate credentials after the React2Shell and easyDNS incidents.
- Expect AI-accelerated intrusions against organizations holding sensitive data, and keep incident response ready.
