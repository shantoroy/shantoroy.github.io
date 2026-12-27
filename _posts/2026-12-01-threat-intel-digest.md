---
layout: "single"
title: "Vulnerability Digest \u2013 December 1, 2026"
excerpt: "The day's CISA KEV additions are CVE-2026-125160 (TYPO3 CMS, CVSS 6.3), where error messages leak upload storage paths and public URLs of attacker-uploaded files, and CVE-2026-61500 (Rejetto HFS, CVSS 9.3), where a weak PRNG lets an unauthenticated attacker recover the session-cookie signing key."
permalink: "/threat-intel-digest/2026-12-01/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-01/"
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

The day's CISA KEV additions are CVE-2026-125160 (TYPO3 CMS, CVSS 6.3), where error messages leak upload storage paths and public URLs of attacker-uploaded files, and CVE-2026-61500 (Rejetto HFS, CVSS 9.3), where a weak PRNG lets an unauthenticated attacker recover the session-cookie signing key. Critical CVEs (CVSS 9.3–9.9) cluster around injection and authentication or authorization failures: command and SQL injection in LanternOps breeze, MY ERP, and Tenda CP3 Pro, unverified JWT signatures in Enclave OS Mini, and incomplete authorization checks in Red Hat OpenShift's TemplateInstance. Red Hat Enterprise Linux 10 (FreeIPA) and RHEL 7 ELS (389 Directory Server) also carry 9.8-rated flaws, and D-Link R95 and R18 devices have newly reported critical issues. Advisories additionally cover command injection, denial of service, and prototype pollution in developer tooling (cross-spawn, Vite+, React Router, Socket.IO) and guidance on defending against malicious use of agentic offensive frameworks.

### Defender priorities
- Prioritize remediation of the two KEV-listed flaws (Rejetto HFS and TYPO3 CMS), since both are known to be exploited.
- Patch or review exposure for the critical authorization and injection flaws in OpenShift, breeze (fixed in 0.115.0), FreeIPA/389 Directory Server, and the affected network devices.
- Update affected developer dependencies (cross-spawn, Vite+, React Router, Socket.IO) and review the advisory on agentic offensive frameworks.

## CISA KEV additions (2)

- **[CVE-2026-125160](/threat-intel/cve/CVE-2026-125160/)** — TYPO3 TYPO3 CMS · CVSS 6.3
  TYPO3 CMS generates error messages containing sensitive information, allowing an unauthenticated remote attacker to learn upload storage paths and the public URL of attacker-uploaded files. Under affected configurations this can enable cross-site scripting; it is listed as known exploited.
- **[CVE-2026-61500](/threat-intel/cve/CVE-2026-61500/)** — Rejetto HTTP File Server (HFS) · CVSS 9.3
  Rejetto HFS uses a cryptographically weak PRNG, letting an unauthenticated remote attacker recover the session-cookie signing key from predictable values in login responses. This allows forging an administrator session and executing arbitrary code via the server_code feature; it is listed as known exploited.

## New critical CVEs (15)

- **[CVE-2026-137180](/threat-intel/cve/CVE-2026-137180/)** — LanternOps breeze · CVSS 9.9
  Before version 0.115.0, the Breeze agent inserted raw parameter strings into saved scripts run via bash, pwsh -File, python3, or cmd /C. A principal with scripts:execute but not scripts:write could supply values interpreted as code, bypassing the agent denylist (the description is truncated in the provided data).
- **[CVE-2026-140094](/threat-intel/cve/CVE-2026-140094/)** — Red Hat Red Hat OpenShift Container Platform 4 · CVSS 9.9
  Incomplete authorization checks in openshift-apiserver's TemplateInstance mechanism let an authenticated user with standard template creation permissions (such as self-provisioner) request arbitrary group memberships, including administrative groups like system:cluster-admins. Because openshift-controller-manager trusts the request, this can lead to privilege escalation (the description is truncated in the provided data).
- **[CVE-2026-137903](/threat-intel/cve/CVE-2026-137903/)** — Yirmibeş Yazılım ve Danışmanlık MY ERP · CVSS 9.8
  MY ERP fails to properly neutralize special elements in SQL commands, resulting in SQL injection. Attackers could read or manipulate the application's database.
- **[CVE-2026-137018](/threat-intel/cve/CVE-2026-137018/)** — Privasys enclave-os-mini · CVSS 9.8
  In builds without the wasm feature, Enclave OS Mini's verify_oidc_token decoded JWT payloads without verifying their signatures, so issuer, audience and expiry checks used attacker-controlled claims. A remote unauthenticated caller could forge identity and role claims and authorize vault operations.
- **[CVE-2026-108122](/threat-intel/cve/CVE-2026-108122/)** — Red Hat Red Hat Enterprise Linux 10 · CVSS 9.8
  When NT hash generation is disabled in FreeIPA, the next password change writes a predictable all-zero ipaNTHash instead of leaving it unset, and the Samba passdb backend accepts it without validation. A remote attacker knowing a valid username can authenticate via NTLM pass-the-hash, and on AD-trust setups may impersonate privileged accounts.
- **[CVE-2026-115422](/threat-intel/cve/CVE-2026-115422/)** — Red Hat Red Hat Enterprise Linux 7 Extended Lifecycle Support · CVSS 9.8
  389 Directory Server's Virtual List View (VLV) candidate-list construction evaluates search filters without enforcing attribute access controls and exposes the candidate count in the VLV response control. A client allowed to issue VLV requests can infer protected attribute values by observing changes in contentCount, bypassing read/search permissions.
