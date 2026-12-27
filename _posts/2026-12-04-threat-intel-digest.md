---
layout: "single"
title: "Vulnerability Digest \u2013 December 4, 2026"
excerpt: "A newly added known-exploited vulnerability affects Acronis Backup integrations with cPanel & WHM and Plesk. The critical CVEs span Synology, Azure Center for SAP Solutions, IBM Langflow OSS, and IBM AIX/VIOS, with reported risks including unauthorized file access, code or command execution, and denial of service."
permalink: "/threat-intel-digest/2026-12-04/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-04/"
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

A newly added known-exploited vulnerability affects Acronis Backup integrations with cPanel & WHM and Plesk. The critical CVEs span Synology, Azure Center for SAP Solutions, IBM Langflow OSS, and IBM AIX/VIOS, with reported risks including unauthorized file access, code or command execution, and denial of service. Other advisories cover SSRF, WebSocket origin validation, authentication bypasses, injection, resource exhaustion, and weaknesses in safety checks. The reported issues affect both remote unauthenticated and authenticated scenarios, depending on the vulnerability.

### Defender priorities
- Prioritize assessment and remediation of Acronis Backup integrations with cPanel & WHM and Plesk.
- Identify affected Synology, Azure, IBM Langflow, and AIX/VIOS deployments; prioritize the critical vulnerabilities.
- Review affected software and workflows for the advisory-listed SSRF, authentication, injection, and denial-of-service risks.

## CISA KEV additions (1)

- **[CVE-2026-87887](/threat-intel/cve/CVE-2026-87887/)** — Acronis Acronis Backup · CVSS 7.5
  Incorrect authorization in the Acronis Backup integrations for cPanel & WHM and Plesk can expose sensitive information. The vulnerability is reported as known exploited.

## New critical CVEs (15)

- **[CVE-2026-13136](/threat-intel/cve/CVE-2026-13136/)** — Synology Synology MailPlus Server · CVSS 10.0
  Incorrect authorization in the remote service of Synology MailPlus Server lets remote attackers read or write arbitrary files and cause denial of service in DSM. Because it needs no special privileges per the description, it is critical (CVSS 10.0).
- **[CVE-2026-133300](/threat-intel/cve/CVE-2026-133300/)** — Microsoft Azure Center for SAP Solutions · CVSS 10.0
  Incorrect authorization in Azure Center for SAP Solutions can allow an unauthorized network attacker to execute code.
- **[CVE-2026-115550](/threat-intel/cve/CVE-2026-115550/)** — IBM Langflow OSS · CVSS 9.9
  IBM Langflow OSS has a code injection flaw in which an in-process sandbox can be escaped by bypassing an AST filter. A remote authenticated attacker could use this to execute arbitrary code.
- **[CVE-2026-115555](/threat-intel/cve/CVE-2026-115555/)** — IBM Langflow OSS · CVSS 9.9
  IBM Langflow OSS improperly controls code generation when importing arbitrary Python modules, allowing a remote authenticated attacker to execute arbitrary code.
- **[CVE-2026-18919](/threat-intel/cve/CVE-2026-18919/)** — Synology Central Management System · CVSS 9.9
  SQL injection in the Central Management System package for Synology DSM allows authenticated remote users to read or write arbitrary files and cause denial of service.
- **[CVE-2026-19214](/threat-intel/cve/CVE-2026-19214/)** — Synology Central Management System · CVSS 9.9
  SQL injection in the Central Management System package for Synology DSM allows authenticated remote users to read or write arbitrary files and cause denial of service.
- **[CVE-2026-19215](/threat-intel/cve/CVE-2026-19215/)** — Synology Central Management System · CVSS 9.9
  SQL injection in the Central Management System package for Synology DSM allows authenticated remote users to read or write arbitrary files and cause denial of service.
- **[CVE-2026-19216](/threat-intel/cve/CVE-2026-19216/)** — Synology Central Management System · CVSS 9.9
  SQL injection in the Central Management System package for Synology DSM allows authenticated remote users to read or write arbitrary files and cause denial of service.
- **[CVE-2026-119106](/threat-intel/cve/CVE-2026-119106/)** — IBM AIX · CVSS 9.8
  A heap-based buffer overflow in IBM AIX and VIOS lets a remote attacker execute arbitrary code. It is rated critical (CVSS 9.8).
