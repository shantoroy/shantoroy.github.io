---
layout: "single"
title: "Vulnerability Digest \u2013 December 26, 2026"
excerpt: "The feed lists ten critical vulnerabilities across messaging, identity, API gateway, deployment, and enterprise management products. Several involve unauthenticated access or remote code execution, while others enable authentication bypass or command injection. No KEV additions or separate advisories are listed."
permalink: "/threat-intel-digest/2026-12-26/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-26/"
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

The feed lists ten critical vulnerabilities across messaging, identity, API gateway, deployment, and enterprise management products. Several involve unauthenticated access or remote code execution, while others enable authentication bypass or command injection. No KEV additions or separate advisories are listed.

### Defender priorities
- Identify affected products and prioritize remediation for critical CVEs.
- Restrict network access to exposed services, especially unauthenticated interfaces.
- Review authentication, federated identity, and deployment permissions for affected systems.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (15)

- **[CVE-2026-146900](/threat-intel/cve/CVE-2026-146900/)** — Solace PubSub+ · CVSS 9.9
  An integer overflow can cause a heap-based buffer overflow during HTTP/WebSocket message reassembly. A remote unauthenticated attacker can cause the broker to restart, with potentially other impact.
- **[CVE-2026-150062](/threat-intel/cve/CVE-2026-150062/)** — Haivision Streamhub · CVSS 9.8
  A hardcoded value allows attackers to forge a JWT and bypass authentication. This can provide administrative access to WebSocket resources, expose configuration data, and affect the system.
- **[CVE-2026-103052](/threat-intel/cve/CVE-2026-103052/)** — RSA Authentication Manager · CVSS 9.8
  An unauthenticated remote code execution chain affects the CT-KIP web service, which is designed to face untrusted networks without authentication. Successful exploitation could allow remote code execution on the system.
- **[CVE-2026-160191](/threat-intel/cve/CVE-2026-160191/)** — PruvaSoft Apinizer API GW · CVSS 9.8
  A hard-coded cryptographic key in Apinizer API GW allows authentication to be bypassed.
- **[CVE-2026-108172](/threat-intel/cve/CVE-2026-108172/)** — Docusnap · CVSS 9.6
  Docusnap Server used insecure JSON deserialization for discovery-client snapshots and derived client passwords using a static salt. An unauthenticated attacker with network access to the HTTPS API could send malicious snapshots to run arbitrary system commands.
- **[CVE-2026-159640](/threat-intel/cve/CVE-2026-159640/)** — dokploy · CVSS 9.4
  Dokploy's patch command generation does not sanitize patch file paths, allowing authenticated users with service create permission to inject shell commands or use path traversal during deployment. This can lead to command execution or modification of files outside the code directory.
- **[CVE-2026-160087](/threat-intel/cve/CVE-2026-160087/)** — goauthentik authentik · CVSS 9.4
  OAuth2 federated JWT handling matches users only by username, enabling an authentication bypass. If a federated OIDC source issues a JWT with a chosen username, an attacker can obtain tokens as that existing user and convert the account into a service account.
- **[CVE-2026-160090](/threat-intel/cve/CVE-2026-160090/)** — schorschii OCO-Server · CVSS 9.4
  Deployment-rule authorization checks group write permission but not per-computer deployment permission. An authenticated user with group write rights can create rules that install packages on unauthorized computers and run commands as root or SYSTEM on managed systems.
- **[CVE-2026-160190](/threat-intel/cve/CVE-2026-160190/)** — PruvaSoft Apinizer API GW · CVSS 9.4
  A critical function in Apinizer API GW is missing authentication, allowing authentication to be bypassed.
- **[CVE-2026-113346](/threat-intel/cve/CVE-2026-113346/)** — NEC Platforms, Ltd UC Suite Contact Center, UC Suite InControl · CVSS 9.3
  UNIVERGE SV9100 UC Suite V7.7.3 and earlier omit a critical authentication step, allowing unauthenticated third parties to access server information and execute arbitrary programs.
- **[CVE-2026-143802](/threat-intel/cve/CVE-2026-143802/)** — Vestel Smart Life API · CVSS 9.3
  The Vestel Smart Life API trusts a client-writable Cognito attribute to identify a customer's home. An authenticated attacker can use this to access and control another customer's home and devices.
- **[CVE-2026-159700](/threat-intel/cve/CVE-2026-159700/)** — tastyigniter core · CVSS 9.3
  TastyIgniter core 4.0.0 before 4.6.5 renders unescaped customer-provided values in admin tables, enabling stored cross-site scripting when administrators view affected tables. The flaw can be used to create super user accounts.
- **[CVE-2026-112890](/threat-intel/cve/CVE-2026-112890/)** — InfoScale License Management Service · CVSS 9.3
  InfoScale License Management Service 9 before version 9.2.0 allows OS command injection.
- **[CVE-2026-160086](/threat-intel/cve/CVE-2026-160086/)** — goauthentik authentik · CVSS 9.3
  The authentik proxy outpost's nginx forward-auth handler can skip session checks for crafted paths, allowing unauthenticated access to protected applications. This can expose those applications to anonymous reading and writing.
- **[CVE-2026-160093](/threat-intel/cve/CVE-2026-160093/)** — OpenSignLabs OpenSign · CVSS 9.3
  OpenSign lacks authorization checks for writing email login codes, allowing unauthenticated attackers to forge codes for any account. They can use a forged code to obtain the victim's session token.

## Security advisories (0)

None in this window.

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-26/) on the [Threat Intelligence Dashboard](/threat-intel/).*
