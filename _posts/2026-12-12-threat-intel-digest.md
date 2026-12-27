---
layout: "single"
title: "Vulnerability Digest \u2013 December 12, 2026"
excerpt: "Today’s findings include a Vite code-injection flaw added to the KEV list, with unauthenticated remote code execution possible. Several critical-severity CVEs affect HestiaCP and PostgreSQL Anonymizer, alongside issues in identity, device-management, and booking software."
permalink: "/threat-intel-digest/2026-12-12/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-12/"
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

Today’s findings include a Vite code-injection flaw added to the KEV list, with unauthenticated remote code execution possible. Several critical-severity CVEs affect HestiaCP and PostgreSQL Anonymizer, alongside issues in identity, device-management, and booking software. The advisories also flag command execution, file-write and verification weaknesses, denial-of-service risks, and possible API-key exposure.

### Defender priorities
- Prioritize remediation of Vite CVE-2026-140097.
- Check affected product versions and address the listed critical CVEs.
- Review exposure to advisory issues involving command execution, file writes, denial of service, and API-key handling.

## CISA KEV additions (1)

- **[CVE-2026-140097](/threat-intel/cve/CVE-2026-140097/)** — Vite · CVSS 9.1
  Vite improperly escapes output, allowing an unauthenticated remote attacker to inject code through crafted module identifiers. Successful exploitation can result in arbitrary code execution.

## New critical CVEs (15)

- **[CVE-2026-125938](/threat-intel/cve/CVE-2026-125938/)** — Sungrow Logger1000A · CVSS 9.9
  Logger1000A password recovery uses hardcoded cryptographic material and predictable inputs. Someone with device-specific information may be able to create valid reset credentials and access privileged accounts.
- **[CVE-2026-136494](/threat-intel/cve/CVE-2026-136494/)** — DALIBO PostgreSQL Anonymizer · CVSS 9.9
  PostgreSQL Anonymizer's public SECURITY DEFINER pseudonymization functions cast a caller-controlled polymorphic seed to text while running with the installing superuser's privileges. A login role can use this behavior to execute arbitrary code with those privileges.
- **[CVE-2026-136498](/threat-intel/cve/CVE-2026-136498/)** — DALIBO PostgreSQL Anonymizer · CVSS 9.9
  PostgreSQL Anonymizer's public SECURITY DEFINER functions use unqualified type casts, which can resolve through the session's temporary schema even with an empty search path. This exposes privileged function operations to objects in that schema.
- **[CVE-2026-137009](/threat-intel/cve/CVE-2026-137009/)** — hestiacp · CVSS 9.9
  From versions 1.9.0 through 1.9.8, an authenticated non-admin HestiaCP user can provide crafted restore-target values that are written unescaped to a root-executed queue. This can allow command injection in the root context.
- **[CVE-2026-84979](/threat-intel/cve/CVE-2026-84979/)** — hestiacp · CVSS 9.9
  Before version 1.9.5, an authenticated low-privilege HestiaCP user can submit a cron command that injects newlines into cron.conf. A root-caller function then re-evaluates matching output, allowing attacker-controlled command substitution to execute as root.
- **[CVE-2026-84981](/threat-intel/cve/CVE-2026-84981/)** — hestiacp · CVSS 9.9
  Before version 1.9.5, an authenticated HestiaCP user can store crafted values that are processed and re-evaluated by a root-caller function. This can allow command substitution to execute as root.
- **[CVE-2026-84984](/threat-intel/cve/CVE-2026-84984/)** — hestiacp · CVSS 9.9
  Before 1.9.7, a low-privilege HestiaCP user can store a quote-bearing path in certain web configuration fields, which the search feature evaluates before validating. Opening search can execute commands as root.
- **[CVE-2026-62261](/threat-intel/cve/CVE-2026-62261/)** — OpenIdentityPlatform OpenAM · CVSS 9.9
  Before version 16.1.2, OpenAM's server-side Groovy script compilation allows compile-time transformations to run before runtime sandbox controls apply. An authenticated user with script validation or creation rights can exploit this to execute arbitrary code.
- **[CVE-2026-144346](/threat-intel/cve/CVE-2026-144346/)** — Crocoblock JetAppointment · CVSS 9.8
  JetAppointment is vulnerable to PHP object injection when processing untrusted appointment-booking submissions. The public booking endpoint is reachable without authentication, putting affected installations at risk from unauthenticated input.
