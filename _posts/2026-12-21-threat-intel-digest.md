---
layout: "single"
title: "Vulnerability Digest \u2013 December 21, 2026"
excerpt: "Today’s data lists critical vulnerabilities rated 9.8–10.0 across network-facing products, WordPress plugins, MIT krb5, and Kubernetes Cluster API Provider Azure. Several describe unauthenticated or remotely exploitable paths, including arbitrary file deletion, command injection, authentication weaknesses, and code execution."
permalink: "/threat-intel-digest/2026-12-21/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-21/"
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

Today’s data lists critical vulnerabilities rated 9.8–10.0 across network-facing products, WordPress plugins, MIT krb5, and Kubernetes Cluster API Provider Azure. Several describe unauthenticated or remotely exploitable paths, including arbitrary file deletion, command injection, authentication weaknesses, and code execution. The Kubernetes issues concern identity and secret namespace validation in multi-tenant management clusters. A separate mysql2 advisory reports SQL injection when the server uses `NO_BACKSLASH_ESCAPES`; there are no KEV additions.

### Defender priorities
- Check exposure and remediate affected products and versions.
- Review Azure cluster identity and secret namespace controls in multi-tenant clusters.
- Assess mysql2 use with `NO_BACKSLASH_ESCAPES` and apply available remediation.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (15)

- **[CVE-2026-115258](/threat-intel/cve/CVE-2026-115258/)** — Unknown Chat AI with Dispatcher · CVSS 10.0
  Chat AI with Dispatcher versions before 2.3 do not properly validate a user-supplied file path before deleting the referenced file. Unauthenticated users can delete arbitrary server files, potentially causing denial of service or site takeover; the public chat widget must be active.
- **[CVE-2026-156190](/threat-intel/cve/CVE-2026-156190/)** — Symetrix Edge Audio DSP · CVSS 10.0
  Symetrix Edge Audio DSP 1.26 has a remotely exploitable OS command injection flaw in an unknown part of arc_mix_cgi. Successful exploitation could allow commands to be injected into the system.
- **[CVE-2026-156192](/threat-intel/cve/CVE-2026-156192/)** — Symetrix Edge Audio DSP · CVSS 10.0
  Symetrix Edge Audio DSP 1.26 has an improper authentication flaw affecting IsUserAuthenticated in arc_mix_cgi/arc_web_cgi/dialer_cgi. The issue can be attacked remotely.
- **[CVE-2026-86036](/threat-intel/cve/CVE-2026-86036/)** — weechat · CVSS 10.0
  In WeeChat 4.3.0 through 4.9.3, the relay password-hash handler can report success without checking the password for the plain algorithm. An unauthenticated attacker who can reach a relay using the affected configuration can obtain an authenticated session; version 4.9.4 is patched.
- **[CVE-2026-150035](/threat-intel/cve/CVE-2026-150035/)** — Kubernetes cluster-api-provider-azure · CVSS 9.9
  Some Cluster API Provider Azure controllers convert AzureClusterIdentity objects into credentials without enforcing allowedNamespaces. In a multi-tenant management cluster, this can let users reference identities from namespaces that exclude them.
- **[CVE-2026-153060](/threat-intel/cve/CVE-2026-153060/)** — Kubernetes cluster-api-provider-azure · CVSS 9.9
  Cluster API Provider Azure does not validate that AzureClusterIdentity.spec.clientSecret references a Secret in the identity's own namespace. On management clusters where non-cluster-admin users can create or update AzureClusterIdentity objects, a tenant can reference credentials in another namespace that they cannot read, and the CAPZ controller uses those credentials to authenticate.
- **[CVE-2026-155441](/threat-intel/cve/CVE-2026-155441/)** — MIT krb5 · CVSS 9.9
  In MIT krb5 1.22.4, an authenticated attacker can cause kadmind to free an invalid pointer during a password-change request.
- **[CVE-2026-108370](/threat-intel/cve/CVE-2026-108370/)** — IBM TRIRIGA Application Platform · CVSS 9.8
  IBM TRIRIGA Application Platform versions 5.0.0 through 5.0.10 deserialize untrusted data, allowing a remote unauthenticated attacker to execute arbitrary code on the system.
- **[CVE-2026-115234](/threat-intel/cve/CVE-2026-115234/)** — Unknown User Forms · CVSS 9.8
  The User Forms WordPress plugin does not properly limit account data set during unauthenticated registration, allowing an attacker to register with the administrator role. This can lead to full site takeover.
- **[CVE-2026-115238](/threat-intel/cve/CVE-2026-115238/)** — Unknown WP Roster · CVSS 9.8
  WP Roster versions before 2.35 allow unauthenticated users to change any WordPress user's email address without authentication, capability, or ownership checks. Attackers can use the password-reset flow to take over accounts, including administrator accounts.
- **[CVE-2026-127465](/threat-intel/cve/CVE-2026-127465/)** — Oracle Corporation OpenGrok · CVSS 9.8
  An easily exploitable vulnerability in OpenGrok 1.15.0 can be reached by an unauthenticated attacker with HTTP network access. Successful attacks can take over OpenGrok and affect confidentiality, integrity, and availability.
- **[CVE-2026-128900](/threat-intel/cve/CVE-2026-128900/)** — Unknown Photo & Video Reviews for WooCommerce — PVR Media Reviews · CVSS 9.8
  The plugin does not properly validate review upload file types, allowing unauthenticated users to upload arbitrary files, including PHP files. This can lead to remote code execution.
- **[CVE-2026-155382](/threat-intel/cve/CVE-2026-155382/)** — jo-duchan tapflow · CVSS 9.8
  Tapflow versions up to and including 0.26.1 do not confine resolved static-file paths to the dashboard directory. An unauthenticated client that can reach the relay may read process-accessible files, including the database and persisted JWT secret, enabling account impersonation and token creation.
- **[CVE-2026-155756](/threat-intel/cve/CVE-2026-155756/)** — ConnectWise R1Soft Server Backup Manager; Continuity Backup · CVSS 9.8
  Predictable pseudorandom values in the agent authentication process may let an unauthenticated remote party authenticate as a trusted Backup Manager. Successful authentication may allow commands to run with the affected agent's privileges.
- **[CVE-2026-134176](/threat-intel/cve/CVE-2026-134176/)** — Apache Software Foundation Apache Roller · CVSS 9.8
  Apache Roller versions 6.1.6 through 6.1.7 have an expression-language injection in the installer page title handling. An unauthenticated attacker can run commands on a site whose setup is complete.

## Security advisories (1)

- [mysql2: SQL injection under the server's NO_BACKSLASH_ESCAPES SQL mode](https://github.com/advisories/GHSA-f763-mv98-7rv9) — GitHub (CVE-2026-139877)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-21/) on the [Threat Intelligence Dashboard](/threat-intel/).*
