---
layout: "single"
title: "Vulnerability Digest \u2013 December 19, 2026"
excerpt: "Today’s vulnerabilities are concentrated in Mitel MiCollab and MiVoice, with listed exploited issues spanning unauthenticated command execution, authenticated flaws, and local privilege escalation; Acronis Backup for cPanel & WHM also has two local privilege-escalation flaws."
permalink: "/threat-intel-digest/2026-12-19/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-19/"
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

Today’s vulnerabilities are concentrated in Mitel MiCollab and MiVoice, with listed exploited issues spanning unauthenticated command execution, authenticated flaws, and local privilege escalation; Acronis Backup for cPanel & WHM also has two local privilege-escalation flaws. The critical-CVE list includes maximum-severity issues affecting Secomea GateManager, Perfex CRM, Ultra Addons for Contact Form 7 Pro, MiCollab, Canonical LXD, and Tycon switch-board firmware. Other advisories cover stored XSS, remote code execution and file read, SSRF, and denial of service.

### Defender priorities
- Inventory affected products and prioritize the listed known-exploited vulnerabilities.
- Review exposure and access controls for MiCollab, GateManager, and affected device management functions.
- Apply available fixes, including Perfex CRM 3.4.1 and Tycon firmware 3.2.0.

## CISA KEV additions (10)

- **[CVE-2026-146857](/threat-intel/cve/CVE-2026-146857/)** — Mitel MiCollab · CVSS 7.2
  Insufficient input validation in MiCollab's Audio, Web and Video Conferencing component allows an authenticated remote attacker with administrative privileges to conduct SQL injection. Successful exploitation could enable arbitrary OS command execution and affect system confidentiality, integrity, and availability.
- **[CVE-2026-146859](/threat-intel/cve/CVE-2026-146859/)** — Mitel MiCollab · CVSS 7.2
  Improper handling of user-controlled input in MiCollab's Audio, Web and Video Conferencing component could allow an authenticated remote attacker with administrative privileges to execute arbitrary commands. Successful exploitation could affect system confidentiality, integrity, and availability.
- **[CVE-2026-146868](/threat-intel/cve/CVE-2026-146868/)** — Mitel MiCollab and MiVoice · CVSS 9.9
  Insufficient validation in the MiCollab Client Service can let an authenticated attacker upload a crafted file. Successful exploitation could enable code execution as the web server and access to sensitive information or modification of system configuration and application data.
- **[CVE-2026-146888](/threat-intel/cve/CVE-2026-146888/)** — Mitel MiCollab · CVSS 9.0
  Mitel MiCollab fails to adequately validate attacker-controlled input, allowing an unauthenticated remote attacker to execute arbitrary OS commands. This could compromise the affected system.
- **[CVE-2026-152070](/threat-intel/cve/CVE-2026-152070/)** — Acronis Acronis Backup · CVSS 8.8
  The Acronis Backup plugin for cPanel & WHM has an authorization flaw in system log collection that allows local privilege escalation.
- **[CVE-2026-152079](/threat-intel/cve/CVE-2026-152079/)** — Acronis Acronis Backup · CVSS 8.8
  The Acronis Backup plugin for cPanel & WHM contains an OS command injection flaw that allows local privilege escalation.
- **[CVE-2026-155111](/threat-intel/cve/CVE-2026-155111/)** — Mitel MiCollab · CVSS 8.1
  An insecure web server configuration in MiCollab's Audio, Web and Video Conferencing component could allow an unauthenticated attacker to execute pre-staged malicious content. This may result in code execution in the web server context.
- **[CVE-2026-155112](/threat-intel/cve/CVE-2026-155112/)** — Mitel MiCollab · CVSS 8.8
  Insufficient parameter sanitization in MiCollab's Audio, Web and Video Conferencing component can let an authenticated attacker execute arbitrary commands in the system context. Successful exploitation could affect system confidentiality, integrity, and availability.
- **[CVE-2026-155117](/threat-intel/cve/CVE-2026-155117/)** — Mitel MiCollab · CVSS 7.8
  MiCollab's NuPoint Unified Messaging component has an untrusted search path flaw that could let an authenticated local attacker execute arbitrary commands with elevated privileges.
- **[CVE-2026-146879](/threat-intel/cve/CVE-2026-146879/)** — Mitel MiCollab · CVSS 6.5
  MiCollab's AWV component uses embedded service account credentials, allowing unauthenticated remote access to conferencing functionality. This can enable unauthorized conference creation and scheduling, resource use, and access to conference metadata.

## New critical CVEs (15)

- **[CVE-2026-128897](/threat-intel/cve/CVE-2026-128897/)** — Secomea GateManager · CVSS 10.0
  Secomea GateManager has a server-side request forgery vulnerability.
- **[CVE-2026-128899](/threat-intel/cve/CVE-2026-128899/)** — Secomea GateManager · CVSS 10.0
  Secomea GateManager has an external control of file name or path vulnerability that allows file manipulation.
- **[CVE-2026-132058](/threat-intel/cve/CVE-2026-132058/)** — Perfex Perfex CRM · CVSS 10.0
  Perfex CRM unserializes the autologin cookie before authentication, allowing an unauthenticated remote attacker to execute arbitrary code. The issue is fixed in version 3.4.1.
