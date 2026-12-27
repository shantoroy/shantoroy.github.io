---
layout: "single"
title: "Vulnerability Digest \u2013 December 10, 2026"
excerpt: "Six vulnerabilities were added to CISA’s Known Exploited Vulnerabilities catalog, spanning .NET, F5 products, WhatsApp, the Linux kernel, and Cisco Secure Email Gateway. Several describe unauthenticated remote code execution, while others involve local privilege escalation, information exposure, or email handling."
permalink: "/threat-intel-digest/2026-12-10/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-10/"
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

Six vulnerabilities were added to CISA’s Known Exploited Vulnerabilities catalog, spanning .NET, F5 products, WhatsApp, the Linux kernel, and Cisco Secure Email Gateway. Several describe unauthenticated remote code execution, while others involve local privilege escalation, information exposure, or email handling. Separate critical CVEs affect WordPress plugins and other products, with reported issues including unsafe uploads, authorization failures, and privilege escalation. Advisories also highlight django CMS access-control issues and multiple .NET and ASP.NET Core denial-of-service vulnerabilities.

### Defender priorities
- Prioritize remediation of the six newly cataloged KEVs.
- Check for affected products and configurations, including the F5 Guardrails setting and BIG-IP APM VDI profiles.
- Review critical affected plugins and applications for updates, unsafe uploads, and authorization or privilege issues.

## CISA KEV additions (6)

- **[CVE-2026-142748](/threat-intel/cve/CVE-2026-142748/)** — Microsoft .NET Framework · CVSS 9.8
  The ASP.NET dynamic compilation pipeline in .NET Framework can inject and execute code when an affected application processes a specially crafted HTTP request path. An unauthenticated attacker could execute arbitrary code.
- **[CVE-2026-144435](/threat-intel/cve/CVE-2026-144435/)** — F5 AI Guardrails and Red Team · CVSS 8.5
  F5 AI Guardrails and AI Red Team can be induced to send HTTP requests to local-network services when the non-default CAI_MODERATOR_ALLOW_WORKFLOW_PRIVATE_URL setting is enabled. Exploitation requires an authenticated attacker with high-level administrative access.
- **[CVE-2026-145717](/threat-intel/cve/CVE-2026-145717/)** — F5 BIG-IP APM · CVSS 9.3
  BIG-IP APM can execute attacker-supplied code when APM is provisioned and a VDI profile is configured. An unauthenticated remote attacker can trigger this by sending crafted requests.
- **[CVE-2026-23871](/threat-intel/cve/CVE-2026-23871/)** — Meta Platforms WhatsApp · CVSS 3.5
  Improper input validation in WhatsApp could expose a target device's IP information when a crafted Click to WhatsApp ad-reply message containing media from an attacker-controlled URL is displayed in a message thread.
- **[CVE-2026-52910](/threat-intel/cve/CVE-2026-52910/)** — Linux Kernel · CVSS 7.8
  A race condition in the Linux Kernel BPF reuseport mechanism can cause use-after-free and memory corruption. A local attacker may exploit it to escalate privileges and potentially obtain root-level execution.
- **[CVE-2026-131530](/threat-intel/cve/CVE-2026-131530/)** — Cisco Secure Email Gateway · CVSS 6.5
  Cisco AsyncOS Software for Secure Email Gateway can improperly handle directives in email headers processed by its Anti-Spam engine. An unauthenticated remote attacker could send a crafted email that may result in root-level command execution.

## New critical CVEs (15)

- **[CVE-2026-118044](/threat-intel/cve/CVE-2026-118044/)** — Unknown Black-Desk · CVSS 10.0
  The Black-Desk WordPress plugin before 1.10.14 lacks capability and nonce checks and does not validate database identifiers used in schema-altering SQL. Unauthenticated attackers can delete columns or rename tables, including WordPress core tables, causing data loss and site unavailability.
- **[CVE-2026-128839](/threat-intel/cve/CVE-2026-128839/)** — Unknown Sirat Demo Importer · CVSS 9.9
  The Sirat Demo Importer plugin lacks authorization and CSRF checks for an AJAX action and does not restrict archive download sources. An authenticated user can install an archive from an arbitrary URL and achieve remote code execution.
- **[CVE-2026-144060](/threat-intel/cve/CVE-2026-144060/)** — Pdfcrowd Dev Team Save as PDF · CVSS 9.9
  Save as PDF allows unrestricted uploads of files with dangerous types. Malicious files may be uploaded through versions before 5.0.1.
- **[CVE-2026-83824](/threat-intel/cve/CVE-2026-83824/)** — inex IXP-Manager · CVSS 9.9
  Authenticated custom-email forms interpret PHP expressions in the message field as executable template content. A user with the required access can execute code as the PHP/web process user and compromise the application environment.
- **[CVE-2026-84454](/threat-intel/cve/CVE-2026-84454/)** — picpeak · CVSS 9.9
  An administrator with backup.restore permission can use a crafted backup to replace all administrator accounts. A mismatch in the administrator ID passed to the import handler prevents the intended import safeguard from working.
