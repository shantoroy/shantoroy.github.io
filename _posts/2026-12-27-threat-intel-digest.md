---
layout: "single"
title: "Vulnerability Digest \u2013 December 27, 2026"
excerpt: "The report contains ten critical CVEs and no KEV additions or advisories; none of the listed CVEs is marked KEV. Several issues enable authentication bypass or unauthenticated access, including flaws in RSA Authentication Manager, Haivision Streamhub, Apinizer API GW, authentik, and OCO-Server."
permalink: "/threat-intel-digest/2026-12-27/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-27/"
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

The report contains ten critical CVEs and no KEV additions or advisories; none of the listed CVEs is marked KEV. Several issues enable authentication bypass or unauthenticated access, including flaws in RSA Authentication Manager, Haivision Streamhub, Apinizer API GW, authentik, and OCO-Server. Other reported risks include remote code execution, command injection, SQL injection, and a heap-based buffer overflow that can restart Solace PubSub+.

### Defender priorities
- Inventory affected products and prioritize investigation and remediation of deployed instances.
- Review exposure and access controls for affected authentication, API gateway, and application services.
- Check authentik federation and proxy settings, and OCO-Server deployment-rule permissions.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (15)

- **[CVE-2026-146900](/threat-intel/cve/CVE-2026-146900/)** — Solace PubSub+ · CVSS 9.9
  An integer overflow can cause a heap-based buffer overflow during HTTP/WebSocket message reassembly. A remote unauthenticated attacker can cause the broker to restart, with potentially other impact.
- **[CVE-2026-103052](/threat-intel/cve/CVE-2026-103052/)** — RSA Authentication Manager · CVSS 9.8
  An unauthenticated remote code execution chain affects the CT-KIP web service, which is designed to face untrusted networks without authentication. Successful exploitation could allow remote code execution on the system.
- **[CVE-2026-150062](/threat-intel/cve/CVE-2026-150062/)** — Haivision Streamhub · CVSS 9.8
  A hardcoded value allows attackers to forge a JWT and bypass authentication. This can provide administrative access to WebSocket resources, expose configuration data, and affect the system.
- **[CVE-2026-160191](/threat-intel/cve/CVE-2026-160191/)** — PruvaSoft Apinizer API GW · CVSS 9.8
  A hard-coded cryptographic key in Apinizer API GW allows authentication to be bypassed.
- **[CVE-2026-160087](/threat-intel/cve/CVE-2026-160087/)** — goauthentik authentik · CVSS 9.4
  OAuth2 federated JWT handling matches users only by username, enabling an authentication bypass. If a federated OIDC source issues a JWT with a chosen username, an attacker can obtain tokens as that existing user and convert the account into a service account.
- **[CVE-2026-160090](/threat-intel/cve/CVE-2026-160090/)** — schorschii OCO-Server · CVSS 9.4
  Deployment-rule authorization checks group write permission but not per-computer deployment permission. An authenticated user with group write rights can create rules that install packages on unauthorized computers and run commands as root or SYSTEM on managed systems.
- **[CVE-2026-160190](/threat-intel/cve/CVE-2026-160190/)** — PruvaSoft Apinizer API GW · CVSS 9.4
  A critical function in Apinizer API GW is missing authentication, allowing authentication to be bypassed.
- **[CVE-2026-112890](/threat-intel/cve/CVE-2026-112890/)** — InfoScale License Management Service · CVSS 9.3
  InfoScale License Management Service 9 before version 9.2.0 allows OS command injection.
- **[CVE-2026-156692](/threat-intel/cve/CVE-2026-156692/)** — stackideas.com EasyDiscuss extension for Joomla · CVSS 9.3
  EasyDiscuss inserts excluded comment IDs into a database query without sanitizing them. Unauthenticated users can execute arbitrary SQL statements.
- **[CVE-2026-160086](/threat-intel/cve/CVE-2026-160086/)** — goauthentik authentik · CVSS 9.3
  The authentik proxy outpost's nginx forward-auth handler can skip session checks for crafted paths, allowing unauthenticated access to protected applications. This can expose those applications to anonymous reading and writing.
- **[CVE-2026-160093](/threat-intel/cve/CVE-2026-160093/)** — OpenSignLabs OpenSign · CVSS 9.3
  OpenSign lacks authorization checks for writing email login codes, allowing unauthenticated attackers to forge codes for any account. They can use a forged code to obtain the victim's session token.
- **[CVE-2026-160131](/threat-intel/cve/CVE-2026-160131/)** — smenikdov @smenikdov/libreoffice-convert · CVSS 9.3
  The conversion function passes insufficiently validated arguments to a shell command, allowing attackers who can influence the output directory or format to execute commands as the Node.js process.
- **[CVE-2026-160205](/threat-intel/cve/CVE-2026-160205/)** — studio-dots-ai dots.ocr · CVSS 9.3
  The dots.ocr Gradio demo executes attacker-controlled Python from its advanced script panel, and the exposed demo is reachable without authentication. Attackers can escape the restricted built-ins and execute code as the demo user.
- **[CVE-2026-160222](/threat-intel/cve/CVE-2026-160222/)** — daq-tools kotori · CVSS 9.3
  Kotori evaluates attacker-controlled query values in get_timedelta() when they are not dates. Unauthenticated attackers can use the HTTP export endpoint or PNG plot theme parameter to run Python code as the Kotori service user.
- **[CVE-2026-160227](/threat-intel/cve/CVE-2026-160227/)** — PGYER codefever · CVSS 9.3
  CodeFever does not sufficiently restrict password-reset attempts, allowing unauthenticated attackers who know an account email to brute-force weak TOTP reset codes. Successful guessing can reset the password and take over the account.

## Security advisories (0)

None in this window.

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-27/) on the [Threat Intelligence Dashboard](/threat-intel/).*