- **[CVE-2026-152461](/threat-intel/cve/CVE-2026-152461/)** — HustleWP Ultra Addons for Contact Form 7 Pro · CVSS 10.0
  Ultra Addons for Contact Form 7 Pro allows unrestricted upload of files with dangerous types, potentially enabling a web shell to be uploaded to the server.
- **[CVE-2026-155120](/threat-intel/cve/CVE-2026-155120/)** — Mitel MiCollab · CVSS 10.0
  Insufficient parameter sanitization in MiCollab's NuPoint Unified Messaging component permits unauthenticated command injection. Successful exploitation can enable remote code execution and affect system integrity and availability.
- **[CVE-2026-155121](/threat-intel/cve/CVE-2026-155121/)** — Mitel MiCollab · CVSS 10.0
  Insufficient parameter sanitization in MiCollab's NuPoint Unified Messaging user and mailbox management functions permits unauthenticated command injection. Successful exploitation can enable arbitrary command execution and affect system confidentiality, integrity, and availability.
- **[CVE-2026-110515](/threat-intel/cve/CVE-2026-110515/)** — Secomea GateManager · CVSS 9.9
  A user-controlled key in Secomea GateManager can bypass authorization controls and access functionality that is not properly constrained by access-control lists and security levels.
- **[CVE-2026-127164](/threat-intel/cve/CVE-2026-127164/)** — Canonical LXD · CVSS 9.9
  A user with profile edit permission in an unrestricted LXD project can update a profile used by instances in restricted projects without the restrictions enforced for direct instance edits. This can allow commands to run as root on the host.
- **[CVE-2026-149932](/threat-intel/cve/CVE-2026-149932/)** — Tycon Systems TPDIN-SC48-20 V3 (switch board firmware) · CVSS 9.9
  TPDIN-SC48-20 V3 switch board firmware before 3.2.0 does not authenticate administrative functions. An unauthenticated network attacker could control relays, restart or reset the device, access stored configuration including credentials, and perform other administrative actions, presenting a physical safety risk.
- **[CVE-2026-149933](/threat-intel/cve/CVE-2026-149933/)** — Tycon Systems TPDIN-SC48-20 V3 (switch board firmware) · CVSS 9.9
  TPDIN-SC48-20 V3 firmware before 3.2.0 checks firmware update authenticity using checksums and hashes rather than a cryptographic signature. An attacker able to reach the update function could install modified firmware that executes on every boot.
- **[CVE-2026-149934](/threat-intel/cve/CVE-2026-149934/)** — Tycon Systems TPDIN-SC48-20 V3 (switch board firmware) · CVSS 9.9
  TPDIN-SC48-20 V3 firmware before 3.2.0 uses hard-coded Telnet and SNMP credentials; Telnet is enabled by default and SNMP cannot be disabled. An attacker with network access may authenticate using the known factory values, which are reapplied after a factory reset.
- **[CVE-2026-153033](/threat-intel/cve/CVE-2026-153033/)** — Canonical LXD · CVSS 9.9
  LXD's migration rsync receiver assigns incorrect permissions to a critical resource, allowing an authenticated user with container-creation permissions to access host block devices by transferring device nodes during instance migration.
- **[CVE-2026-153034](/threat-intel/cve/CVE-2026-153034/)** — Canonical LXD · CVSS 9.9
  LXD allows an authenticated user with container creation permissions to inject commands during xtables firewall rule teardown through an instance interface host name. This can result in arbitrary command execution as root on the host.
- **[CVE-2026-153047](/threat-intel/cve/CVE-2026-153047/)** — Canonical LXD · CVSS 9.9
  Improper authorization in LXD OVN network configuration can let an authenticated user in a restricted project hijack IP addresses, intercept traffic, announce arbitrary BGP prefixes, or access other projects' network resources.
- **[CVE-2026-153050](/threat-intel/cve/CVE-2026-153050/)** — Canonical LXD · CVSS 9.9
  An authorization flaw in LXD network-device handling can let an authenticated user in a restricted project attach instances to disallowed host interfaces or networks. This may enable IP-address or network-forward hijacking, host-process signaling, or disruption of host interfaces.

## Security advisories (5)

- [pretalx: Stored Cross-Site Scripting in Organiser Backend](https://github.com/advisories/GHSA-5948-5q78-cvg6) — GitHub
- [plumber: Remote Code Execution and Arbitrary File Read from Untrusted Repositories](https://github.com/advisories/GHSA-w2xj-4v44-6rqr) — GitHub
- [CISA Adds 10 Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/18/cisa-adds-10-known-exploited-vulnerabilities-catalog) — CISA (CVE-2026-146857, CVE-2026-146859, CVE-2026-146868)
- [TerriaJS Server allows server-side request forgery through incomplete reserved IP filtering](https://github.com/advisories/GHSA-r86g-382c-jjp2) — GitHub (CVE-2026-34583)
- [zserio-runtime: Denial of service via unchecked variable-size array preallocation](https://github.com/advisories/GHSA-m257-f4fp-gr9f) — GitHub (CVE-2026-61657)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-19/) on the [Threat Intelligence Dashboard](/threat-intel/).*