- **[CVE-2026-126674](https://nvd.nist.gov/vuln/detail/CVE-2026-126674)** — Unknown HelpGent · CVSS 9.8
  The HelpGent WordPress plugin before 3.1.6 does not validate the extension of files uploaded through a route available to unauthenticated users, allowing attackers to upload arbitrary files such as PHP scripts to the ser…
- **[CVE-2026-140900](https://nvd.nist.gov/vuln/detail/CVE-2026-140900)** — HCLSoftware Commerce · CVSS 9.8
  A security vulnerability in HCL Commerce 8.0.0.0 through 8.0.4.30 could allow denial of service, disclosure of user personal data, and performing of unauthorized administrative operations.
- **[CVE-2026-86329](/threat-intel/cve/CVE-2026-86329/)** — Red Hat Red Hat Openshift Data Foundation 4 · CVSS 9.8
  NooBaa's account creation endpoint does not require authentication or verify existing administrative state. An unauthenticated remote attacker can create an administrative account and gain full control of the management interface and its data.
- **[CVE-2026-146629](https://nvd.nist.gov/vuln/detail/CVE-2026-146629)** — rnoakes3rd Nav Menu Manager · CVSS 9.8
  The Nav Menu Manager plugin for WordPress is vulnerable to Privilege Escalation in all versions up to, and including, 3.2.7.1 This is due to the `Noakes_Menu_Manager::shortcode()` handler forwarding all shortcode attribu…
- **[CVE-2026-144061](/threat-intel/cve/CVE-2026-144061/)** — Paul Ryan Authorizer · CVSS 9.8
  An incorrect privilege assignment in Authorizer can allow privilege escalation. This may let a user gain privileges they were not intended to have.
- **[CVE-2026-83804](/threat-intel/cve/CVE-2026-83804/)** — magnussolution magnusbilling7 · CVSS 9.8
  The call0800Web endpoint puts request parameters into a generated Asterisk call file without rejecting carriage returns or line feeds. An unauthenticated attacker with a valid SIP account name can inject additional lines into the call file.
- **[CVE-2026-77402](/threat-intel/cve/CVE-2026-77402/)** — spiral framework · CVSS 9.8
  Spiral Framework versions before 3.13.1 and 3.17.1 accept attacker-controlled session IDs and use them in file paths without containment. This can let an unauthenticated requester influence the path used by the file-based session handler.
- **[CVE-2026-133995](/threat-intel/cve/CVE-2026-133995/)** — LM Studio · CVSS 9.8
  LM Studio does not properly validate user-supplied MCP tool schemas before using them to generate code. An unauthenticated remote attacker can exploit this flaw to execute arbitrary code.
- **[CVE-2026-142383](/threat-intel/cve/CVE-2026-142383/)** — Fortinet FortiWeb · CVSS 9.8
  A path traversal vulnerability in FortiWeb can let a remote unauthenticated attacker bypass authentication and make requests as an administrator.
- **[CVE-2026-147577](/threat-intel/cve/CVE-2026-147577/)** — Fortinet FortiAnalyzer · CVSS 9.8
  An improper authentication vulnerability in FortiAnalyzer and FortiManager products can allow an unauthenticated attacker to execute unauthorized code or commands through HTTP or HTTPS requests.

## Security advisories (12)

- [django CMS allows staff users to disclose restricted plugin content via an unscoped parent lookup](https://github.com/advisories/GHSA-79vf-xh44-8cpm) — GitHub
- [Delegated django CMS administrators can take over superuser accounts](https://github.com/advisories/GHSA-vwcw-r26r-22cc) — GitHub
- [CISA Adds Six Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/09/cisa-adds-six-known-exploited-vulnerabilities-catalog) — CISA (CVE-2026-131530, CVE-2026-142748, CVE-2026-144435)
- [Microsoft Security Advisory CVE-2026-133298 - ASP.NET Core Denial of Service Vulnerability](https://github.com/advisories/GHSA-c35g-x539-955v) — GitHub (CVE-2026-133298)
- [Microsoft Security Advisory CVE-2026-133292 - ASP.NET Core Denial of Service Vulnerability](https://github.com/advisories/GHSA-ffhp-5cmr-mj35) — GitHub (CVE-2026-133292)
- [Microsoft Security Advisory CVE-2026-133285 - .NET Denial of Service Vulnerability](https://github.com/advisories/GHSA-v6gj-8rrw-2vg5) — GitHub (CVE-2026-133285)
- [Microsoft Security Advisory CVE-2026-128145 - .NET Denial of Service Vulnerability](https://github.com/advisories/GHSA-jhxf-6qff-p2jg) — GitHub (CVE-2026-128145)
- [Microsoft Security Advisory CVE-2026-136568 - ASP.NET Core Denial of Service Vulnerability](https://github.com/advisories/GHSA-rqwp-67g9-2w53) — GitHub (CVE-2026-136568)
- [Microsoft Security Advisory CVE-2026-133293 - .NET Remote Code Execution Vulnerability](https://github.com/advisories/GHSA-f3q6-ghr7-mw27) — GitHub (CVE-2026-133293)
- [Microsoft Security Advisory CVE-2026-136572 - ASP.NET Core Denial of Service Vulnerability](https://github.com/advisories/GHSA-xvjv-g278-r2pg) — GitHub (CVE-2026-136572)
- [Microsoft Security Advisory CVE-2026-136580 - ASP.NET Core Denial of Service Vulnerability](https://github.com/advisories/GHSA-7r29-2rcm-vc52) — GitHub (CVE-2026-136580)
- [Microsoft Security Advisory CVE-2026-133286 - .NET Denial of Service Vulnerability](https://github.com/advisories/GHSA-8r59-977p-9r4v) — GitHub (CVE-2026-133286)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-10/) on the [Threat Intelligence Dashboard](/threat-intel/).*
