---
layout: "single"
title: "Vulnerability Digest \u2013 January 1, 2027"
excerpt: "Today\u2019s findings center on ten CVSS 10.0 command-injection vulnerabilities affecting ICP DAS U-7526M firmware, with remote root command execution described across multiple API functions."
permalink: "/threat-intel-digest/2027-01-01/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2027-01-01/"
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

Today’s findings center on ten CVSS 10.0 command-injection vulnerabilities affecting ICP DAS U-7526M firmware, with remote root command execution described across multiple API functions. A CVSS 9.3 authentication bypass in HaloPSA’s `/api/Tickets` endpoint has been added to CISA’s Known Exploited Vulnerabilities catalog; the described flaw exposes ticket-import functionality and may allow SQL operations as the database login. Additional advisories cover denial-of-service issues in `ws` and TLS identity verification in Puma’s control server.

### Defender priorities
- Identify U-7526M devices and update firmware to 16.0.3.0 or later.
- Restrict access to HaloPSA’s `/api/Tickets` endpoint and review its activity.
- Review and apply relevant `ws` and Puma security updates.

## CISA KEV additions (1)

- **[CVE-2026-160777](/threat-intel/cve/CVE-2026-160777/)** — Halo Service Solutions HaloPSA · CVSS 9.3
  An authentication bypass in HaloPSA's /api/Tickets endpoint exposes trusted ticket-import functionality to unauthenticated attackers, who can execute SQL operations as the database login. This may enable creation of an Administrator API application, administrator password resets, and ticket deletion.

## New critical CVEs (15)

- **[CVE-2026-128801](/threat-intel/cve/CVE-2026-128801/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The Tools API endpoint in U-7526M firmware before 16.0.3.0 is vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128802](/threat-intel/cve/CVE-2026-128802/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The Ping function API endpoint in U-7526M firmware before 16.0.3.0 is vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128803](/threat-intel/cve/CVE-2026-128803/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The SetHostname function API endpoint in U-7526M firmware before 16.0.3.0 is vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128804](/threat-intel/cve/CVE-2026-128804/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The SetTime function API endpoint in U-7526M firmware before 16.0.3.0 is vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128805](/threat-intel/cve/CVE-2026-128805/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The TestEmail function API endpoint in U-7526M firmware before 16.0.3.0 is vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128806](/threat-intel/cve/CVE-2026-128806/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The TestTelegram API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128807](/threat-intel/cve/CVE-2026-128807/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The SetAIEnable API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128808](/threat-intel/cve/CVE-2026-128808/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The VariableInformation API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128809](/threat-intel/cve/CVE-2026-128809/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The file operation API endpoints have an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128810](/threat-intel/cve/CVE-2026-128810/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The archive operation API endpoints in U-7526M firmware before 16.0.3.0 are vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128811](/threat-intel/cve/CVE-2026-128811/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The Curl API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128812](/threat-intel/cve/CVE-2026-128812/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The MqttConnectionTest API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128813](/threat-intel/cve/CVE-2026-128813/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The GenerateHttpsCertificate API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128814](/threat-intel/cve/CVE-2026-128814/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The ReadRuntimeData and WriteRuntimeData function API endpoints in U-7526M firmware before 16.0.3.0 are vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128815](/threat-intel/cve/CVE-2026-128815/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The TestLine API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.

## Security advisories (4)

- [ws: DoS via event loop blocking when parsing WebSocket frames](https://github.com/advisories/GHSA-25qv-j4h4-x525) — GitHub (CVE-2026-162251)
- [Puma: pumactl does not verify the TLS identity of SSL control servers](https://github.com/advisories/GHSA-86xc-wrr9-xmmq) — GitHub (CVE-2026-162796)
- [ws: DoS via unaborted decompression after payload limit exceeded](https://github.com/advisories/GHSA-8862-65x6-997w) — GitHub (CVE-2026-162250)
- [CISA Adds One Known Exploited Vulnerability to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/31/cisa-adds-one-known-exploited-vulnerability-catalog) — CISA (CVE-2026-160777)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2027-01-01/) on the [Threat Intelligence Dashboard](/threat-intel/).*