- **[CVE-2026-144010](https://nvd.nist.gov/vuln/detail/CVE-2026-144010)** — Streamline CartBounty – Save and recover abandoned carts for WooCommerce · CVSS 9.8
  Deserialization of Untrusted Data vulnerability in Streamline CartBounty – Save and recover abandoned carts for WooCommerce woo-save-abandoned-carts allows Object Injection.This issue affects CartBounty – Save and recove…
- **[CVE-2026-144012](https://nvd.nist.gov/vuln/detail/CVE-2026-144012)** — Icegram Icegram Collect · CVSS 9.8
  Deserialization of Untrusted Data vulnerability in Icegram Icegram Collect icegram-rainmaker allows Object Injection.This issue affects Icegram Collect: from n/a before 1.3.23.
- **[CVE-2026-141170](/threat-intel/cve/CVE-2026-141170/)** — Magnolia International Ltd. Magnolia DX Core and Magnolia CMS Community Edition · CVSS 9.8
  A server-side template injection flaw in Magnolia's FreeMarker-based email rendering allows unauthenticated remote attackers to execute arbitrary server-side code through public forms or registration. Affected releases span the listed Magnolia 6.2, 6.3, and 6.4 versions.
- **[CVE-2026-143984](/threat-intel/cve/CVE-2026-143984/)** — add-ons.org PDF for WPForms · CVSS 9.8
  PDF for WPForms deserializes untrusted data, allowing object injection. This can expose sites using the affected plugin to security risks from crafted input.
- **[CVE-2026-144041](/threat-intel/cve/CVE-2026-144041/)** — QuantumCloud Conversational Forms for ChatBot · CVSS 9.8
  Conversational Forms for ChatBot deserializes untrusted data, allowing object injection. Sites running affected versions should update the plugin.
- **[CVE-2026-141082](/threat-intel/cve/CVE-2026-141082/)** — Ruben Garcia AutomatorWP · CVSS 9.8
  AutomatorWP deserializes untrusted data, allowing object injection. Sites running affected versions should update the plugin.

## Security advisories (12)

- [secon-tool: Signature Verification Bypass via Unsigned CMS Message](https://github.com/advisories/GHSA-2c7x-4vwq-c58v) — GitHub (CVE-2026-62358)
- [Kanban: Command Execution via `runCommand` API is possible through DNS Rebinding](https://github.com/advisories/GHSA-33x2-jv8j-4cxv) — GitHub (CVE-2026-62678)
- [DevGuard: Path traversal in in-toto supply-chain link upload allows authenticated project members to write arbitrary files on the DevGuard server](https://github.com/advisories/GHSA-55x7-cxhh-m8j3) — GitHub (CVE-2026-63480)
- [Bracex: Denial of Service via Uncontrolled Recursion When Gathering Literals](https://github.com/advisories/GHSA-88pj-cgpg-492r) — GitHub (CVE-2026-62980)
- [Spiral Framework: Session id path traversal in spiral/session leading to arbitrary file write](https://github.com/advisories/GHSA-c84m-p8px-4wpx) — GitHub (CVE-2026-77402)
- [Bracex: Denial of Service via Exponential-Time Backtracking on Unbalanced Braces](https://github.com/advisories/GHSA-f5rx-pv38-28f9) — GitHub (CVE-2026-63185)
- [Microsoft Security Advisory CVE-2026-133290 - ASP.NET Core Elevation of Privilege Vulnerability](https://github.com/advisories/GHSA-h75v-rcgg-854x) — GitHub (CVE-2026-133290)
- [Braintrust: Claude Agent SDK instrumentation may record API keys in Braintrust trace metadata](https://github.com/advisories/GHSA-h8xp-g5cq-35xw) — GitHub (CVE-2026-85273)
- [OpenA2A AIM: Delegation verification does not enforce the signed expiry window (expired delegations verify as valid)](https://github.com/advisories/GHSA-m735-6r63-9h7q) — GitHub (CVE-2026-82400)
- [Micronaut gRPC JSON proxy aggregates unbounded server-streaming responses into memory](https://github.com/advisories/GHSA-mq5m-fmj8-28hr) — GitHub (CVE-2026-81191)
- [Microsoft Security Advisory CVE-2026-136570 - .NET Denial of Service Vulnerability](https://github.com/advisories/GHSA-mr7c-36pq-2g89) — GitHub (CVE-2026-136570)
- [Bracex: Denial of Service via Omission of Empty Comma-Slot Counting](https://github.com/advisories/GHSA-q3p5-v4g2-85hm) — GitHub (CVE-2026-62981)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-12/) on the [Threat Intelligence Dashboard](/threat-intel/).*
