---
layout: "single"
title: "Vulnerability Digest \u2013 December 2, 2026"
excerpt: "No KEV additions were recorded today, but ten critical CVEs (CVSS 9.8–10.0) were reported, none flagged as known exploited. HPE Networking Central On-Premises dominates, with five flaws covering hard-coded credentials, privilege escalation, command injection and insecure deserialization."
permalink: "/threat-intel-digest/2026-12-02/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-02/"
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

No KEV additions were recorded today, but ten critical CVEs (CVSS 9.8–10.0) were reported, none flagged as known exploited. HPE Networking Central On-Premises dominates, with five flaws covering hard-coded credentials, privilege escalation, command injection and insecure deserialization. Other critical issues include hard-coded credentials in a Mettler-Toledo pH meter line, code injection in Google Gemini CLI's triage workflows and the run-gemini-cli GitHub Action, and an Android hostapd out-of-bounds write. Advisories also cover injection, deserialization and denial-of-service flaws in developer tooling and libraries such as Vite+, React Router, cross-spawn and Socket.IO, plus an OpenFGA issue where request timeouts can cause unauthorized access.

### Defender priorities

- Restrict network access to HPE Networking Central On-Premises appliances and prioritize remediation of the five CVE-2026-137285 to CVE-2026-137289 flaws.
- Review use of Google Gemini CLI and run-gemini-cli GitHub Action workflows that process GitHub issue input, and check OpenShift TemplateInstance permissions (self-provisioner) for CVE-2026-140094.
- Triage affected dependencies (React Router, Vite+, cross-spawn, Socket.IO, OpenFGA, WP Remote Users Sync) and replace or isolate devices with exposed hard-coded credentials.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (15)

- **[CVE-2026-137285](/threat-intel/cve/CVE-2026-137285/)** — Hewlett Packard Enterprise (HPE) Central On-Premises (COP) · CVSS 10.0
  HPE Networking Central On-Premises contains hard-coded credentials that allow SSH login to the appliance without authentication. An attacker with network access could gain full administrative control.
- **[CVE-2026-137286](/threat-intel/cve/CVE-2026-137286/)** — Hewlett Packard Enterprise (HPE) Central On-Premises (COP) · CVSS 10.0
  HPE Networking Central On-Premises uses hard-coded credentials, which could let an unauthenticated remote attacker read or modify sensitive information on the system.
- **[CVE-2026-85259](/threat-intel/cve/CVE-2026-85259/)** — Google Gemini CLI · CVSS 10.0
  A code injection flaw in the automated triage workflows of Google Gemini CLI and the run-gemini-cli GitHub Action lets crafted GitHub issue inputs drive command execution or file reads. It requires no authentication and is remotely exploitable, so it can expose CI runners and secrets.
- **[CVE-2026-140094](/threat-intel/cve/CVE-2026-140094/)** — Red Hat Red Hat OpenShift Container Platform 4 · CVSS 9.9
  Incomplete authorization checks in openshift-apiserver's TemplateInstance mechanism let an authenticated user with standard template creation permissions (such as self-provisioner) request arbitrary group memberships, including administrative groups like system:cluster-admins. Because openshift-controller-manager trusts the request, this can lead to privilege escalation (the description is truncated in the provided data).
- **[CVE-2026-137287](/threat-intel/cve/CVE-2026-137287/)** — Hewlett Packard Enterprise (HPE) Central On-Premises (COP) · CVSS 9.9
  HPE Networking Central On-Premises has a privilege escalation flaw in its API layer. A low-privileged authenticated remote attacker could gain administrative access to the system.
- **[CVE-2026-137288](/threat-intel/cve/CVE-2026-137288/)** — Hewlett Packard Enterprise (HPE) Central On-Premises (COP) · CVSS 9.9
  HPE Networking Central On-Premises has command injection flaws that let a low-privileged authenticated attacker with network access reach an internal service. They could view and modify its data and disrupt the service.
- **[CVE-2026-124997](/threat-intel/cve/CVE-2026-124997/)** — frogerme WP Remote Users Sync · CVSS 9.8
  The WP Remote Users Sync plugin's Password sync handler finds the target user only by login name and sets the peer-supplied password without identity verification or role checks. This allows account takeover and privilege escalation.
- **[CVE-2026-129107](/threat-intel/cve/CVE-2026-129107/)** — Mettler-Toledo SevenExcellence pH meter line · CVSS 9.8
  Hard-coded credentials can be obtained from exported device data by an unauthenticated remote attacker, who can then use them to gain administrative access to the device.
