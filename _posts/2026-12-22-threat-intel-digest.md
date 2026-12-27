---
layout: "single"
title: "Vulnerability Digest \u2013 December 22, 2026"
excerpt: "Today’s disclosures include two KEV additions: an unauthenticated code-execution flaw in ServiceNow AI Platform and a code-execution flaw in Apple iOS and iPadOS triggered by a crafted backup database."
permalink: "/threat-intel-digest/2026-12-22/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-22/"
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

Today’s disclosures include two KEV additions: an unauthenticated code-execution flaw in ServiceNow AI Platform and a code-execution flaw in Apple iOS and iPadOS triggered by a crafted backup database. Critical-rated vulnerabilities also affect OpenShift AI, OpenStack Platform, Adobe Experience Manager, Apache Roller, fireshare, and pheditor, with reported risks including privilege escalation, code execution, authentication bypass, and command execution. Additional advisories span injection, authentication gaps, unsafe deserialization, and weaknesses in identity validation and local services.

### Defender priorities
- Prioritize remediation of the ServiceNow and Apple KEV additions.
- Inventory affected products and address critical-rated vulnerabilities.
- Review authentication, RBAC, and input-validation controls for the listed advisories.

## CISA KEV additions (2)

- **[CVE-2026-138442](/threat-intel/cve/CVE-2026-138442/)** — ServiceNow ServiceNow AI Platform · CVSS 9.3
  ServiceNow AI Platform uses externally controlled input to select classes or code, allowing an unauthenticated remote attacker to bypass script sandbox restrictions and execute arbitrary code on an affected instance.
- **[CVE-2026-145459](/threat-intel/cve/CVE-2026-145459/)** — Apple iOS and iPadOS · CVSS 7.0
  MobileBackup in Apple iOS and iPadOS may execute arbitrary code when processing a maliciously crafted SQLite database during backup.

## New critical CVEs (15)

- **[CVE-2026-102659](/threat-intel/cve/CVE-2026-102659/)** — pheditor · CVSS 10.0
  Pheditor versions 2.0.1 and earlier do not verify the supplied current password in the forced password-change flow when the administrator password is still the default. An unauthenticated attacker can change that password and obtain an authenticated session.
- **[CVE-2026-134857](/threat-intel/cve/CVE-2026-134857/)** — Red Hat Red Hat OpenShift AI 2.25 · CVSS 9.9
  In trustyai-service-operator, permissive RBAC and missing pod specification validation allow an authenticated user to escalate privileges by creating an evaluation job with arbitrary volume mounts and custom containers. This can expose sensitive data, including cluster secrets and signing keys, and enable full cluster administrator access.
- **[CVE-2026-11599](/threat-intel/cve/CVE-2026-11599/)** — Red Hat Red Hat OpenShift AI 2.25 · CVSS 9.9
  The OpenShift AI odh-model-controller processes an InferenceService URL annotation without proper validation. A user with standard edit permissions can cause the controller to send its Service Account bearer token to an attacker, enabling cluster-admin privilege escalation.
- **[CVE-2026-156546](/threat-intel/cve/CVE-2026-156546/)** — Red Hat Red Hat OpenStack Platform 18.0 · CVSS 9.9
  The OpenStack meta-operator identifies its authoritative custom resource by name alone, ignoring its namespace. An authenticated user with the standard edit or admin role in one project can create a matching resource and cause cluster-wide role bindings and admission webhook configurations to be rewritten.
- **[CVE-2026-121278](/threat-intel/cve/CVE-2026-121278/)** — Adobe Adobe Experience Manager 6.5 LTS · CVSS 9.9
  Adobe Experience Manager has a path traversal vulnerability that could allow a low-privileged attacker to execute arbitrary code in the current user's context without user interaction.
- **[CVE-2026-119015](/threat-intel/cve/CVE-2026-119015/)** — Adobe Adobe Experience Manager Forms 6.5 (OSGi) · CVSS 9.9
  A code-injection flaw in Adobe Experience Manager Forms can let a low-privileged attacker execute arbitrary code as the current user without user interaction. The issue has changed scope.
- **[CVE-2026-119016](/threat-intel/cve/CVE-2026-119016/)** — Adobe Adobe Experience Manager Forms 6.5 (OSGi) · CVSS 9.9
  Adobe Experience Manager Forms has an untrusted data deserialization vulnerability that could let a low-privileged attacker execute arbitrary code in the current user's context without user interaction.
- **[CVE-2026-158189](/threat-intel/cve/CVE-2026-158189/)** — Red Hat Multicluster Global Hub · CVSS 9.9
  During Multicluster Global Hub initialization, a tenant-created resource can be selected as the singleton and cause ServiceAccounts in the tenant namespace to receive broad cluster permissions. This may expose Secrets or RBAC authority and can disrupt reconciliation of an existing instance.
