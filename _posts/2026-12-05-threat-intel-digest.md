---
layout: "single"
title: "Vulnerability Digest \u2013 December 5, 2026"
excerpt: "Three newly listed KEVs affect Azure API Management and PingIDM, with authorization and permission flaws that can enable privilege escalation or script execution. The critical-CVE list spans authorization, deserialization, SQL construction, path traversal, remote command execution, and device backdoors or hard-coded credentials."
permalink: "/threat-intel-digest/2026-12-05/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-05/"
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

Three newly listed KEVs affect Azure API Management and PingIDM, with authorization and permission flaws that can enable privilege escalation or script execution. The critical-CVE list spans authorization, deserialization, SQL construction, path traversal, remote command execution, and device backdoors or hard-coded credentials. Advisories also highlight denial-of-service and memory-exhaustion risks, alongside authorization bypasses and prototype pollution.

### Defender priorities
- Prioritize review and remediation of the three KEV-listed vulnerabilities in Azure API Management and PingIDM.
- Check for affected versions of the listed critical products; apply available fixes or limit exposure.
- Review dependencies and services named in the advisories for DoS, memory-exhaustion, and authorization risks.

## CISA KEV additions (3)

- **[CVE-2026-139934](/threat-intel/cve/CVE-2026-139934/)** — Microsoft Azure API Management (APIM) · CVSS 9.8
  Incorrect authorization in Azure API Management can allow an unauthorized network attacker to elevate privileges.
- **[CVE-2026-80325](/threat-intel/cve/CVE-2026-80325/)** — Ping Identity PingIDM · CVSS 9.3
  PingIDM assigns incorrect permissions to a critical resource, allowing an authenticated user to execute arbitrary scripts on the IDM server through policy object validation. This could give the user unauthorized control over the application.
- **[CVE-2026-80326](/threat-intel/cve/CVE-2026-80326/)** — Ping Identity PingIDM · CVSS 9.3
  PingIDM does not properly preserve permissions when copying managed objects, allowing a lower-privileged user to bypass field-level access controls. This could enable privilege escalation or unauthorized control over the application.

## New critical CVEs (15)

- **[CVE-2026-130609](/threat-intel/cve/CVE-2026-130609/)** — DİA Yazılım Sanayi ve Ticaret A.Ş. DİA ERP · CVSS 10.0
  DİA ERP has a deserialization of untrusted data vulnerability that allows Cross Frame Scripting (XFS). The issue affects versions before the specified revision.
- **[CVE-2026-133300](/threat-intel/cve/CVE-2026-133300/)** — Microsoft Azure Center for SAP Solutions · CVSS 10.0
  Incorrect authorization in Azure Center for SAP Solutions can allow an unauthorized network attacker to execute code.
- **[CVE-2026-45262](/threat-intel/cve/CVE-2026-45262/)** — NeoRazorX facturascripts · CVSS 9.9
  Before version 2026.2, FacturaScripts may pass raw API filter keys into SQL construction, and column names containing parentheses are exempted from identifier escaping. This can expose API filtering to SQL injection.
- **[CVE-2026-77526](/threat-intel/cve/CVE-2026-77526/)** — NeoRazorX facturascripts · CVSS 9.9
  FacturaScripts concatenates an upload destination with an unsanitized client-supplied filename without normalizing the resulting path. An authenticated user can use path traversal segments in the filename to write uploaded content outside the intended destination.
- **[CVE-2026-105103](/threat-intel/cve/CVE-2026-105103/)** — Elinktek UZ801 4G LTE USB Dongle · CVSS 9.8
  The specified UZ801 firmware and earlier contain a backdoor that enables persistent remote control through a command-and-control server and sends device telemetry, including identifiers, every 24 hours.
- **[CVE-2026-105104](/threat-intel/cve/CVE-2026-105104/)** — Elinktek UZ801 4G LTE USB Dongle · CVSS 9.8
  The Elinktek UZ801 firmware uses hard-coded passwords shared across devices for administrative and other functions, and users cannot change them. An attacker who obtains the credentials can gain administrative access to affected devices.
- **[CVE-2026-121827](/threat-intel/cve/CVE-2026-121827/)** — Zohocorp Applications Manager · CVSS 9.8
  ManageEngine Applications Manager versions 182800 and below have a remote command execution vulnerability in the management socket.
- **[CVE-2026-142640](/threat-intel/cve/CVE-2026-142640/)** — fireplugins FireBox – WooCommerce Popup Builder, Exit Intent Popup, Email Optin & Cart Abandonment · CVSS 9.8
  The navigation-menu shortcodes insufficiently sanitize the attacker-supplied `fallback_cb` value. This can enable privilege escalation and administrator account takeover.
