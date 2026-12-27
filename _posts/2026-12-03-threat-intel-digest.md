---
layout: "single"
title: "Vulnerability Digest \u2013 December 3, 2026"
excerpt: "The day's data shows no new CISA KEV additions, and none of the ten critical CVEs listed are flagged as known exploited. Four CVSS 10.0 flaws stand out: two stack-based buffer overflows in WatchGuard Endpoint Security's POP3 handling, an unauthenticated remote Python command execution issue in NASA's Trick Simulation Environment variable server, and an incorrect authorization flaw in Synology…"
permalink: "/threat-intel-digest/2026-12-03/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-03/"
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

The day's data shows no new CISA KEV additions, and none of the ten critical CVEs listed are flagged as known exploited. Four CVSS 10.0 flaws stand out: two stack-based buffer overflows in WatchGuard Endpoint Security's POP3 handling, an unauthenticated remote Python command execution issue in NASA's Trick Simulation Environment variable server, and an incorrect authorization flaw in Synology MailPlus Server. Authenticated code execution in IBM Langflow OSS (two CVEs at CVSS 9.9) and four SQL injection flaws in Synology Central Management System (CVSS 9.9) round out the critical set. Separately, twelve node-tar advisories describe mostly symlink containment bypasses that escape the extraction directory, along with denial-of-service issues and a PAX header newline injection that can lead to npm postinstall RCE on Windows.

### Defender priorities
- Prioritize patching WatchGuard Endpoint Security, Synology MailPlus Server, and Synology Central Management System, and restrict network access to the affected services until fixed.
- Limit access to NASA Trick's variable server and to Langflow OSS instances, since the Trick flaw needs no authentication and the Langflow flaws allow code execution by authenticated users.
- Update node-tar and review pipelines that extract untrusted archives, and treat such archives as untrusted input.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (15)

- **[CVE-2026-138716](/threat-intel/cve/CVE-2026-138716/)** — WatchGuard Endpoint Security · CVSS 10.0
  A stack-based buffer overflow in the POP3 parser of WatchGuard Endpoint Security can be triggered by a crafted POP3 RETR command from a remote unauthenticated attacker. Related unbounded-read and null-pointer dereference flaws in the same routine can cause denial of service or kernel driver crashes.
- **[CVE-2026-138718](/threat-intel/cve/CVE-2026-138718/)** — WatchGuard Endpoint Security · CVSS 10.0
  A stack-based buffer overflow in the POP3 proxy inspection driver of WatchGuard Endpoint Security can be triggered by a POP3 TOP command with overly long arguments in a monitored session. It corrupts kernel worker-thread stack memory, which can crash the system or potentially allow kernel-mode code execution.
- **[CVE-2026-141353](/threat-intel/cve/CVE-2026-141353/)** — National Aeronautics and Space Administration (NASA) Trick Simulation Environment · CVSS 10.0
  NASA Trick Simulation Environment enables its "variable server" by default with no authentication or IP allowlisting. A remote unauthenticated attacker who can connect can run arbitrary Python commands on the host as the user running the simulation.
- **[CVE-2026-13136](/threat-intel/cve/CVE-2026-13136/)** — Synology Synology MailPlus Server · CVSS 10.0
  Incorrect authorization in the remote service of Synology MailPlus Server lets remote attackers read or write arbitrary files and cause denial of service in DSM. Because it needs no special privileges per the description, it is critical (CVSS 10.0).
- **[CVE-2026-115550](/threat-intel/cve/CVE-2026-115550/)** — IBM Langflow OSS · CVSS 9.9
  IBM Langflow OSS has a code injection flaw in which an in-process sandbox can be escaped by bypassing an AST filter. A remote authenticated attacker could use this to execute arbitrary code.
- **[CVE-2026-115555](/threat-intel/cve/CVE-2026-115555/)** — IBM Langflow OSS · CVSS 9.9
  IBM Langflow OSS improperly controls code generation when importing arbitrary Python modules, allowing a remote authenticated attacker to execute arbitrary code.
- **[CVE-2026-18919](/threat-intel/cve/CVE-2026-18919/)** — Synology Central Management System · CVSS 9.9
  SQL injection in the Central Management System package for Synology DSM allows authenticated remote users to read or write arbitrary files and cause denial of service.
- **[CVE-2026-19214](/threat-intel/cve/CVE-2026-19214/)** — Synology Central Management System · CVSS 9.9
  SQL injection in the Central Management System package for Synology DSM allows authenticated remote users to read or write arbitrary files and cause denial of service.
- **[CVE-2026-19215](/threat-intel/cve/CVE-2026-19215/)** — Synology Central Management System · CVSS 9.9
  SQL injection in the Central Management System package for Synology DSM allows authenticated remote users to read or write arbitrary files and cause denial of service.
