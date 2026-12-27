---
layout: "single"
title: "Vulnerability Digest \u2013 December 13, 2026"
excerpt: "Ten critical CVEs are listed, all with CVSS scores of 9.3 or higher; none is marked as a KEV addition. The reported flaws include authentication and authorization bypasses, remote command execution, and exposure of service credentials or data across infrastructure, plugins, and devices. Advisories also highlight account takeover, denial of service, and local code execution risks."
permalink: "/threat-intel-digest/2026-12-13/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-13/"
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

Ten critical CVEs are listed, all with CVSS scores of 9.3 or higher; none is marked as a KEV addition. The reported flaws include authentication and authorization bypasses, remote command execution, and exposure of service credentials or data across infrastructure, plugins, and devices. Advisories also highlight account takeover, denial of service, and local code execution risks.

### Defender priorities
- Inventory affected products and prioritize assessment and remediation, especially internet-reachable systems.
- Review permissions, provider settings, service credentials, and default credentials for exposed or affected services.
- Restrict access to affected management interfaces and services while remediation is underway.

## CISA KEV additions (0)

None in this window.

## New critical CVEs (15)

- **[CVE-2026-130877](/threat-intel/cve/CVE-2026-130877/)** — Red Hat External Secrets Operator for Red Hat OpenShift · CVSS 9.9
  An authenticated user with permission to manage Secret resources can configure provider settings to send the controller's internal service account token to an attacker-controlled destination. The token can be used to access sensitive cluster data and obtain cluster-administrator privileges.
- **[CVE-2025-8387](/threat-intel/cve/CVE-2025-8387/)** — PX-lab Zombify · CVSS 9.8
  The Zombify WordPress plugin does not validate file types in its chunk-upload function, allowing unauthenticated attackers to upload arbitrary files. This may make remote code execution possible.
- **[CVE-2026-150514](https://nvd.nist.gov/vuln/detail/CVE-2026-150514)** — wollomatic socket-proxy · CVSS 9.4
  Wollomatic socket-proxy 1.8.0 before 1.13.0 contains an incorrect authorization vulnerability that allows permitted clients to bypass the -allowbindmountfrom restriction because checkBindMountRestrictions inspects only v…
- **[CVE-2026-150683](/threat-intel/cve/CVE-2026-150683/)** — lxc incus · CVSS 9.4
  Restricted TLS certificate holders can use forwarded cluster request headers to impersonate local administrators. This bypasses permission checks and can grant unrestricted cluster access.
- **[CVE-2026-150684](/threat-intel/cve/CVE-2026-150684/)** — lxc incus · CVSS 9.4
  Incus before 7.7.0 has a privilege-escalation flaw that lets restricted CA-issued clients bypass project restrictions when CA certificate trust is enabled. The bypass can lead to unrestricted server control.
- **[CVE-2026-150428](/threat-intel/cve/CVE-2026-150428/)** — ADSLR HV MB4P · CVSS 9.4
  ADSLR HV MB4P firmware's upload handler is vulnerable to remotely launched OS command injection. The vendor did not respond to the disclosure.
- **[CVE-2026-150703](/threat-intel/cve/CVE-2026-150703/)** — GitroomHQ postiz-new-support-bot · CVSS 9.4
  The Postiz support bot checks for Administrator permission but does not verify that commands are run in the Postiz community server. Its commands and shared settings are available across servers where the bot is present, creating a cross-server authorization flaw.
- **[CVE-2026-150421](/threat-intel/cve/CVE-2026-150421/)** — WAVLINK WL-WN570HA1-B · CVSS 9.3
  The WAVLINK login handler has a missing-authentication vulnerability that can be reached remotely. The description reports that a public exploit is available.
- **[CVE-2026-150649](/threat-intel/cve/CVE-2026-150649/)** — letta-ai letta · CVSS 9.3
  Letta through 0.16.8 exposes its PostgreSQL superuser to unauthenticated remote access with default credentials. Attackers can access tenant data and secrets, modify data, or run OS commands.
- **[CVE-2026-150454](/threat-intel/cve/CVE-2026-150454/)** — NASA Core Flight System · CVSS 9.3
  The Core Flight System ground-command processing function has an improper input-validation flaw that can be triggered remotely. The description reports that the exploit has been publicly disclosed.
- **[CVE-2026-150458](/threat-intel/cve/CVE-2026-150458/)** — BlackVue K970X Plus · CVSS 9.3
  BlackVue K970X Plus has a remotely reachable stack-based buffer overflow in its GPS CGI function. The exploit has been publicly released.
- **[CVE-2026-150504](https://nvd.nist.gov/vuln/detail/CVE-2026-150504)** — wizarrrr wizarr · CVSS 9.2
  Wizarr 2025.7.5 before 2026.12.0 contains an authentication bypass vulnerability that allows attackers knowing an admin password to skip the passkey second factor via /complete-2fa. Attackers can submit the password to /…
- **[CVE-2026-150674](/threat-intel/cve/CVE-2026-150674/)** — better-auth · CVSS 9.1
  The Better Auth emailOTP plugin can allow an unauthenticated attacker using an accent-variant email address to receive a victim's password-reset OTP on accent-insensitive databases. This can lead to account takeover.
- **[CVE-2026-150675](/threat-intel/cve/CVE-2026-150675/)** — better-auth electron · CVSS 9.1
  The Better Auth Electron sign-in flow can issue authorization codes before two-factor authentication is completed. An attacker who knows a user's password can exchange such a code for a full session, bypassing the second factor.
- **[CVE-2026-144982](/threat-intel/cve/CVE-2026-144982/)** — elixir-mint mint · CVSS 9.1
  Mint's certificate validation can incorrectly trust a server's end-entity certificate when the client's trust store contains an end-entity certificate. A network attacker could impersonate a host and read or modify the client's traffic.

## Security advisories (6)

- [Snipe-IT: FMCS tenant isolation bypass for company-less users — regression of GHSA-jqgw-vpjc-86fc via Company::isCurrentUserHasAccess()](https://github.com/advisories/GHSA-8hq6-r8cw-gqwh) — GitHub (CVE-2026-130175)
- [msquic: Remote pre-auth QUIC path-compaction UAF leading to SYSTEM DoS](https://github.com/advisories/GHSA-cq3q-3qc2-2cpx) — GitHub (CVE-2026-139922)
- [Microsoft Security Advisory CVE-2026-139922 - Microsoft QUIC Remote Code Execution Vulnerability](https://github.com/advisories/GHSA-g8h8-gjm6-rcx9) — GitHub
- [Convex-dev/auth: Account takeover via verification-code brute force](https://github.com/advisories/GHSA-hmvv-g278-4x95) — GitHub
- [convex: Cross-origin exposure of anonymous deployment keys enables local code execution](https://github.com/advisories/GHSA-p8mc-r577-q897) — GitHub
- [convex: DNS rebinding can execute code on a developer’s computer in anonymous mode](https://github.com/advisories/GHSA-qw8j-4xj7-6f28) — GitHub

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-13/) on the [Threat Intelligence Dashboard](/threat-intel/).*
