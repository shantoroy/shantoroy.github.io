---
layout: "single"
title: "Vulnerability Digest \u2013 December 31, 2026"
excerpt: "Today\u2019s additions to the KEV list span HaloPSA, Trellix HX Console, VMware vCenter, and PaperCut, with several unauthenticated access or authorization flaws. Trellix HX Console has three listed issues, including an unauthenticated SSRF vulnerability rated CVSS 10.0; PaperCut issues include authentication, access-control, and file-handling weaknesses."
permalink: "/threat-intel-digest/2026-12-31/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-31/"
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

Today’s additions to the KEV list span HaloPSA, Trellix HX Console, VMware vCenter, and PaperCut, with several unauthenticated access or authorization flaws. Trellix HX Console has three listed issues, including an unauthenticated SSRF vulnerability rated CVSS 10.0; PaperCut issues include authentication, access-control, and file-handling weaknesses. Separately, critical CVEs rated 10.0 affect Mercury B360G and multiple ICP DAS U-7526M firmware API endpoints, including flaws that allow remote command execution with root privileges. Advisories also cover SQL injection, denial of service, TLS verification bypasses, template injection, and code-execution risks in software and development tooling.

### Defender priorities
- Check exposure to KEV-listed products and prioritize remediation of the unauthenticated Trellix HX Console and PaperCut issues.
- Identify Mercury B360G and U-7526M firmware assets; address the listed authorization and command-injection flaws.
- Review affected software and development-tool advisories, including TLS verification, SQL injection, and Vite+ risks.

## CISA KEV additions (9)

- **[CVE-2026-160777](/threat-intel/cve/CVE-2026-160777/)** — Halo Service Solutions HaloPSA · CVSS 9.3
  An authentication bypass in HaloPSA's /api/Tickets endpoint exposes trusted ticket-import functionality to unauthenticated attackers, who can execute SQL operations as the database login. This may enable creation of an Administrator API application, administrator password resets, and ticket deletion.
- **[CVE-2026-107101](/threat-intel/cve/CVE-2026-107101/)** — Trellix Trellix HX Console · CVSS 9.2
  Improper Host header validation in Trellix HX Console can let an unauthenticated remote attacker bypass authentication and access protected information. The flaw can be chained with CVE-2026-107105 and CVE-2026-13403.
- **[CVE-2026-107105](/threat-intel/cve/CVE-2026-107105/)** — Trellix Trellix HX Console · CVSS 9.2
  An authorization bypass in Trellix HX Console can let an unauthenticated remote attacker with network access upload arbitrary files to the security-content update directory. The flaw can be chained with CVE-2026-107101 and CVE-2026-13403.
- **[CVE-2026-13403](/threat-intel/cve/CVE-2026-13403/)** — Trellix Trellix HX Console · CVSS 10.0
  Trellix HX Console exposes an unauthenticated PDF-generation endpoint vulnerable to server-side request forgery through its code parameter. This can allow an unauthenticated user to execute arbitrary commands on the console.
- **[CVE-2026-149566](/threat-intel/cve/CVE-2026-149566/)** — Broadcom VMware vCenter · CVSS 7.2
  A command injection flaw in VMware vCenter's sendmail workflow can let an authenticated attacker with administrative privileges and network access execute arbitrary commands on vCenter.
- **[CVE-2026-160616](/threat-intel/cve/CVE-2026-160616/)** — PaperCut PaperCut NG/MF · CVSS 7.1
  Insufficient access-control granularity in a PaperCut NG/MF external API can let an authenticated nonprivileged attacker modify restricted configuration and security settings.
- **[CVE-2026-160618](/threat-intel/cve/CVE-2026-160618/)** — PaperCut NG/MF · CVSS 5.9
  A file name or path control flaw in PaperCut MF can let a privileged attacker write attacker-controlled content to locations writable by the Application Server account.
- **[CVE-2026-160619](/threat-intel/cve/CVE-2026-160619/)** — PaperCut MF · CVSS 9.2
  Under some circumstances, a PaperCut MF device integration deserializes untrusted data. An unauthenticated attacker with network access who can write a crafted file to a sensitive location can execute code with application-server privileges.
- **[CVE-2026-94182](/threat-intel/cve/CVE-2026-94182/)** — PaperCut PaperCut NG/MF · CVSS 9.3
  A weakness in PaperCut NG/MF Release Station XML-RPC authentication can let an unauthenticated remote attacker obtain a valid authentication token. The token can provide access to protected application functionality.

## New critical CVEs (15)