- **[CVE-2026-19216](/threat-intel/cve/CVE-2026-19216/)** — Synology Central Management System · CVSS 9.9
  SQL injection in the Central Management System package for Synology DSM allows authenticated remote users to read or write arbitrary files and cause denial of service.
- **[CVE-2026-126756](/threat-intel/cve/CVE-2026-126756/)** — webilia Listdom: AI-powered Business Directory with Classifieds Ads Listings · CVSS 9.8
  The Listdom WordPress plugin deserializes untrusted data through the unauthenticated lsd_ajax_search AJAX handler, which accepts an attacker-controlled style value without a capability check. This lets unauthenticated attackers reach unsafe deserialization logic, with a critical severity rating.
- **[CVE-2026-142005](https://nvd.nist.gov/vuln/detail/CVE-2026-142005)** — Wren Security Wren:AM · CVSS 9.8
  Wren:AM up to and including 15.3.0 deserializes the jato.clientSession request parameter of the legacy JATO user interface without restricting the classes that may be deserialized. The parameter is processed whenever a l…
- **[CVE-2026-131965](https://nvd.nist.gov/vuln/detail/CVE-2026-131965)** — Unknown ActivityPub · CVSS 9.8
  The ActivityPub WordPress plugin before 9.4.4 does not properly validate the remote media it caches when displaying comments, allowing unauthenticated users to get PHP files stored in the uploads directory, which could l…
- **[CVE-2026-136043](https://nvd.nist.gov/vuln/detail/CVE-2026-136043)** — ShopApper Mobile App for WooCommerce · CVSS 9.8
  Incorrect Privilege Assignment vulnerability in ShopApper Mobile App for WooCommerce mobile-app-for-woocommerce allows Privilege Escalation.This issue affects Mobile App for WooCommerce: from n/a through 0.5.1.
- **[CVE-2026-104695](/threat-intel/cve/CVE-2026-104695/)** — 3K Yazılım ve Bilişim Sistemleri Smart Mite Web Konsol · CVSS 9.8
  Smart Mite Web Konsol fails to properly neutralize special elements in SQL commands, allowing SQL injection. This could let attackers read or alter database contents.

## Security advisories (12)

- [node-tar: Symlink containment bypass via chained symlinks lets tar.x() create links that resolve outside the extraction directory (regression since 7.5.5)](https://github.com/advisories/GHSA-3wwj-8j6r-q339) — GitHub (CVE-2026-140250)
- [node-tar: Symlink target escapes the extraction directory through an in-archive symlink chain](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6) — GitHub (CVE-2026-140249)
- [node-tar: Nested symlink target can escape node-tar extraction root](https://github.com/advisories/GHSA-6wwr-g865-f46r) — GitHub (CVE-2026-140248)
- [node-tar crashes the process with an uncaught exception on a 4-byte zstd magic header when the Node runtime lacks native zstd](https://github.com/advisories/GHSA-72fp-85cc-g945) — GitHub (CVE-2026-140241)
- [node-tar: A small archive exhausts memory or CPU through path-reservation bookkeeping](https://github.com/advisories/GHSA-7c32-79xj-j3jp) — GitHub (CVE-2026-140240)
- [node-tar async extraction deadlocks permanently when an entry's linkpath is a hierarchical relative of its own path](https://github.com/advisories/GHSA-98v3-7xjr-fg83) — GitHub (CVE-2026-140251)
- [node-tar: Global PAX extended header injects attacker-controlled linkpath into tar.Parser entries, bypassing strict-mode validation](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv) — GitHub (CVE-2026-140239)
- [node-tar: Symlink linkpath escape check is lexical: '..' after an in-archive symlink creates symlinks outside the extraction directory](https://github.com/advisories/GHSA-gvrf-jx37-rjv5) — GitHub (CVE-2026-140247)
- [node-tar: SymbolicLink extraction escapes the extraction directory on non-Windows hosts via a backslash separator differential](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg) — GitHub (CVE-2026-140246)
- [node-tar: Symlink linkpath containment bypass via entry paths ending in '/.'](https://github.com/advisories/GHSA-jmj2-9c5q-vw73) — GitHub (CVE-2026-140245)
- [node-tar: Symlink containment bypass via nested symlink + '..' (lexical linkpath check)](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4) — GitHub (CVE-2026-140244)
- [node-tar: Newline injection in PAX extended-header records enables entry-attribute forgery (path overwrite → npm postinstall RCE on Windows)](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m) — GitHub (CVE-2026-140238)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-03/) on the [Threat Intelligence Dashboard](/threat-intel/).*
