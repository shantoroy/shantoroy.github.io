---
layout: "single"
title: "Vulnerability Digest \u2013 December 23, 2026"
excerpt: "Today’s findings center on severe remote vulnerabilities: KEV additions include unauthenticated command execution, account creation, and sensitive-information exposure across Movable Type, Quantum CatDV, and ServiceNow AI Platform. The critical CVE list includes multiple 10.0-rated issues affecting Pheditor, NPMplus, and Mitel MiCollab, alongside 9.9-rated Adobe and OpenShift AI vulnerabilities."
permalink: "/threat-intel-digest/2026-12-23/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-23/"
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

Today’s findings center on severe remote vulnerabilities: KEV additions include unauthenticated command execution, account creation, and sensitive-information exposure across Movable Type, Quantum CatDV, and ServiceNow AI Platform. The critical CVE list includes multiple 10.0-rated issues affecting Pheditor, NPMplus, and Mitel MiCollab, alongside 9.9-rated Adobe and OpenShift AI vulnerabilities. Advisories also flag sandbox escapes, remote code execution, authorization bypass, path traversal, and denial-of-service risks.

### Defender priorities
- Prioritize inventory and remediation of KEV-listed products and critical CVEs.
- Restrict network access to affected services where possible until addressed.
- Review advisories for dependencies and systems using affected sandbox, authorization, or file-handling features.

## CISA KEV additions (6)

- **[CVE-2026-125615](/threat-intel/cve/CVE-2026-125615/)** — Six Apart Movable Type · CVSS 9.3
  Movable Type’s mt-wizard.cgi has an OS command injection flaw that lets an unauthenticated remote attacker execute operating system commands.
- **[CVE-2026-156441](/threat-intel/cve/CVE-2026-156441/)** — Quantum CatDV · CVSS 9.1
  Quantum CatDV Server does not authenticate a critical function, allowing a remote unauthenticated attacker to create an account, including an administrator account, and gain application access.
- **[CVE-2026-156442](/threat-intel/cve/CVE-2026-156442/)** — Quantum CatDV · CVSS 8.1
  Quantum CatDV Server fails to properly neutralize special elements in SQL commands, allowing a highly privileged authenticated user to affect application confidentiality and integrity over the network.
- **[CVE-2026-144980](/threat-intel/cve/CVE-2026-144980/)** — Six Apart Movable Type · CVSS 8.7
  Movable Type’s Data API list endpoints have an observable discrepancy flaw that can expose sensitive information to remote unauthenticated attackers.
- **[CVE-2026-138442](/threat-intel/cve/CVE-2026-138442/)** — ServiceNow ServiceNow AI Platform · CVSS 9.3
  ServiceNow AI Platform uses externally controlled input to select classes or code, allowing an unauthenticated remote attacker to bypass script sandbox restrictions and execute arbitrary code on an affected instance.
- **[CVE-2026-145459](/threat-intel/cve/CVE-2026-145459/)** — Apple iOS and iPadOS · CVSS 7.0
  MobileBackup in Apple iOS and iPadOS may execute arbitrary code when processing a maliciously crafted SQLite database during backup.

## New critical CVEs (15)

- **[CVE-2026-102659](/threat-intel/cve/CVE-2026-102659/)** — pheditor · CVSS 10.0
  Pheditor versions 2.0.1 and earlier do not verify the supplied current password in the forced password-change flow when the administrator password is still the default. An unauthenticated attacker can change that password and obtain an authenticated session.
- **[CVE-2026-102738](/threat-intel/cve/CVE-2026-102738/)** — ZoeyVid NPMplus · CVSS 10.0
  In NPMplus versions 2025-12-29-b1 through versions before 2026-07-23-r1, inconsistent trailing slashes in the nginx alias for the local avatar cache allow unauthenticated remote attackers to read files in its parent directory tree, potentially including JWT signing keys, the user database, and DNS provider credentials if present.
- **[CVE-2026-158912](/threat-intel/cve/CVE-2026-158912/)** — Mitel MiCollab · CVSS 10.0
  Insufficient parameter sanitization in MiCollab’s NuPoint Unified Messaging component can enable an unauthenticated attacker to inject commands and execute them in the system context.
- **[CVE-2026-158921](/threat-intel/cve/CVE-2026-158921/)** — Mitel MiCollab · CVSS 10.0
  Insufficient parameter sanitization in the Feedback Module of MiCollab Client Service can enable an unauthenticated attacker to inject commands and execute them in the system context.
- **[CVE-2026-158923](/threat-intel/cve/CVE-2026-158923/)** — Mitel MiCollab · CVSS 10.0
  Improper certificate validation in the MiCollab Client Service component can enable an unauthenticated attacker to inject commands and execute them in the system context.
- **[CVE-2026-11599](/threat-intel/cve/CVE-2026-11599/)** — Red Hat Red Hat OpenShift AI 2.25 · CVSS 9.9
  The OpenShift AI odh-model-controller processes an InferenceService URL annotation without proper validation. A user with standard edit permissions can cause the controller to send its Service Account bearer token to an attacker, enabling cluster-admin privilege escalation.
- **[CVE-2026-119015](/threat-intel/cve/CVE-2026-119015/)** — Adobe Adobe Experience Manager Forms 6.5 (OSGi) · CVSS 9.9
  A code-injection flaw in Adobe Experience Manager Forms can let a low-privileged attacker execute arbitrary code as the current user without user interaction. The issue has changed scope.
