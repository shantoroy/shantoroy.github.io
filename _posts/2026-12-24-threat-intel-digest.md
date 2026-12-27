---
layout: "single"
title: "Vulnerability Digest \u2013 December 24, 2026"
excerpt: "Today’s advisories highlight unauthenticated command injection and access-control flaws across Movable Type, Quantum CatDV, Mitel MiCollab, facileManager, and other products. Four Movable Type and Quantum CatDV issues were added to the Known Exploited Vulnerabilities catalog; additional critical disclosures include several CVSS 10.0 flaws."
permalink: "/threat-intel-digest/2026-12-24/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-24/"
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

Today’s advisories highlight unauthenticated command injection and access-control flaws across Movable Type, Quantum CatDV, Mitel MiCollab, facileManager, and other products. Four Movable Type and Quantum CatDV issues were added to the Known Exploited Vulnerabilities catalog; additional critical disclosures include several CVSS 10.0 flaws. Other risks include exposure of SSH keys, repository-secret access through a pull-request workflow, and code execution through unsafe model deserialization or dangerous file uploads.

### Defender priorities
- Prioritize remediation of the newly cataloged KEVs and critical unauthenticated vulnerabilities.
- Protect and review SSH private keys, stored credentials, and repository secrets where affected products are used.
- Review Forgejo pull-request workflow references and restrict untrusted model configurations and file uploads.

## CISA KEV additions (4)

- **[CVE-2026-125615](/threat-intel/cve/CVE-2026-125615/)** — Six Apart Movable Type · CVSS 9.3
  Movable Type’s mt-wizard.cgi has an OS command injection flaw that lets an unauthenticated remote attacker execute operating system commands.
- **[CVE-2026-144980](/threat-intel/cve/CVE-2026-144980/)** — Six Apart Movable Type · CVSS 8.7
  Movable Type’s Data API list endpoints have an observable discrepancy flaw that can expose sensitive information to remote unauthenticated attackers.
- **[CVE-2026-156441](/threat-intel/cve/CVE-2026-156441/)** — Quantum CatDV · CVSS 9.1
  Quantum CatDV Server does not authenticate a critical function, allowing a remote unauthenticated attacker to create an account, including an administrator account, and gain application access.
- **[CVE-2026-156442](/threat-intel/cve/CVE-2026-156442/)** — Quantum CatDV · CVSS 8.1
  Quantum CatDV Server fails to properly neutralize special elements in SQL commands, allowing a highly privileged authenticated user to affect application confidentiality and integrity over the network.

## New critical CVEs (15)

- **[CVE-2026-158912](/threat-intel/cve/CVE-2026-158912/)** — Mitel MiCollab · CVSS 10.0
  Insufficient parameter sanitization in MiCollab’s NuPoint Unified Messaging component can enable an unauthenticated attacker to inject commands and execute them in the system context.
- **[CVE-2026-158921](/threat-intel/cve/CVE-2026-158921/)** — Mitel MiCollab · CVSS 10.0
  Insufficient parameter sanitization in the Feedback Module of MiCollab Client Service can enable an unauthenticated attacker to inject commands and execute them in the system context.
- **[CVE-2026-158923](/threat-intel/cve/CVE-2026-158923/)** — Mitel MiCollab · CVSS 10.0
  Improper certificate validation in the MiCollab Client Service component can enable an unauthenticated attacker to inject commands and execute them in the system context.
- **[CVE-2026-159152](/threat-intel/cve/CVE-2026-159152/)** — facileManager · CVSS 10.0
  A missing authentication check lets unauthenticated attackers retrieve stored SSH options and private keys, potentially gaining root on managed servers as fm_user.
- **[CVE-2026-159443](/threat-intel/cve/CVE-2026-159443/)** — facileManager · CVSS 10.0
  Unauthenticated SQL injection in facileManager client registration can expose password hashes and SSH private keys, and allow unapproved servers to be activated.
- **[CVE-2026-158191](/threat-intel/cve/CVE-2026-158191/)** — Red Hat Confidential Compute Attestation · CVSS 9.9
  A tenant with namespace-scoped edit permissions can delete PeerPod resources that identify arbitrary cloud instance IDs. The operator may then terminate those VMs using the cluster’s cloud credentials, regardless of VM ownership.
- **[CVE-2026-159194](/threat-intel/cve/CVE-2026-159194/)** — Forgejo · CVSS 9.9
  A pull request can use an unintended base-branch reference to trigger an attacker-supplied workflow with access to repository secrets.
- **[CVE-2026-125351](/threat-intel/cve/CVE-2026-125351/)** — IBM Verify Identity Access · CVSS 9.8
  Improper neutralization of special elements in a template engine could allow a remote unauthenticated attacker to execute arbitrary system commands.
- **[CVE-2026-133008](/threat-intel/cve/CVE-2026-133008/)** — Yordam Bilişim Teknoloji Dan. Eğit. ve Elekt. Sist. San. Tic. A.Ş. Yordam Medya Arşiv Yönetim Otomasyonu · CVSS 9.8
  Yordam Medya Arşiv Yönetim Otomasyonu allows unrestricted uploads of dangerous file types, including web shells. This issue affects versions before 2.1.3.
- **[CVE-2026-14284](/threat-intel/cve/CVE-2026-14284/)** — keras-team keras-team/keras · CVSS 9.8
  Unsafe deserialization of attacker-controlled Keras configurations can execute Python bytecode when building a model graph. This can allow arbitrary code execution.
- **[CVE-2026-158924](/threat-intel/cve/CVE-2026-158924/)** — Mitel MiCollab · CVSS 9.8
  Insufficient parameter sanitization in MiCollab’s Audio, Web, and Video Conferencing component allows an unauthenticated attacker to inject commands. Successful exploitation could execute arbitrary commands and potentially give the attacker control of the system.
- **[CVE-2026-17205](/threat-intel/cve/CVE-2026-17205/)** — IBM Security Verify Access · CVSS 9.8
  Improper authentication and certificate validation in the listed IBM appliances could let a remote attacker bypass authentication.
- **[CVE-2026-19235](/threat-intel/cve/CVE-2026-19235/)** — Mysoft Dijital Dönüşüm A.Ş. Kargo CRM · CVSS 9.8
  Kargo CRM does not properly neutralize special elements in SQL commands, allowing SQL injection. This can expose or affect data handled by the application.
- **[CVE-2026-128955](/threat-intel/cve/CVE-2026-128955/)** — Dell System Update · CVSS 9.8
  A stack-based buffer overflow in Dell System Update could let an unauthenticated remote attacker execute arbitrary code.
- **[CVE-2026-154786](/threat-intel/cve/CVE-2026-154786/)** — open-webui · CVSS 9.6
  In Open WebUI versions 0.13.0 through versions before 0.13.5, the Browser tab's terminal preview proxy can normalize a page path too late. With Tool Servers enabled, an attacker-controlled page opened by a user with access to a configured terminal server can reach non-administrative terminal API operations using the connection's credentials.

## Security advisories (2)

- [CISA Adds Four Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/23/cisa-adds-four-known-exploited-vulnerabilities-catalog) — CISA (CVE-2026-125615, CVE-2026-144980, CVE-2026-156441)
- [WsgiDAV: Intermediate-symlink escape bypasses FilesystemProvider containment](https://github.com/advisories/GHSA-wm65-64rq-rh8r) — GitHub (CVE-2026-55560)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-24/) on the [Threat Intelligence Dashboard](/threat-intel/).*
