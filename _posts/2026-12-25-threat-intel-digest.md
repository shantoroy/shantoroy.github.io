---
layout: "single"
title: "Vulnerability Digest \u2013 December 25, 2026"
excerpt: "Critical vulnerabilities affect infrastructure and developer tooling, with facileManager flaws potentially exposing SSH credentials and enabling unauthorized server activation. Forgejo and Argo CD issues put repository secrets or repository contents at risk, while other reported flaws include remote code execution and SQL or command injection. No KEV additions or advisories are listed."
permalink: "/threat-intel-digest/2026-12-25/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-25/"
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

Critical vulnerabilities affect infrastructure and developer tooling, with facileManager flaws potentially exposing SSH credentials and enabling unauthorized server activation. Forgejo and Argo CD issues put repository secrets or repository contents at risk, while other reported flaws include remote code execution and SQL or command injection. No KEV additions or advisories are listed.

### Defender priorities
- Prioritize remediation of the listed critical vulnerabilities in affected products.
- Review pull-request workflow protections and access to repository secrets.
- Restrict permissions and scrutinize inputs used for server registration, deployments, and repository operations.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (15)

- **[CVE-2026-159152](/threat-intel/cve/CVE-2026-159152/)** — facileManager · CVSS 10.0
  A missing authentication check lets unauthenticated attackers retrieve stored SSH options and private keys, potentially gaining root on managed servers as fm_user.
- **[CVE-2026-159443](/threat-intel/cve/CVE-2026-159443/)** — facileManager · CVSS 10.0
  Unauthenticated SQL injection in facileManager client registration can expose password hashes and SSH private keys, and allow unapproved servers to be activated.
- **[CVE-2026-159194](/threat-intel/cve/CVE-2026-159194/)** — Forgejo · CVSS 9.9
  A pull request can use an unintended base-branch reference to trigger an attacker-supplied workflow with access to repository secrets.
- **[CVE-2026-128955](/threat-intel/cve/CVE-2026-128955/)** — Dell System Update · CVSS 9.8
  A stack-based buffer overflow in Dell System Update could let an unauthenticated remote attacker execute arbitrary code.
- **[CVE-2026-154786](/threat-intel/cve/CVE-2026-154786/)** — open-webui · CVSS 9.6
  In Open WebUI versions 0.13.0 through versions before 0.13.5, the Browser tab's terminal preview proxy can normalize a page path too late. With Tool Servers enabled, an attacker-controlled page opened by a user with access to a configured terminal server can reach non-administrative terminal API operations using the connection's credentials.
- **[CVE-2026-159562](/threat-intel/cve/CVE-2026-159562/)** — argoproj argo-cd · CVSS 9.4
  Argo CD's repo-server, and its commit-server when Source Hydrator is enabled, can follow committed symbolic links into a repository's .git directory. A user who can push to a tracked repository may overwrite Git metadata, potentially causing committed Git configuration to run arbitrary commands.
- **[CVE-2026-159564](/threat-intel/cve/CVE-2026-159564/)** — argoproj argo-cd · CVSS 9.4
  An argument injection flaw in Argo CD lets authenticated users with applications,get permission execute commands in repo-server through a Kustomize helmCharts releaseName. This can expose repository contents and credentials.
- **[CVE-2026-159640](/threat-intel/cve/CVE-2026-159640/)** — dokploy · CVSS 9.4
  Dokploy's patch command generation does not sanitize patch file paths, allowing authenticated users with service create permission to inject shell commands or use path traversal during deployment. This can lead to command execution or modification of files outside the code directory.
- **[CVE-2020-37295](/threat-intel/cve/CVE-2020-37295/)** — joeyism node-git-lib · CVSS 9.3
  node-git-lib through 1.6.0 builds a git command by concatenating the files argument in its add() function. If an attacker controls that argument, they may execute operating-system commands with the Node.js process’s privileges.
- **[CVE-2026-159138](https://nvd.nist.gov/vuln/detail/CVE-2026-159138)** — kirschbaum-development eloquent-power-joins · CVSS 9.3
  Kirschbaum-development eloquent-power-joins before 4.4.0 contains an sql injection vulnerability that allows attackers to inject SQL by supplying a crafted aggregation argument to orderByPowerJoins(). Attackers controlli…
- **[CVE-2026-159153](/threat-intel/cve/CVE-2026-159153/)** — blacklight platypush · CVSS 9.3
  Platypush before 1.4.2 has a path traversal flaw in its unauthenticated resource route that can expose files. The description notes that exposed session tokens may then enable command execution.
- **[CVE-2026-159159](/threat-intel/cve/CVE-2026-159159/)** — pb33f libopenapi-validator · CVSS 9.3
  libopenapi-validator before 0.16.3 matches escaped path segments without percent-decoding them. This can let unauthenticated requests pass validation against public operations while routers dispatch them to authenticated handlers.
- **[CVE-2026-159160](/threat-intel/cve/CVE-2026-159160/)** — pb33f libopenapi-validator · CVSS 9.3
  libopenapi-validator before 0.16.3 can treat paths with a server base-path prefix as public because prefix stripping does not respect path-segment boundaries. Requests may then reach authenticated handlers despite passing validation as public operations.
- **[CVE-2026-159174](/threat-intel/cve/CVE-2026-159174/)** — Tanq16 local-content-share · CVSS 9.3
  local-content-share through version 37 does not prevent path traversal in several file handlers. Unauthenticated remote attackers may access or modify server-accessible files outside the data directory.
- **[CVE-2026-159417](/threat-intel/cve/CVE-2026-159417/)** — convex convex-auth · CVSS 9.3
  Convex Auth before 0.0.99 mishandles authentication when creating verification codes through phone providers. An unauthenticated attacker may use a victim’s email to take over their account.

## Security advisories (0)

None in this window.

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-25/) on the [Threat Intelligence Dashboard](/threat-intel/).*
