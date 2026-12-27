---
layout: "single"
title: "Vulnerability Digest \u2013 December 16, 2026"
excerpt: "Two CVEs added to CISA’s Known Exploited Vulnerabilities catalog affect VMware vCenter Server and ONLYOFFICE Workspace. The critical-CVE list includes maximum-severity issues across network-accessible services, management interfaces, and operator or client permissions. The advisories also prominently feature Siemens and Schneider Electric products."
permalink: "/threat-intel-digest/2026-12-16/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-16/"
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

Two CVEs added to CISA’s Known Exploited Vulnerabilities catalog affect VMware vCenter Server and ONLYOFFICE Workspace. The critical-CVE list includes maximum-severity issues across network-accessible services, management interfaces, and operator or client permissions. The advisories also prominently feature Siemens and Schneider Electric products.

### Defender priorities
- Prioritize assessment and remediation of the two newly cataloged KEV vulnerabilities.
- Identify affected product versions and configurations, including the listed exceptions and exposure conditions.
- Review network access to affected management ports and services.

## CISA KEV additions (2)

- **[CVE-2026-123903](/threat-intel/cve/CVE-2026-123903/)** — Broadcom VMware vCenter Server · CVSS 9.8
  VMware vCenter Server has an authentication bypass in the VMware Directory Service, rated critical (CVSS 9.8). It matters because vCenter controls virtualized infrastructure.
- **[CVE-2026-142119](/threat-intel/cve/CVE-2026-142119/)** — ONLYOFFICE Workspace · CVSS 9.8
  ONLYOFFICE Workspace 12.8 and earlier running on Mono do not validate ViewState integrity on an affected authentication page. An unauthenticated remote attacker can exploit this to execute commands with the ONLYOFFICE service account's privileges.

## New critical CVEs (15)

- **[CVE-2026-149353](/threat-intel/cve/CVE-2026-149353/)** — secunet Security Networks AG secunet konnektor PTV6 · CVSS 10.0
  The factory-reset alternative login accepts a fixed response even outside the reset window. An unauthenticated attacker reaching the management port can delete management accounts, leaving a default SUPER_ADMIN account that is identical across devices.
- **[CVE-2025-33021](/threat-intel/cve/CVE-2025-33021/)** — Nokia ZTS · CVSS 10.0
  An input validation flaw in ZTS CLI and SFTP Log Services could potentially lead to remote code execution. Deployments based on Istio are not affected.
- **[CVE-2026-77126](/threat-intel/cve/CVE-2026-77126/)** — RTI Connext Professional · CVSS 10.0
  An externally controlled format string in the Web Integration Service can be used for format string injection. This affects the listed Connext Professional versions.
- **[CVE-2026-152979](/threat-intel/cve/CVE-2026-152979/)** — sooperset mcp-atlassian · CVSS 10.0
  In mcp-atlassian versions 0.22.0 to before 0.23.1, the authentication middleware does not match the SSE transport paths, allowing unauthenticated tool execution. With global credential fallback enabled, attackers may use the operator’s credentials to access or modify Jira and Confluence content.
- **[CVE-2026-102440](/threat-intel/cve/CVE-2026-102440/)** — Bosch Smart Home SHC2 (BSHC2) · CVSS 9.9
  An out-of-bounds write in the Matter bridge service can let an attacker on the same local network execute code on the Bosch Smart Home Controller II. The service is reachable only when the Matter bridge feature is enabled and does not run as root.
- **[CVE-2026-149352](/threat-intel/cve/CVE-2026-149352/)** — secunet Security Networks AG secunet konnektor PTV6 · CVSS 9.9
  An enrolled client can pass an XPath filter that is evaluated with document access enabled, allowing it to read the management key store and issue itself a SUPER_ADMIN token. This can give the client administrative privileges.
- **[CVE-2026-152697](/threat-intel/cve/CVE-2026-152697/)** — Red Hat Compliance Operator · CVSS 9.9
  A user who can create or modify certain Compliance Operator custom resources in a watched namespace may cause the operator to perform cluster-level actions with its privileged service account. This can allow actions the user could not perform directly.
- **[CVE-2026-127430](/threat-intel/cve/CVE-2026-127430/)** — Oracle Corporation Service Delivery Platform · CVSS 9.9
  A low-privileged attacker with network access via T3 or IIOP can exploit a vulnerability in the Messaging Enabler component to compromise Service Delivery Platform. Attacks may significantly affect additional products.
