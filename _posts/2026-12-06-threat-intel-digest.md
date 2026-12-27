---
layout: "single"
title: "Vulnerability Digest \u2013 December 6, 2026"
excerpt: "Today’s findings include critical vulnerabilities in pnpm and Enterprise-licensed LiteLLM proxies, alongside high-severity issues in Nextcloud SSO and several WordPress plugins. Reported risks include file writes or disclosure, privilege escalation, local file inclusion, and object injection. A separate node-tar advisory describes denial of service through unbounded memory allocation."
permalink: "/threat-intel-digest/2026-12-06/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-06/"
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

Today’s findings include critical vulnerabilities in pnpm and Enterprise-licensed LiteLLM proxies, alongside high-severity issues in Nextcloud SSO and several WordPress plugins. Reported risks include file writes or disclosure, privilege escalation, local file inclusion, and object injection. A separate `node-tar` advisory describes denial of service through unbounded memory allocation. No KEV additions were reported.

### Defender priorities
- Inventory affected products and prioritize checking for patched releases, including Nextcloud SSO versions before 2.1.0.
- Restrict access to Enterprise LiteLLM proxies and assess exposure of local files, environment variables, and `LITELLM_MASTER_KEY`.
- Review `node-tar` usage and assess exposure to unbounded decompression memory use.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (15)

- **[CVE-2026-145650](/threat-intel/cve/CVE-2026-145650/)** — pnpm · CVSS 10.0
  A crafted dependency manifest version can cause pnpm to write outside its store when the global virtual store is enabled. Malicious dependencies may overwrite files, including git hooks, potentially enabling code execution.
- **[CVE-2026-145672](/threat-intel/cve/CVE-2026-145672/)** — BerriAI litellm · CVSS 10.0
  Unauthenticated requests to Enterprise-licensed LiteLLM proxies can cause local files to be read and sent to an attacker-chosen URL. This can expose environment variables, the LITELLM_MASTER_KEY, and provider API keys, potentially enabling administrative access.
- **[CVE-2026-136071](/threat-intel/cve/CVE-2026-136071/)** — Tim's Solutions Tim’s Nextcloud SSO OAuth2 · CVSS 9.8
  Incorrect privilege assignment in Tim’s Nextcloud SSO OAuth2 can allow privilege escalation. Affected versions are those before 2.1.0.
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
- **[CVE-2026-141056](/threat-intel/cve/CVE-2026-141056/)** — ExpressTech Quiz And Survey Master · CVSS 9.8
  Quiz And Survey Master deserializes untrusted data, creating an object injection vulnerability.
- **[CVE-2026-142640](/threat-intel/cve/CVE-2026-142640/)** — fireplugins FireBox – WooCommerce Popup Builder, Exit Intent Popup, Email Optin & Cart Abandonment · CVSS 9.8
  The navigation-menu shortcodes insufficiently sanitize the attacker-supplied `fallback_cb` value. This can enable privilege escalation and administrator account takeover.
- **[CVE-2026-142685](/threat-intel/cve/CVE-2026-142685/)** — catchthemes Essential Widgets · CVSS 9.8
  Essential Widgets copies an attacker-supplied shortcode value into the arguments passed to `wp_tag_cloud()` without validating it. The flaw is described as enabling privilege escalation through administrator account takeover.
- **[CVE-2026-141060](/threat-intel/cve/CVE-2026-141060/)** — OnTheGoSystems WooCommerce Multilingual & Multicurrency · CVSS 9.4
  WooCommerce Multilingual & Multicurrency has a code-injection vulnerability. Affected versions are those before 5.9.2.
- **[CVE-2026-144937](/threat-intel/cve/CVE-2026-144937/)** — Tenda AC5 · CVSS 9.4
  A flaw in the AC5’s `app_set_ucloud_info_manage_en` function can cause a stack-based buffer overflow. The affected component is remotely attackable.
- **[CVE-2026-136037](/threat-intel/cve/CVE-2026-136037/)** — Evgeny Viner EvoLve · CVSS 9.3
  EvoLve is vulnerable to blind SQL injection through improper neutralization of SQL command elements. The affected version range extends through 4.3.8.
- **[CVE-2026-138480](/threat-intel/cve/CVE-2026-138480/)** — Booknetic · CVSS 9.3
  Booknetic contains a SQL injection vulnerability. It can allow attacker-controlled input to affect database queries.

## Security advisories (1)

- [node-tar: Denial of service via unbounded memory allocation bypassing maxDecompressionRatio](https://github.com/advisories/GHSA-9239-v992-p74f) — GitHub (CVE-2026-140229)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-06/) on the [Threat Intelligence Dashboard](/threat-intel/).*