- **[CVE-2026-119016](/threat-intel/cve/CVE-2026-119016/)** — Adobe Adobe Experience Manager Forms 6.5 (OSGi) · CVSS 9.9
  Adobe Experience Manager Forms has an untrusted data deserialization vulnerability that could let a low-privileged attacker execute arbitrary code in the current user's context without user interaction.
- **[CVE-2026-121278](/threat-intel/cve/CVE-2026-121278/)** — Adobe Adobe Experience Manager 6.5 LTS · CVSS 9.9
  Adobe Experience Manager has a path traversal vulnerability that could allow a low-privileged attacker to execute arbitrary code in the current user's context without user interaction.
- **[CVE-2026-134857](/threat-intel/cve/CVE-2026-134857/)** — Red Hat Red Hat OpenShift AI 2.25 · CVSS 9.9
  In trustyai-service-operator, permissive RBAC and missing pod specification validation allow an authenticated user to escalate privileges by creating an evaluation job with arbitrary volume mounts and custom containers. This can expose sensitive data, including cluster secrets and signing keys, and enable full cluster administrator access.
- **[CVE-2026-156546](/threat-intel/cve/CVE-2026-156546/)** — Red Hat Red Hat OpenStack Services on OpenShift 18.0 · CVSS 9.9
  The OpenStack meta-operator identifies its authoritative custom resource by name alone, ignoring its namespace. An authenticated user with the standard edit or admin role in one project can create a matching resource and cause cluster-wide role bindings and admission webhook configurations to be rewritten.
- **[CVE-2026-158189](/threat-intel/cve/CVE-2026-158189/)** — Red Hat Multicluster Global Hub · CVSS 9.9
  During Multicluster Global Hub initialization, a tenant-created resource can be selected as the singleton and cause ServiceAccounts in the tenant namespace to receive broad cluster permissions. This may expose Secrets or RBAC authority and can disrupt reconciliation of an existing instance.
- **[CVE-2026-158192](/threat-intel/cve/CVE-2026-158192/)** — Red Hat Confidential Compute Attestation · CVSS 9.9
  The sandbox-router does not check whether a caller is authorized to access a sandbox. Tenants may reach another tenant’s sandbox HTTPS and GRPC services, and the default configuration does not require credentials.
- **[CVE-2026-158191](/threat-intel/cve/CVE-2026-158191/)** — Red Hat Confidential Compute Attestation · CVSS 9.9
  A tenant with namespace-scoped edit permissions can delete PeerPod resources that identify arbitrary cloud instance IDs. The operator may then terminate those VMs using the cluster’s cloud credentials, regardless of VM ownership.
- **[CVE-2026-107233](/threat-intel/cve/CVE-2026-107233/)** — Apache Software Foundation Apache Mynewt · CVSS 9.8
  Apache Mynewt's mcumgr input handling has multiple validation flaws, including unchecked CBOR nesting and string lengths, unterminated or uninitialized decoded strings, and acceptance of negative values for unsigned attributes. The shell handler can also use uninitialized arguments for requests without arguments.

## Security advisories (12)

- [zeep: XML Signature Wrapping in WS-Security signature verification](https://github.com/advisories/GHSA-26xg-pprf-xrpv) — GitHub (CVE-2026-150361)
- [domutils: Many nodes from deeply nested or wide documents cause excessive CPU use in removeSubsets()](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) — GitHub (CVE-2026-145165)
- [mcp-shell-server: Allowlisted `git` permits arbitrary command execution via unfiltered `git -c` config keys (core.fsmonitor, diff.external)](https://github.com/advisories/GHSA-56qh-7rgp-wfgr) — GitHub (CVE-2026-85735)
- [OpenAM: Groovy script sandbox escape leads to authenticated RCE](https://github.com/advisories/GHSA-5hgj-6j53-p729) — GitHub (CVE-2026-62261)
- [vm2 host Promise species handling allows sandbox escape](https://github.com/advisories/GHSA-6454-5x88-m6jw) — GitHub (CVE-2026-93606)
- [axios: Prototype-polluted unsubscribe causes an uncaught exception in fetch signal cleanup](https://github.com/advisories/GHSA-6746-99mh-37fc) — GitHub (CVE-2026-139876)
- [domutils: Nested feed items multiply media objects in getFeed()](https://github.com/advisories/GHSA-67qx-9g9r-35qr) — GitHub (CVE-2026-145164)
- [suricata-update: rule archive path traversal allows arbitrary file write](https://github.com/advisories/GHSA-6v4p-4w5x-9fp2) — GitHub (CVE-2026-63347)
- [AbstractIntegratedModule: Pickle loads Security Vulnerability in the P2P Layer](https://github.com/advisories/GHSA-cj6c-8r52-wgg4) — GitHub (CVE-2026-97386)
- [svglib: Unbounded Recursive Fragment Expansion and Exponential DoS via Internal &lt;image href="#..."> Vector References in SvgRenderer.renderNode()](https://github.com/advisories/GHSA-cmj4-5g24-pp37) — GitHub (CVE-2026-137952)
- [KeyGuard Express has cross-tenant authorization bypass in org-scoped admin tokens](https://github.com/advisories/GHSA-f3h5-h6ch-chp2) — GitHub (CVE-2026-81874)
- [OpenAM has remote code execution via XACML policy import](https://github.com/advisories/GHSA-f4gj-9m66-8rcx) — GitHub (CVE-2026-63468)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-23/) on the [Threat Intelligence Dashboard](/threat-intel/).*