- **[CVE-2026-134176](/threat-intel/cve/CVE-2026-134176/)** — Apache Software Foundation Apache Roller · CVSS 9.8
  Apache Roller versions 6.1.6 through 6.1.7 have an expression-language injection in the installer page title handling. An unauthenticated attacker can run commands on a site whose setup is complete.
- **[CVE-2026-155389](/threat-intel/cve/CVE-2026-155389/)** — ShaneIsrael fireshare · CVSS 9.8
  Fireshare contains an unauthenticated LDAP injection in the username field. It can allow authentication bypass and directory enumeration.
- **[CVE-2026-86704](/threat-intel/cve/CVE-2026-86704/)** — Unknown PasswordFree · CVSS 9.8
  PasswordFree versions before 1.1.8 fail to correctly verify the login code on a REST route. Unauthenticated attackers can use it to obtain a session for any site user, including an administrator.
- **[CVE-2026-87751](/threat-intel/cve/CVE-2026-87751/)** — Unknown WooCommerce Live Preview · CVSS 9.8
  WooCommerce Live Preview versions before 3.0.0 allow unauthenticated users to upload files without validating their type or extension. Uploaded PHP files can run on the server, while HTML or SVG uploads can cause stored XSS even where PHP execution is blocked in uploads.
- **[CVE-2026-152738](/threat-intel/cve/CVE-2026-152738/)** — WebPros Sitejet Builder for cPanel · CVSS 9.8
  Argument injection in Sitejet Builder for cPanel before version 4.15.6 lets remote attackers execute arbitrary commands as the hosting account user.
- **[CVE-2026-147724](https://nvd.nist.gov/vuln/detail/CVE-2026-147724)** — Bricksforge · CVSS 9.8
  The Bricksforge plugin for WordPress is vulnerable to Unauthenticated Arbitrary File Upload leading to Remote Code Execution in all versions up to, and including, 4.1.0. Bricksforge's 3D Model element registers an 'add_a…
- **[CVE-2026-140450](/threat-intel/cve/CVE-2026-140450/)** — Hitachi Hitachi Replication Manager · CVSS 9.8
  Hitachi Replication Manager has an improper limitation of a pathname to a restricted directory. This may allow access beyond the intended directory boundary.

## Security advisories (12)

- [mysql2: SQL injection under the server's NO_BACKSLASH_ESCAPES SQL mode](https://github.com/advisories/GHSA-f763-mv98-7rv9) — GitHub (CVE-2026-139877)
- [zeep: XML Signature Wrapping in WS-Security signature verification](https://github.com/advisories/GHSA-26xg-pprf-xrpv) — GitHub (CVE-2026-150361)
- [domutils: Nested feed items multiply media objects in getFeed()](https://github.com/advisories/GHSA-67qx-9g9r-35qr) — GitHub (CVE-2026-145164)
- [OpenAM: unauthenticated federation-management operations via Liberty ID-FF endpoints](https://github.com/advisories/GHSA-qcqm-7432-wg7r) — GitHub (CVE-2026-104878)
- [Snowflake drivers: Workload identity attestation generated before login host validation](https://github.com/advisories/GHSA-q57w-g8rw-8595) — GitHub (CVE-2026-86600)
- [chrome-devtools-axi: DNS rebinding against the unauthenticated local bridge yields full control of the user's Chrome session via arbitrary CDP commands](https://github.com/advisories/GHSA-x439-jhfh-v9x2) — GitHub (CVE-2026-102343)
- [fastCRW: Admin and metrics routes are not covered by API key authentication, and CORS defaults to permissive](https://github.com/advisories/GHSA-qq8c-fch4-cxq7) — GitHub (CVE-2026-102288)
- [AbstractIntegratedModule: Pickle loads Security Vulnerability in the P2P Layer](https://github.com/advisories/GHSA-cj6c-8r52-wgg4) — GitHub (CVE-2026-97386)
- [mcp-shell-server: Allowlisted `git` permits arbitrary command execution via unfiltered `git -c` config keys (core.fsmonitor, diff.external)](https://github.com/advisories/GHSA-56qh-7rgp-wfgr) — GitHub (CVE-2026-85735)
- [OpenAM: Pre-authentication LDAP injection (certificate authentication)](https://github.com/advisories/GHSA-q49f-qmq2-hgc9) — GitHub (CVE-2026-63488)
- [OpenAM: LDAP injection in entitlement REST API](https://github.com/advisories/GHSA-vm58-h4v3-qw6w) — GitHub (CVE-2026-63487)
- [OpenAM has remote code execution via XACML policy import](https://github.com/advisories/GHSA-f4gj-9m66-8rcx) — GitHub (CVE-2026-63468)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-22/) on the [Threat Intelligence Dashboard](/threat-intel/).*