- **[CVE-2026-137289](https://nvd.nist.gov/vuln/detail/CVE-2026-137289)** — Hewlett Packard Enterprise (HPE) Central On-Premises (COP) · CVSS 9.8
  Insecure deserialization vulnerabilities in an API endpoint of HPE Networking Central On-Premises (COP) allow an unauthenticated attacker to circumvent existing authentication controls. Successful exploitation of these v…
- **[CVE-2026-49929](https://nvd.nist.gov/vuln/detail/CVE-2026-49929)** — Google Android · CVSS 9.8
  In hostapd_process_ml_assoc_req of ieee802_11_eht.c, there is a possible out-of-bounds write due to an incorrect bounds check. This could lead to remote escalation of privilege with no additional execution privileges nee…
- **[CVE-2026-58831](/threat-intel/cve/CVE-2026-58831/)** — Google Android · CVSS 9.8
  Android contains a use-after-free in multiple locations caused by a logic error. It can lead to remote privilege escalation with no extra privileges and no user interaction.
- **[CVE-2026-58888](/threat-intel/cve/CVE-2026-58888/)** — Google Android · CVSS 9.8
  A use-after-free caused by a logic error in wpa_bss_update (bss.c) on Android. It can lead to remote privilege escalation with no extra privileges and no user interaction.
- **[CVE-2026-58896](/threat-intel/cve/CVE-2026-58896/)** — Google Android · CVSS 9.8
  A logic error in multiprecision_fast_mod_P256 (p_256_multprecision.cc) in Android allows a permission bypass. A remote attacker could escalate privileges without user interaction or extra execution privileges.
- **[CVE-2026-58897](https://nvd.nist.gov/vuln/detail/CVE-2026-58897)** — Google Android · CVSS 9.8
  In multiple locations, there is a possible permission bypass due to a logic error in the code. This could lead to remote escalation of privilege with no additional execution privileges needed. User interaction is not nee…
- **[CVE-2026-58982](/threat-intel/cve/CVE-2026-58982/)** — Google Android · CVSS 9.8
  A logic error in isEapOnlySafeMethod in EapSessionConfig.java in Android allows a permission bypass. A remote attacker could escalate privileges without user interaction or extra execution privileges.

## Security advisories (12)

- [React Router: Unauthenticated denial of service via unbounded route-manifest path expansion during SSR document rendering](https://github.com/advisories/GHSA-2rq8-3rm6-2w8f) — GitHub (CVE-2026-139995)
- [Vite+: Code Execution via an Unverified Package Manager Download from a Repository-Named Registry](https://github.com/advisories/GHSA-5qr3-w62x-jmwx) — GitHub (CVE-2026-137191)
- [OpenFGA: Request timeouts can cause OpenFGA to grant unauthorized access](https://github.com/advisories/GHSA-637h-v79h-mvqf) — GitHub (CVE-2026-137181)
- [blakesmith/ar: Denial of service through negative archive-member size](https://github.com/advisories/GHSA-8r27-mm5g-38ww) — GitHub
- [codebase-memory-mcp: Heap buffer overflow on artifact import via int-truncated decompression capacity](https://github.com/advisories/GHSA-8xwq-xv2x-853r) — GitHub (CVE-2026-114495)
- [cross-spawn: Command injection on Windows when spawning batch files](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) — GitHub (CVE-2026-137199)
- [Vite+: Shell Command Injection via an Unvalidated Registry Version String](https://github.com/advisories/GHSA-p79r-mf8q-r78h) — GitHub (CVE-2026-137190)
- [Go Event Log: Denial of service through unknown event types](https://github.com/advisories/GHSA-q8r2-h7c5-29vp) — GitHub
- [React Router: Prototype Pollution via Vendored turbo-stream Deserializer](https://github.com/advisories/GHSA-qhgm-jj2j-75wj) — GitHub (CVE-2026-139996)
- [Socket.IO: Engine.IO DoS via unhandled upgrade error](https://github.com/advisories/GHSA-v775-f652-7rv6) — GitHub (CVE-2026-137200)
- [codebase-memory-mcp: Stack out-of-bounds write in query_graph via a RETURN or WITH clause with more than 32 items](https://github.com/advisories/GHSA-vpgh-g3jg-ggx9) — GitHub (CVE-2026-114494)
- [Nextgen Healthcare Mirth Connect](https://www.cisa.gov/news-events/ics-medical-advisories/icsma-26-335-01) — CISA (CVE-2026-128050, CVE-2026-128061, CVE-2026-128062)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-02/) on the [Threat Intelligence Dashboard](/threat-intel/).*
