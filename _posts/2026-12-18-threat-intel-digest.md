---
layout: "single"
title: "Vulnerability Digest \u2013 December 18, 2026"
excerpt: "Today’s additions include three known exploited vulnerabilities affecting PingAM, Barracuda Email Security Gateway, and Drupal Core, with risks including unintended elevated access, remote command injection, and unauthorized data disclosure."
permalink: "/threat-intel-digest/2026-12-18/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-18/"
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

Today’s additions include three known exploited vulnerabilities affecting PingAM, Barracuda Email Security Gateway, and Drupal Core, with risks including unintended elevated access, remote command injection, and unauthorized data disclosure. The critical-CVE list includes several CVSS 10.0 issues, spanning denial of service, dangerous file uploads, SSRF, file manipulation, and unauthenticated code execution. Other high-severity issues affect authorization and privilege boundaries in products including Liman MYS and OpenShift components. Advisories also cover a range of network, industrial, and other software products.

### Defender priorities
- Check whether any KEV-listed or critical-CVE products are deployed; prioritize the KEV entries and CVSS 10.0 issues.
- Apply available fixes; the data identifies SpamAssassin versions before 4.0.3 and Perfex CRM before 3.4.1 as affected.
- Review exposure and access controls for affected web interfaces, APIs, upload functions, and tenant or role boundaries.

## CISA KEV additions (3)

- **[CVE-2026-133146](/threat-intel/cve/CVE-2026-133146/)** — Ping Identity PingAM · CVSS 9.5
  PingAM incompletely blocks disallowed usernames, potentially allowing registration of a reserved identity and temporary unintended elevated access. The issue affects default, unhardened self-hosted deployments with self-service registration exposed in the top-level realm.
- **[CVE-2026-151754](/threat-intel/cve/CVE-2026-151754/)** — Barracuda Networks Email Security Gateway (ESG) · CVSS 9.2
  Barracuda Email Security Gateway has an OS command injection flaw reachable by an unauthenticated remote attacker with access to its web interface. Successful exploitation may give the attacker root-level access to the appliance.
- **[CVE-2026-154269](/threat-intel/cve/CVE-2026-154269/)** — Drupal Core
  Drupal Core's JSON:API component does not sufficiently enforce access restrictions on certain data and values. An unauthenticated remote attacker could access and disclose information that should be restricted.

## New critical CVEs (15)

- **[CVE-2026-116373](/threat-intel/cve/CVE-2026-116373/)** — Apache Software Foundation Apache SpamAssassin · CVSS 10.0
  Apache SpamAssassin's spamd daemon can be made to deny service when SSL is enabled by a remote attacker who can connect to it. The issue affects versions before 4.0.3.
- **[CVE-2026-152461](/threat-intel/cve/CVE-2026-152461/)** — HustleWP Ultra Addons for Contact Form 7 Pro · CVSS 10.0
  Ultra Addons for Contact Form 7 Pro allows unrestricted upload of files with dangerous types, potentially enabling a web shell to be uploaded to the server.
- **[CVE-2026-128897](/threat-intel/cve/CVE-2026-128897/)** — Secomea GateManager · CVSS 10.0
  Secomea GateManager has a server-side request forgery vulnerability.
- **[CVE-2026-128899](/threat-intel/cve/CVE-2026-128899/)** — Secomea GateManager · CVSS 10.0
  Secomea GateManager has an external control of file name or path vulnerability that allows file manipulation.
- **[CVE-2026-132058](/threat-intel/cve/CVE-2026-132058/)** — Perfex Perfex CRM · CVSS 10.0
  Perfex CRM unserializes the autologin cookie before authentication, allowing an unauthenticated remote attacker to execute arbitrary code. The issue is fixed in version 3.4.1.
- **[CVE-2026-155120](/threat-intel/cve/CVE-2026-155120/)** — Mitel MiCollab · CVSS 10.0
  Insufficient parameter sanitization in MiCollab's NuPoint Unified Messaging component permits unauthenticated command injection. Successful exploitation can enable remote code execution and affect system integrity and availability.
- **[CVE-2026-155121](/threat-intel/cve/CVE-2026-155121/)** — Mitel MiCollab · CVSS 10.0
  Insufficient parameter sanitization in MiCollab's NuPoint Unified Messaging user and mailbox management functions permits unauthenticated command injection. Successful exploitation can enable arbitrary command execution and affect system confidentiality, integrity, and availability.
