---
layout: "single"
title: "Vulnerability Digest \u2013 December 20, 2026"
excerpt: "The main reported issue is CVE-2026-152009 in Budibase, rated CVSS 9.4. An authenticated builder who can install a datasource plugin can cause its code to run in the main server process with that process’s privileges. The CVE is not listed as KEV, and no KEV additions or separate advisories were reported."
permalink: "/threat-intel-digest/2026-12-20/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-20/"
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

The main reported issue is CVE-2026-152009 in Budibase, rated CVSS 9.4. An authenticated builder who can install a datasource plugin can cause its code to run in the main server process with that process’s privileges. The CVE is not listed as KEV, and no KEV additions or separate advisories were reported.

### Defender priorities
- Identify Budibase deployments and assess exposure to CVE-2026-152009.
- Restrict datasource-plugin installation to trusted builders.
- Review installed datasource plugins and who can install them.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (1)

- **[CVE-2026-152009](/threat-intel/cve/CVE-2026-152009/)** — budibase · CVSS 9.4
  An authenticated builder who can install a datasource plugin can cause its code to run in Budibase's main server process. This can grant the plugin the server process's privileges, which may be root in the default container.

## Security advisories (0)

None in this window.

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-20/) on the [Threat Intelligence Dashboard](/threat-intel/).*
