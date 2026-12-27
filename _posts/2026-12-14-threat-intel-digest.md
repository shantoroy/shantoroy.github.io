---
layout: "single"
title: "Vulnerability Digest \u2013 December 14, 2026"
excerpt: "Today’s critical vulnerabilities affect NASA Core Flight System and SBN-Client, BlackVue, D-Link, FusionPBX, Question2Answer, and YurunHttp. Several describe remotely reachable flaws, including command execution and buffer overflows; others risk account takeover or interception of HTTPS traffic. No KEV additions or advisories are reported."
permalink: "/threat-intel-digest/2026-12-14/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-14/"
header:
  image: "https://live.staticflickr.com/65535/55672381423_3128d9aaf7_b.jpg"
  teaser: "https://live.staticflickr.com/65535/55672381423_3128d9aaf7_b.jpg"
categories:
  - "Threat-Intel-Digest"
tags:
  - "Threat Intelligence"
  - "CVE"
  - "CISA KEV"
  - "Digest"
toc: true
toc_label: "Table of Contents"
toc_icon: "package"
---
*Auto-generated from CISA KEV, NVD and public advisories; summaries are AI-assisted.*

Today’s critical vulnerabilities affect NASA Core Flight System and SBN-Client, BlackVue, D-Link, FusionPBX, Question2Answer, and YurunHttp. Several describe remotely reachable flaws, including command execution and buffer overflows; others risk account takeover or interception of HTTPS traffic. No KEV additions or advisories are reported.

### Defender priorities
- Check for affected products and prioritize remediation of the listed critical vulnerabilities.
- Restrict network access to affected services, particularly those vulnerable to remote command execution.
- Ensure YurunHttp verifies TLS certificates, including for HTTP/2 requests.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (8)

- **[CVE-2026-150454](/threat-intel/cve/CVE-2026-150454/)** — NASA Core Flight System · CVSS 9.3
  The Core Flight System ground-command processing function has an improper input-validation flaw that can be triggered remotely. The description reports that the exploit has been publicly disclosed.
- **[CVE-2026-150458](/threat-intel/cve/CVE-2026-150458/)** — BlackVue K970X Plus · CVSS 9.3
  BlackVue K970X Plus has a remotely reachable stack-based buffer overflow in its GPS CGI function. The exploit has been publicly released.
- **[CVE-2026-151073](/threat-intel/cve/CVE-2026-151073/)** — D-Link DIR-820LW · CVSS 9.3
  The D-Link DIR-820LW does not safely handle the api_page parameter in its mydlink dispatcher, allowing unauthenticated attackers to execute operating-system commands as root.
- **[CVE-2026-151154](/threat-intel/cve/CVE-2026-151154/)** — fusionpbx · CVSS 9.3
  FusionPBX fails to safely escape caller ID data in an inbound fax hangup hook, allowing unauthenticated callers to execute operating-system commands. Commands run with the privileges of the FreeSWITCH service account.
- **[CVE-2026-151155](/threat-intel/cve/CVE-2026-151155/)** — NASA SBN-Client · CVSS 9.2
  NASA SBN-Client does not check the MsgSz header field before using it in stack buffers, allowing an attacker who can control or inject into the SBN connection to cause a buffer overflow. This can crash the client or execute code.
- **[CVE-2026-151064](/threat-intel/cve/CVE-2026-151064/)** — q2a question2answer · CVSS 9.1
  Question2Answer does not properly protect password recovery codes, allowing an attacker with a forwarded or intercepted unsubscribe link to take over the associated account.
- **[CVE-2026-151181](/threat-intel/cve/CVE-2026-151181/)** — Yurunsoft YurunHttp · CVSS 9.1
  YurunHttp disables TLS certificate verification by default, allowing a man-in-the-middle attacker to intercept and modify HTTPS traffic, including credentials and API responses.
- **[CVE-2026-151184](/threat-intel/cve/CVE-2026-151184/)** — Yurunsoft YurunHttp · CVSS 9.1
  YurunHttp's Swoole handler skips TLS certificate verification for HTTP/2 requests even when verification is enabled. A network-positioned attacker can intercept and modify HTTP/2 traffic.

## Security advisories (0)

None in this window.

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-14/) on the [Threat Intelligence Dashboard](/threat-intel/).*
