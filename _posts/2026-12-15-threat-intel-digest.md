---
layout: "single"
title: "Vulnerability Digest \u2013 December 15, 2026"
excerpt: "Critical vulnerabilities span management consoles, network-connected devices, enterprise software, macOS, and WordPress plugins, with CVSS scores up to 10.0. Several describe unauthenticated access or paths to code execution, account compromise, or privilege escalation; others affect enrolled clients or require local-network access."
permalink: "/threat-intel-digest/2026-12-15/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-15/"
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

Critical vulnerabilities span management consoles, network-connected devices, enterprise software, macOS, and WordPress plugins, with CVSS scores up to 10.0. Several describe unauthenticated access or paths to code execution, account compromise, or privilege escalation; others affect enrolled clients or require local-network access. Advisories also flag denial of service, sign-in protections, and unauthorized data changes. No KEV additions were reported in the supplied data.

### Defender priorities
- Inventory affected products and prioritize remediation for exposed systems.
- Restrict access to management ports and services reachable from local networks.
- Review use of affected Apache CXF and WordPress components, and assess authentication and account changes.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (15)

- **[CVE-2026-13403](/threat-intel/cve/CVE-2026-13403/)** — Trellix Trellix HX Console · CVSS 10.0
  Trellix HX Console exposes an unauthenticated PDF-generation endpoint vulnerable to server-side request forgery through its code parameter. This can allow an unauthenticated user to execute arbitrary commands on the console.
- **[CVE-2026-149353](/threat-intel/cve/CVE-2026-149353/)** — secunet Security Networks AG secunet konnektor PTV6 · CVSS 10.0
  The factory-reset alternative login accepts a fixed response even outside the reset window. An unauthenticated attacker reaching the management port can delete management accounts, leaving a default SUPER_ADMIN account that is identical across devices.
- **[CVE-2026-151681](/threat-intel/cve/CVE-2026-151681/)** — Red Hat Self-service automation portal 2 · CVSS 9.9
  A tenant-created portal resource may cause the Automation Portal Operator to install the RHDH operator with broader authority than the tenant has. A plugin preflight check may also contact a tenant-selected registry from the controller.
- **[CVE-2026-102440](/threat-intel/cve/CVE-2026-102440/)** — Bosch Smart Home SHC2 (BSHC2) · CVSS 9.9
  An out-of-bounds write in the Matter bridge service can let an attacker on the same local network execute code on the Bosch Smart Home Controller II. The service is reachable only when the Matter bridge feature is enabled and does not run as root.
- **[CVE-2026-149352](/threat-intel/cve/CVE-2026-149352/)** — secunet Security Networks AG secunet konnektor PTV6 · CVSS 9.9
  An enrolled client can pass an XPath filter that is evaluated with document access enabled, allowing it to read the management key store and issue itself a SUPER_ADMIN token. This can give the client administrative privileges.
- **[CVE-2026-135912](/threat-intel/cve/CVE-2026-135912/)** — Apache Software Foundation Apache CXF · CVSS 9.8
  Apache CXF's JMS transport can deserialize Java objects from inbound StreamMessages even when allowObjectMessages is disabled, if the JMS provider decodes serialized objects. An attacker able to publish to a destination consumed by a CXF JMS endpoint or client could trigger this deserialization.
- **[CVE-2026-132473](/threat-intel/cve/CVE-2026-132473/)** — Apple macOS · CVSS 9.8
  A path handling issue in macOS could allow a remote attacker to cause arbitrary code execution. Apple addressed it with improved validation.
- **[CVE-2026-145393](/threat-intel/cve/CVE-2026-145393/)** — Apple macOS · CVSS 9.8
  A validation issue in macOS could let a remote user cause an app to terminate unexpectedly or execute arbitrary code. Apple addressed it with improved input sanitization.