- **[CVE-2026-154142](/threat-intel/cve/CVE-2026-154142/)** — HAVELSAN A.Ş. Liman MYS · CVSS 9.9
  Incorrect authorization in Liman MYS allows access to functionality that is not properly constrained by access-control lists.
- **[CVE-2026-154890](/threat-intel/cve/CVE-2026-154890/)** — Red Hat Red Hat Openshift Data Foundation 4 · CVSS 9.9
  A privilege escalation flaw in OLMv0 role aggregation affects OpenShift Data Foundation. A user with an affected role through a namespace RoleBinding can create custom resources that trigger privileged actions by installed storage operators without sufficient authorization validation.
- **[CVE-2026-155139](/threat-intel/cve/CVE-2026-155139/)** — Red Hat Kernel Module Management Operator for Red Hat Openshift · CVSS 9.9
  Tenant-supplied BootModuleConfig resources may let the operator alter cluster-scoped boot configuration and run a selected image with elevated node privileges. Related paths may also cross tenant and node authorization boundaries.
- **[CVE-2026-74910](/threat-intel/cve/CVE-2026-74910/)** — RackTables development team RackTables · CVSS 9.9
  Two installer weaknesses can allow unauthenticated remote code execution in RackTables: user-supplied database connection parameters are written to a PHP configuration file without escaping, and the installer does not check whether the file already exists.
- **[CVE-2026-119541](/threat-intel/cve/CVE-2026-119541/)** — IBM CCX · CVSS 9.9
  IBM Content Cortex contains improper control of code generation that could let a remote authenticated attacker execute arbitrary code.
- **[CVE-2026-155066](/threat-intel/cve/CVE-2026-155066/)** — Red Hat Red Hat OpenShift Container Platform 4.22 · CVSS 9.9
  ORAN O2 IMS can allow tenant-created resources to reference hardware or provisioning requests in other namespaces. This may enable actions such as powering off and wiping a host, or triggering managed-cluster credentials, RBAC, or node operations.
- **[CVE-2026-119314](/threat-intel/cve/CVE-2026-119314/)** — Tenable, Inc. Identity Exposure · CVSS 9.9
  An authenticated remote attacker can exploit command injection in the AD Events Listener to execute arbitrary commands on the host.
- **[CVE-2026-131888](/threat-intel/cve/CVE-2026-131888/)** — Tenable, Inc. Security Center · CVSS 9.9
  A SQL injection flaw in a vulnerability analysis filter affects Tenable Security Center versions before 6.10.0. An authenticated, low-privilege remote user could read other organizations' data and host files, or modify data.

## Security advisories (12)

- [Crebri Technologies ERP](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-01) — CISA (CVE-2026-147536)
- [DPS Telecom NetGuardian832-G5](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-02) — CISA (CVE-2026-134590, CVE-2026-134906, CVE-2026-134911)
- [Inductive Automation Ignition](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-03) — CISA (CVE-2026-146833)
- [LPD-MAX LPD-503](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-04) — CISA (CVE-2026-123793)
- [Lantronix Inc. EDS5000](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-05) — CISA (CVE-2026-147700)
- [Netis Systems MW5360](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-06) — CISA (CVE-2026-144285)
- [Tenda Technology Co. HG15](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-07) — CISA (CVE-2026-134905, CVE-2026-146410)
- [Tozed Kangwei ZLT X300 5G CPE Router](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-08) — CISA (CVE-2026-147761)
- [Tycon Systems TPDIN-SC48-20](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-09) — CISA (CVE-2026-149932, CVE-2026-149933, CVE-2026-149934)
- [OFFIS DCMTK](https://www.cisa.gov/news-events/ics-medical-advisories/icsma-26-351-01) — CISA (CVE-2026-125131, CVE-2026-44031)
- [Oxford Instruments Imaris Viewer](https://www.cisa.gov/news-events/ics-medical-advisories/icsma-26-351-02) — CISA (CVE-2026-155310, CVE-2026-155311)
- [CISA Adds Three Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/17/cisa-adds-three-known-exploited-vulnerabilities-catalog) — CISA (CVE-2026-133146, CVE-2026-151754, CVE-2026-154269)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-18/) on the [Threat Intelligence Dashboard](/threat-intel/).*