- **[CVE-2026-142685](/threat-intel/cve/CVE-2026-142685/)** — catchthemes Essential Widgets · CVSS 9.8
  Essential Widgets copies an attacker-supplied shortcode value into the arguments passed to `wp_tag_cloud()` without validating it. The flaw is described as enabling privilege escalation through administrator account takeover.
- **[CVE-2026-138520](/threat-intel/cve/CVE-2026-138520/)** — e4jvikwp VikBooking Hotel Booking Engine & PMS · CVSS 9.8
  VikBooking has a PHP file inclusion vulnerability caused by improper control of filenames used in include or require statements. This may allow local file inclusion.
- **[CVE-2026-138540](/threat-intel/cve/CVE-2026-138540/)** — Gravity Wiz GP Populate Anything · CVSS 9.8
  GP Populate Anything deserializes untrusted data, allowing object injection. This can compromise installations running affected versions.
- **[CVE-2026-140992](/threat-intel/cve/CVE-2026-140992/)** — ThemeREX Flexify · CVSS 9.8
  Flexify deserializes untrusted data, creating an object injection vulnerability.
- **[CVE-2026-141047](/threat-intel/cve/CVE-2026-141047/)** — Tribulant Software Newsletters · CVSS 9.8
  Newsletters deserializes untrusted data, creating an object injection vulnerability.
- **[CVE-2026-141050](/threat-intel/cve/CVE-2026-141050/)** — Tangible Inc. Loops & Logic · CVSS 9.8
  Loops & Logic has a PHP file inclusion vulnerability caused by improper control of filenames used in include or require statements. This may allow local file inclusion.
- **[CVE-2026-136071](/threat-intel/cve/CVE-2026-136071/)** — Tim's Solutions Tim’s Nextcloud SSO OAuth2 · CVSS 9.8
  Incorrect privilege assignment in Tim’s Nextcloud SSO OAuth2 can allow privilege escalation. Affected versions are those before 2.1.0.

## Security advisories (12)

- [Fulgur is vulnerable to denial of service via unbounded CSS counters() expansion](https://github.com/advisories/GHSA-395p-pj7r-jm42) — GitHub (CVE-2026-68538)
- [Istio: istiod crash (DoS) when a ServiceEntry claims an IP-addressed waypoint's address](https://github.com/advisories/GHSA-7p2q-4xvg-vxc6) — GitHub (CVE-2026-144420)
- [Laravel: Numeric validation can exhaust resources via extreme exponent input](https://github.com/advisories/GHSA-c25c-x5r7-2v5m) — GitHub (CVE-2026-142610)
- [Socket.IO: Engine.IO DoS via memory exhaustion](https://github.com/advisories/GHSA-c8pq-854x-25q2) — GitHub (CVE-2026-144306)
- [PDM: A project pdm.toml can still set cache_dir, which brings back project-controlled plugin code at pdm startup](https://github.com/advisories/GHSA-fv38-chg5-6pg2) — GitHub (CVE-2026-141547)
- [cross-spawn: Argument injection on Windows via backslashes before a double quote](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) — GitHub (CVE-2026-137198)
- [Vue I18n: Prototype Pollution via the `locale` argument of `mergeLocaleMessage`, `mergeDateTimeFormat` and `mergeNumberFormat`](https://github.com/advisories/GHSA-mp7h-j8pr-w35w) — GitHub (CVE-2026-144409)
- [websocket-driver: Server crash triggered by client sending message data in the same TCP chunk as request headers](https://github.com/advisories/GHSA-mxfr-rg9v-vp3c) — GitHub (CVE-2026-144303)
- [websocket-driver: Memory exhaustion triggered by client continuing to send message data after the server sent a Close frame](https://github.com/advisories/GHSA-pgmr-8h6h-x8vv) — GitHub (CVE-2026-144302)
- [websocket-driver: Excessive memory use caused by draft-75/76 buffering](https://github.com/advisories/GHSA-q3c8-h5pg-2836) — GitHub (CVE-2026-144293)
- [Istio: Ambient mode mTLS bypass via PeerAuthentication bug](https://github.com/advisories/GHSA-rr2c-p22p-6r9r) — GitHub (CVE-2026-145364)
- [Algernon: Authorization bypass on case-insensitive filesystems](https://github.com/advisories/GHSA-vm84-8c4p-64hx) — GitHub (CVE-2026-68548)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-05/) on the [Threat Intelligence Dashboard](/threat-intel/).*