- **[CVE-2026-83529](/threat-intel/cve/CVE-2026-83529/)** — rustaurius Front End Users · CVSS 9.8
  The Front End Users WordPress plugin through version 3.2.35 does not properly verify identity before changing user details. Unauthenticated attackers could change email addresses and passwords, including those of administrators, to take over accounts.
- **[CVE-2026-120523](/threat-intel/cve/CVE-2026-120523/)** — Vendor not specified · CVSS 9.8
  The UserPro - Community and User Profile WordPress Plugin has a privilege-escalation flaw in all versions through 5.1.17 due to missing allow-list validation of the attacker-supplied form_role value. The description identifies a case-sensitive deny check for the literal value administrator but is truncated before detailing the remaining values.
- **[CVE-2026-115487](https://nvd.nist.gov/vuln/detail/CVE-2026-115487)** — Google MCP Toolbox · CVSS 9.5
  Missing authentication for critical function in Google MCP Toolbox (genai-toolbox) versions 0.26.0 through 1.14.0 allows unauthenticated remote attackers to execute privileged tools and modify downstream Google Cloud res…
- **[CVE-2026-151641](https://nvd.nist.gov/vuln/detail/CVE-2026-151641)** — ToolJet · CVSS 9.4
  ToolJet before 4.0.11-lts contains an sql injection vulnerability that allows builder accounts to execute SQL as the ToolJet Database admin by injecting unescaped join and column default values. Attackers can inject SQL …
- **[CVE-2026-151911](https://nvd.nist.gov/vuln/detail/CVE-2026-151911)** — BaaRai ARTEX · CVSS 9.4
  BaaRai ARTEX before 0.7.1 contains an indirect prompt injection vulnerability that allows malicious scanned websites to execute shell commands by embedding instructions fetched via WebFetch. Attackers can run commands as…
- **[CVE-2026-151154](/threat-intel/cve/CVE-2026-151154/)** — fusionpbx · CVSS 9.3
  FusionPBX fails to safely escape caller ID data in an inbound fax hangup hook, allowing unauthenticated callers to execute operating-system commands. Commands run with the privileges of the FreeSWITCH service account.
- **[CVE-2026-150795](https://nvd.nist.gov/vuln/detail/CVE-2026-150795)** — TOTOLINK A950RG · CVSS 9.3
  A vulnerability was found in TOTOLINK A950RG 4.1.2cu.5204_B20210112/4.1.2cu.5268_B20221104. This affects an unknown function of the file /bin/cste_sub. The manipulation results in stack-based buffer overflow. The attack …

## Security advisories (7)

- [G7 Cybersecurity Working Group Statement on Strengthening Small and Medium-Sized Enterprises’ Cybersecurity Capabilities](https://www.cisa.gov/resources-tools/resources/g7-cybersecurity-working-group-statement-strengthening-small-and-medium-sized-enterprises) — CISA
- [tedious: Infinite Loop in OutgoingMessageStream via ENVCHANGE PACKET_SIZE](https://github.com/advisories/GHSA-2mw9-3rwf-qwcg) — GitHub (CVE-2026-150442)
- [parse-nested-form-data vulnerable to denial of service via large array indices](https://github.com/advisories/GHSA-27g4-8gfp-mm2j) — GitHub (CVE-2026-150447)
- [Convex Auth v1: Account takeover with phone sign-in](https://github.com/advisories/GHSA-v5f6-vr9p-5pr6) — GitHub
- [Convex Auth v1: Password brute force bypassing the sign-in rate limit](https://github.com/advisories/GHSA-8294-qrgq-r2pw) — GitHub
- [Convex CLI hardcoded local deployment secret enables code execution via malicious websites](https://github.com/advisories/GHSA-x7w9-v9f4-288p) — GitHub
- [convex-dev/auth: Unauthorized cross-table document modification via caller-controlled IDs](https://github.com/advisories/GHSA-579h-4cfp-fh53) — GitHub

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-15/) on the [Threat Intelligence Dashboard](/threat-intel/).*