- **[CVE-2026-121835](/threat-intel/cve/CVE-2026-121835/)** — IBM AIX · CVSS 9.8
  IBM AIX and VIOS fail to properly neutralize special elements used in an operating system command, allowing a remote attacker to execute arbitrary commands.
- **[CVE-2026-125618](/threat-intel/cve/CVE-2026-125618/)** — IBM Aspera HTTP Gateway · CVSS 9.8
  Improper validation of user-supplied input in IBM Aspera HTTP Gateway lets an unauthenticated user run arbitrary commands with elevated privileges. It is rated critical (CVSS 9.8).
- **[CVE-2026-141455](/threat-intel/cve/CVE-2026-141455/)** — xylus WP Event Aggregator: Import Eventbrite events, Meetup events, social events and any iCal Events into Event Calendar · CVSS 9.8
  The WP Event Aggregator plugin insufficiently sanitizes the 'atts' parameter; sanitize_text_field() and esc_attr() do not strip the ']' character, allowing shortcode attribute breakout before do_shortcode() runs. This leads to remote code execution.
- **[CVE-2026-75119](https://nvd.nist.gov/vuln/detail/CVE-2026-75119)** — IBM iDb2 Mirror for i · CVSS 9.8
  IBM iDb2 Mirror for i 7.4, 7.5, and 7.6 could allow a remote attacker to execute arbitrary CL commands due to improper authorization using user-supplied input.
- **[CVE-2026-88253](/threat-intel/cve/CVE-2026-88253/)** — Unisoc (Shanghai) Technologies Co., Ltd. Android · CVSS 9.8
  A missing bounds check when processing a malformed JPEG image causes memory corruption. This can compromise device security and stability.
- **[CVE-2026-93646](/threat-intel/cve/CVE-2026-93646/)** — Zimbra Zimbra Collaboration Suite (ZCS) · CVSS 9.8
  In Zimbra Collaboration Suite's OnlyOffice integration, an editor-session JWT is accepted to authorize arbitrary DocBuilder scripts without verifying it grants DocBuilder access. Ordinary mailbox users, and unauthenticated attackers via a public Briefcase document, can obtain such a token. The provided description is truncated, so the full impact is not stated.

## Security advisories (12)

- [Eclipse Theia: SSRF and internal response disclosure via request-service RPC](https://github.com/advisories/GHSA-2m57-xxmh-v696) — GitHub (CVE-2026-10055)
- [Theia WebSocket Origin Validation Bypass Enables Terminal Command Execution](https://github.com/advisories/GHSA-78g8-vm3p-97c6) — GitHub (CVE-2026-10054)
- [Laravel: Denial of service via crafted JSON request body](https://github.com/advisories/GHSA-8h64-cpq2-9h2g) — GitHub (CVE-2026-142612)
- [Fickling MLAllowlist analysis can miss non-allowlisted imports](https://github.com/advisories/GHSA-cffv-grgg-g429) — GitHub (CVE-2026-14535)
- [Pion DTLS: Client authentication bypass when client and server connections share a session store](https://github.com/advisories/GHSA-cqhp-ggp7-58qj) — GitHub (CVE-2026-135390)
- [Pion DTLS: Client authentication bypass through premature DTLS 1.2 session caching](https://github.com/advisories/GHSA-hhpj-h56m-9f2p) — GitHub (CVE-2026-135389)
- [websocket-driver: Memory exhaustion triggered by small fragment frames holding long-lived references to TCP reads](https://github.com/advisories/GHSA-j7r2-xppq-m353) — GitHub (CVE-2026-140000)
- [Fickling safety checks can miss dangerous standard-library imports](https://github.com/advisories/GHSA-m6fh-58r7-x697) — GitHub (CVE-2026-14534)
- [CredSweeper GitHub Action argument injection allows arbitrary command execution via --log_config](https://github.com/advisories/GHSA-q5pw-pp6j-mvfc) — GitHub
- [TastyIgniter: Forged Webhook Payload Leads to Order Fraud Without Payment](https://github.com/advisories/GHSA-v7c9-gjc9-fv7g) — GitHub (CVE-2026-69180)
- [CISA Adds One Known Exploited Vulnerability to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/03/cisa-adds-one-known-exploited-vulnerability-catalog) — CISA (CVE-2026-87887)
- [cross-spawn: Argument injection on Windows via backslashes before a double quote](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) — GitHub (CVE-2026-137198)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-04/) on the [Threat Intelligence Dashboard](/threat-intel/).*