- **[CVE-2026-138392](/threat-intel/cve/CVE-2026-138392/)** — Tenda CP3 Pro · CVSS 9.4
  Tenda CP3 Pro 27.5.52.101 has a command injection flaw in the CNetApp::OnConfigNetwork function of /bin/Kylin that can be triggered remotely. It could let an attacker run unintended commands on the device.
- **[CVE-2026-138355](https://nvd.nist.gov/vuln/detail/CVE-2026-138355)** — D-Link R95 · CVSS 9.3
  A vulnerability has been found in D-Link R95 1.04B04Beta. This impacts the function SetTriggerPPPoEValidate of the file /bin/ssi of the component DHMAPI SOAP Handler. The manipulation of the argument Username leads to os…
- **[CVE-2026-138361](https://nvd.nist.gov/vuln/detail/CVE-2026-138361)** — D-Link R18 · CVSS 9.3
  A security vulnerability has been detected in D-Link R18 1.20.B01. This issue affects the function is_session_valid of the file /bin/httpd of the component DHMAPI. The manipulation of the argument API-AUTH leads to stack…
- **[CVE-2026-138362](https://nvd.nist.gov/vuln/detail/CVE-2026-138362)** — D-Link R18 A1 · CVSS 9.3
  A vulnerability was detected in D-Link R18 A1 1.20.B01. Impacted is the function GetDeviceSettings of the component httpd. The manipulation results in stack-based buffer overflow. The attack may be launched remotely. The…
- **[CVE-2026-138365](https://nvd.nist.gov/vuln/detail/CVE-2026-138365)** — D-Link R18 A1 · CVSS 9.3
  A vulnerability was found in D-Link R18 A1 1.20.B01. This affects the function is_session_valid of the file /bin/httpd. Performing a manipulation results in stack-based buffer overflow. The attack is possible to be carri…
- **[CVE-2026-138366](https://nvd.nist.gov/vuln/detail/CVE-2026-138366)** — D-Link R18 A1 · CVSS 9.3
  A vulnerability was determined in D-Link R18 A1 1.20.B01. This impacts the function GetDeviceSettings_put of the component httpd. Executing a manipulation of the argument Target can lead to stack-based buffer overflow. T…
- **[CVE-2026-138391](https://nvd.nist.gov/vuln/detail/CVE-2026-138391)** — D-Link DI-8100 · CVSS 9.3
  A vulnerability has been found in D-Link DI-8100 16.07.26A1. Affected by this issue is the function httpd_do_recv of the file /usr/sbin/jhttpd. The manipulation leads to heap-based buffer overflow. The attack may be init…
- **[CVE-2026-80278](https://nvd.nist.gov/vuln/detail/CVE-2026-80278)** — Elecq Elecq Cloud Platform (API) · CVSS 9.3
  The Bluetooth connection is secured by a secret retrieved from Elecq’s cloud platform. Due to missing authorization, this secret could be retrieved for a charging station based on its serial number. The issues were ident…
- **[CVE-2026-80279](https://nvd.nist.gov/vuln/detail/CVE-2026-80279)** — Elecq Elecq Cloud Platform (API) · CVSS 9.3
  Due to missing authorization on Elecq’s cloud platform, the PIN code of a charging station could be retrieved based on its serial number. The issues were identified through coordinated testing by ElaadNL. There is no ind…

## Security advisories (12)

- [CISA Adds Two Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/11/30/cisa-adds-two-known-exploited-vulnerabilities-catalog) — CISA (CVE-2026-125160, CVE-2026-61500)
- [Defending Against Malicious Use of Agentic Offensive Frameworks](https://www.cisa.gov/news-events/alerts/2026/11/30/defending-against-malicious-use-agentic-offensive-frameworks) — CISA
- [cross-spawn: Command injection on Windows when spawning batch files](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) — GitHub (CVE-2026-137199)
- [Socket.IO: Engine.IO DoS via unhandled upgrade error](https://github.com/advisories/GHSA-v775-f652-7rv6) — GitHub (CVE-2026-137200)
- [OpenFGA: Request timeouts can cause OpenFGA to grant unauthorized access](https://github.com/advisories/GHSA-637h-v79h-mvqf) — GitHub (CVE-2026-137181)
- [React Router: Unauthenticated denial of service via unbounded route-manifest path expansion during SSR document rendering](https://github.com/advisories/GHSA-2rq8-3rm6-2w8f) — GitHub (CVE-2026-139995)
- [React Router: Prototype Pollution via Vendored turbo-stream Deserializer](https://github.com/advisories/GHSA-qhgm-jj2j-75wj) — GitHub (CVE-2026-139996)
- [Vite+: Shell Command Injection via an Unvalidated Registry Version String](https://github.com/advisories/GHSA-p79r-mf8q-r78h) — GitHub (CVE-2026-137190)
- [Vite+: Code Execution via an Unverified Package Manager Download from a Repository-Named Registry](https://github.com/advisories/GHSA-5qr3-w62x-jmwx) — GitHub (CVE-2026-137191)
- [blakesmith/ar: Denial of service through negative archive-member size](https://github.com/advisories/GHSA-8r27-mm5g-38ww) — GitHub
- [Go Event Log: Denial of service through unknown event types](https://github.com/advisories/GHSA-q8r2-h7c5-29vp) — GitHub
- [codebase-memory-mcp: Heap buffer overflow on artifact import via int-truncated decompression capacity](https://github.com/advisories/GHSA-8xwq-xv2x-853r) — GitHub (CVE-2026-114495)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-01/) on the [Threat Intelligence Dashboard](/threat-intel/).*