- **[CVE-2026-161581](/threat-intel/cve/CVE-2026-161581/)** — Mercury B360G · CVSS 10.0
  Incorrect authorization in the password-handling function of the Mercury B360G Dms Web Management Daemon can be remotely exploited.
- **[CVE-2026-128801](/threat-intel/cve/CVE-2026-128801/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The Tools API endpoint in U-7526M firmware before 16.0.3.0 is vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128802](/threat-intel/cve/CVE-2026-128802/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The Ping function API endpoint in U-7526M firmware before 16.0.3.0 is vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128803](/threat-intel/cve/CVE-2026-128803/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The SetHostname function API endpoint in U-7526M firmware before 16.0.3.0 is vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128804](/threat-intel/cve/CVE-2026-128804/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The SetTime function API endpoint in U-7526M firmware before 16.0.3.0 is vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128805](/threat-intel/cve/CVE-2026-128805/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The TestEmail function API endpoint in U-7526M firmware before 16.0.3.0 is vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128806](/threat-intel/cve/CVE-2026-128806/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The TestTelegram API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128807](/threat-intel/cve/CVE-2026-128807/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The SetAIEnable API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128808](/threat-intel/cve/CVE-2026-128808/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The VariableInformation API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128809](/threat-intel/cve/CVE-2026-128809/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The file operation API endpoints have an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128810](/threat-intel/cve/CVE-2026-128810/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The archive operation API endpoints in U-7526M firmware before 16.0.3.0 are vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128811](/threat-intel/cve/CVE-2026-128811/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The Curl API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128812](/threat-intel/cve/CVE-2026-128812/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The MqttConnectionTest API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128813](/threat-intel/cve/CVE-2026-128813/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The GenerateHttpsCertificate API endpoint has an OS command injection flaw. Remote attackers can execute arbitrary commands with root privileges.
- **[CVE-2026-128814](/threat-intel/cve/CVE-2026-128814/)** — ICP DAS Co., Ltd. U-7526M firmware · CVSS 10.0
  The ReadRuntimeData and WriteRuntimeData function API endpoints in U-7526M firmware before 16.0.3.0 are vulnerable to OS command injection. Remote attackers can execute arbitrary commands with root privileges.

## Security advisories (12)

- [Cube: SQL Injection in the Athena driver via a specially crafted request](https://github.com/advisories/GHSA-2292-gf72-4xc6) — GitHub (CVE-2026-161196)
- [Forge: Denial of service via long host names in X.509 name constraint checks](https://github.com/advisories/GHSA-54mv-5qqw-jjmg) — GitHub (CVE-2026-161287)
- [Forge: Denial of service via many signature checks in certificate chain verification](https://github.com/advisories/GHSA-6jp5-wpxx-g65c) — GitHub (CVE-2026-159083)
- [Forge: TLS certificate verification bypass when replies are processed synchronously](https://github.com/advisories/GHSA-7v6x-962f-pq9p) — GitHub (CVE-2026-161286)
- [HTML Minifier: Denial of service through quadratic processing time on crafted input](https://github.com/advisories/GHSA-8hjf-fpv2-qp3w) — GitHub (CVE-2026-162110)
- [Vite+: Repository .npmrc can plant a shared pnpm binary that the global shim and other projects later execute](https://github.com/advisories/GHSA-ff83-cvp9-h5h3) — GitHub (CVE-2026-162142)
- [HTML Minifier: Template injection through escaped template delimiters that minification decodes](https://github.com/advisories/GHSA-fqqw-8w82-9whr) — GitHub (CVE-2026-162103)
- [Scala.js: java.util.UUID.randomUUID() uses an insecure PRNG](https://github.com/advisories/GHSA-j2f9-w8wh-9ww4) — GitHub (CVE-2022-28355)
- [Cube: SQL Injection in the Pinot, Dremio and JDBC drivers via a specially crafted request](https://github.com/advisories/GHSA-q3h3-j3ww-q67p) — GitHub (CVE-2026-161198)
- [AVideo has an incomplete fix for CVE-2026-45578: `execAsync()` re-wrapping in `sh -c "…"`](https://github.com/advisories/GHSA-rc5x-vh5v-473f) — GitHub (CVE-2026-64625)
- [Forge: TLS server certificate verification bypass via sessions of other hosts](https://github.com/advisories/GHSA-wh4r-fjr5-fj52) — GitHub (CVE-2026-161284)
- [Vite+: Code execution via project registry settings forwarded by npm](https://github.com/advisories/GHSA-wjh6-3hx9-jchm) — GitHub (CVE-2026-162118)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-31/) on the [Threat Intelligence Dashboard](/threat-intel/).*