- **[CVE-2026-127470](/threat-intel/cve/CVE-2026-127470/)** — Oracle Corporation Oracle Forms · CVSS 9.9
  A low-privileged attacker with network access via HTTP can exploit a vulnerability in Oracle Forms Services. A successful attack can result in takeover of Oracle Forms and may significantly affect additional products.
- **[CVE-2026-127506](/threat-intel/cve/CVE-2026-127506/)** — Oracle Corporation Oracle Text · CVSS 9.9
  A low-privileged attacker with Create Session privilege and network access via Oracle Net can exploit a vulnerability in Oracle Text. Attacks may significantly affect additional products.
- **[CVE-2026-127583](/threat-intel/cve/CVE-2026-127583/)** — Oracle Corporation Oracle Hyperion Calculation Manager · CVSS 9.9
  A low-privileged attacker with network access via HTTP can exploit a vulnerability in the Rules component of Oracle Hyperion Calculation Manager. Attacks may significantly affect additional products.
- **[CVE-2026-120523](/threat-intel/cve/CVE-2026-120523/)** — Vendor not specified · CVSS 9.8
  The UserPro - Community and User Profile WordPress Plugin has a privilege-escalation flaw in all versions through 5.1.17 due to missing allow-list validation of the attacker-supplied form_role value. The description identifies a case-sensitive deny check for the literal value administrator but is truncated before detailing the remaining values.
- **[CVE-2026-83529](/threat-intel/cve/CVE-2026-83529/)** — rustaurius Front End Users · CVSS 9.8
  The Front End Users WordPress plugin through version 3.2.35 does not properly verify identity before changing user details. Unauthenticated attackers could change email addresses and passwords, including those of administrators, to take over accounts.
- **[CVE-2026-129701](/threat-intel/cve/CVE-2026-129701/)** — Apache Software Foundation Apache Grails Spring Security REST · CVSS 9.8
  Apache Grails Spring Security REST can accept encrypted JWTs without verifying their signature when the affected encrypted-JWT setting is enabled. An unauthenticated remote attacker with the application's RSA public key can authenticate as any user.
- **[CVE-2026-133315](/threat-intel/cve/CVE-2026-133315/)** — NVIDIA Cosmos Framework · CVSS 9.8
  NVIDIA Cosmos for Linux is vulnerable to deserialization of untrusted data. A successful exploit might lead to code execution, data tampering, information disclosure, or denial of service.

## Security advisories (12)

- [Siemens Polarion](https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-08) — CISA (CVE-2026-103861, CVE-2026-103862, CVE-2026-33859)
- [Siemens COMOS](https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-07) — CISA (CVE-2026-2648, CVE-2026-4455, CVE-2026-6305)
- [Siemens WIBU CodeMeter Runtime](https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-17) — CISA (CVE-2026-81572, CVE-2026-81573, CVE-2026-81574)
- [Schneider Electric PowerLogic Engineering Suite](https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-05) — CISA (CVE-2026-132613)
- [Siemens SENTRON 7KT PAC1261 Data Manager](https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-11) — CISA (CVE-2026-98432)
- [CISA Adds Two Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/15/cisa-adds-two-known-exploited-vulnerabilities-catalog) — CISA (CVE-2026-123903, CVE-2026-142119)
- [Siemens SIMATIC S7 PLCs Web Server](https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-13) — CISA (CVE-2026-133110, CVE-2026-135681, CVE-2026-136204)
- [Schneider Electric Modicon, PacDrive, EcoStruxure Microgrid, Battery Energy Storage System](https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-04) — CISA (CVE-2026-127148)
- [Schneider Electric Google Brotli Decoder](https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-03) — CISA (CVE-2026-111497)
- [Siemens SCALANCE LPE9403 and LPE9423](https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-10) — CISA (CVE-2026-101197, CVE-2026-101198)
- [Siemens debsbom](https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-18) — CISA (CVE-2026-137897)
- [Siemens Tecnomatix Plant Simulation](https://www.cisa.gov/news-events/ics-advisories/icsa-26-349-16) — CISA (CVE-2026-121004, CVE-2026-121005)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-16/) on the [Threat Intelligence Dashboard](/threat-intel/).*
