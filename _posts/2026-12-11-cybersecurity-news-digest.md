---
layout: "single"
title: "Cybersecurity News Digest \u2013 December 11, 2026"
excerpt: "Today’s headlines are dominated by actively exploited vulnerabilities in widely deployed infrastructure, from firewalls and email gateways to IIS and Linux systems. Other notable risks include flaws in a heavily used Python library and AI-linked attacks disrupting state unemployment services."
permalink: "/cybersecurity-digest/2026-12-11/"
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

Today’s headlines are dominated by actively exploited vulnerabilities in widely deployed infrastructure, from firewalls and email gateways to IIS and Linux systems. Other notable risks include flaws in a heavily used Python library and AI-linked attacks disrupting state unemployment services.

## Fortinet Flaw Allows Unauthenticated Code Execution

A critical authentication-bypass vulnerability in FortiManager and FortiAnalyzer is being exploited in the wild. The flaw could allow unauthenticated code execution, according to the report.

Source: [The Hacker News](https://thehackernews.com/2026/12/critical-fortinet-flaw-allowing.html)

## NemesIIS Vulnerability Under Widespread Exploitation

The critical NemesIIS flaw, CVE-2026-142748, is an unauthenticated remote-code-execution vulnerability affecting Microsoft IIS and ASP.NET. Reports describe widespread exploitation after disclosure, with more than 2,200 hosts impacted.

Source: [The Hacker News](https://thehackernews.com/2026/12/critical-aspnet-nemesiis-flaw-under.html)

## F5 Reports Exploitation of BIG-IP Vulnerabilities

F5 says two flaws affecting BIG-IP APM and AI security products are being exploited. One is a critical BIG-IP remote-code-execution vulnerability; the reported issues could also enable server-side request forgery.

Source: [The Hacker News](https://thehackernews.com/2026/12/f5-warns-of-two-actively-exploited.html)

## Cisco Secure Email Gateway Flaw Exploited

Cisco has released updates for an actively exploited code-injection flaw in the anti-spam engine of Secure Email Gateway. The vulnerability affects AsyncOS Software and could grant root access.

Source: [The Hacker News](https://thehackernews.com/2026/12/hackers-exploit-cisco-secure-email.html)

## Exploited PAN-OS SAML Vulnerability

Palo Alto Networks disclosed active exploitation of a PAN-OS flaw involving improper signature validation in SAML authentication. The issue could disrupt firewalls.

Source: [The Hacker News](https://thehackernews.com/2026/12/palo-alto-networks-warns-of-exploited.html)

## Linux Kernel Flaw Added to CISA KEV

A Linux kernel race condition targeted in LLM-assisted attacks has been added to CISA’s Known Exploited Vulnerabilities catalog. It could enable arbitrary code execution with root privileges.

Source: [SecurityWeek](https://www.securityweek.com/linux-kernel-flaw-targeted-in-llm-assisted-attacks-added-to-cisa-kev/)

## Linux TCP/IP Bugs Could Grant Local Root

Two vulnerabilities in the Linux kernel’s TCP/IP code could let a low-privilege local user gain root on an unpatched system. The reported exploits do not require a user namespace, and fixes are available.

Source: [The Hacker News](https://thehackernews.com/2026/12/two-new-linux-tcpip-bugs-give-low.html)

## Apache HTTP/2 Flaw Could Lead to Remote Code Execution

A critical Apache HTTP Server HTTP/2 vulnerability can corrupt memory and crash a child process, potentially leading to remote code execution. The reported exposure is limited to servers with HTTP/2 enabled that perform reverse DNS lookups of client addresses.

Source: [The Hacker News](https://thehackernews.com/2026/12/apache-patches-critical-http2-flaw-that.html)

## Unpatched Flaws in Widely Used Python Library

The orjson Python library, reported to receive 238 million monthly downloads, has unpatched flaws that may allow code execution or parsed-data alteration. The risk applies when applications handle attacker-influenced input.

Source: [The Hacker News](https://thehackernews.com/2026/12/python-library-with-238-million-monthly.html)

## AI-Linked Attacks Disrupt State Unemployment Systems

An AP source reported that AI-linked attacks affected unemployment systems in at least 17 states and took seven portals offline. The incidents highlight the potential impact of attacks on public services.

Source: [SecurityWeek](https://www.securityweek.com/ai-attacks-hit-at-least-17-states-unemployment-systems-and-7-take-portals-offline-ap-source-says/)

## Takeaways

- Prioritize checking exposure and applying fixes for actively exploited internet-facing products, especially IIS, network appliances, and gateways.
- Review Linux kernel and application-library patch status; local privilege escalation and unsafe input handling can widen an initial foothold.
- Include service availability and incident response for public-facing services in resilience planning.
