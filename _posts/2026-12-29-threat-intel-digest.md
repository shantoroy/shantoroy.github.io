---
layout: "single"
title: "Vulnerability Digest \u2013 December 29, 2026"
excerpt: "Today\u2019s data highlights three newly listed known-exploited vulnerabilities affecting Movable Type, SonicWall SMA 1000, and Rocket Terminal Emulator. Several other reported flaws have CVSS scores of 9.9\u201310.0, including issues in CyberElements Gate, Mercury MAX1500G, sshpiper, backup tools, and ArangoDB."
permalink: "/threat-intel-digest/2026-12-29/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-29/"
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

Today’s data highlights three newly listed known-exploited vulnerabilities affecting Movable Type, SonicWall SMA 1000, and Rocket Terminal Emulator. Several other reported flaws have CVSS scores of 9.9–10.0, including issues in CyberElements Gate, Mercury MAX1500G, sshpiper, backup tools, and ArangoDB. The advisories also describe unauthenticated service disruption, remote code execution, authorization weaknesses, and data exposure.

### Defender priorities
- Prioritize assessment and remediation of the three KEV additions.
- Check for affected products with critical CVEs and address applicable exposures.
- Review advisory-affected components for the listed input, authorization, and access-control weaknesses.

## CISA KEV additions (3)

- **[CVE-2026-139968](/threat-intel/cve/CVE-2026-139968/)** — Six Apart Movable Type · CVSS 9.3
  Movable Type has a code injection flaw that may let a remote unauthenticated attacker execute arbitrary Perl code.
- **[CVE-2026-152654](/threat-intel/cve/CVE-2026-152654/)** — SonicWall SMA1000 Appliances · CVSS 9.8
  SonicWall SMA 1000 appliances running firmware 12.4.x have an authentication bypass in the management console REST API. A remote unauthenticated attacker who can reach the management interface can read configuration and change security-relevant settings; if SSH is reachable, they may also take control of the operating system.
- **[CVE-2026-155261](/threat-intel/cve/CVE-2026-155261/)** — Rocket Software Rocket Terminal Emulator · CVSS 6.9
  RTE Web lacks authentication for a critical function, allowing a remote unauthenticated attacker to use it to create WebSocket TCP connections to reachable addresses, including otherwise unreachable hosts and networks.

## New critical CVEs (15)

- **[CVE-2026-145722](/threat-intel/cve/CVE-2026-145722/)** — Systancia CyberElements Gate · CVSS 10.0
  Local file inclusion in CyberElements Gate and CyberElements Cleanroom could let a remote attacker execute commands on the server. Chaining it with CVE-2026-145723 can lead to command execution as root, and the flaw has been exploited in the wild.
- **[CVE-2026-160603](/threat-intel/cve/CVE-2026-160603/)** — Mercury MAX1500G · CVSS 10.0
  Mercury MAX1500G has an OS command injection flaw in the dms component's /bin/dms file, triggered by manipulating the cmd argument with JSON input. The attack may be launched remotely.
- **[CVE-2026-160651](/threat-intel/cve/CVE-2026-160651/)** — tg123 sshpiper · CVSS 10.0
  Before version 1.6.4, sshpiper's kubernetes and yaml plugins can allow unauthenticated remote attackers with a matching username to log in using any password when no htpasswd or authorized_keys is configured. They may then reach upstream hosts or pods using stored keys, secrets, or pods/exec access.
- **[CVE-2026-160913](/threat-intel/cve/CVE-2026-160913/)** — ikus-soft rdiffweb · CVSS 9.9
  Rdiffweb follows symbolic links before accessing files in repository operations, allowing authenticated users to access other users’ backups and, with Maintainer privileges, delete other users’ repositories or arbitrary server files. The issue affects versions 2.4.0 through 7.2.2.
- **[CVE-2026-161178](/threat-intel/cve/CVE-2026-161178/)** — arkeep-io arkeep · CVSS 9.9
  Arkeep passes backup-policy source entries to Restic without an end-of-options delimiter, allowing an authenticated non-admin user to make Restic interpret an entry as a command-line flag. This can enable arbitrary shell command execution on an agent host.
- **[CVE-2026-161180](/threat-intel/cve/CVE-2026-161180/)** — marcpope borgbackupserver · CVSS 9.9
  Borg Backup Server allows an authenticated non-admin user with agent access and the manage_plans permission to cause operating-system commands to run on the associated client through backup-plan fields. This can compromise the client machine.
- **[CVE-2026-161262](/threat-intel/cve/CVE-2026-161262/)** — arangodb · CVSS 9.9
  ArangoDB gives requests under /_admin/aardvark/ an internal superuser context before authorization, allowing an authenticated user to use AQL-capable routes to read, modify, or delete data beyond their granted permissions. Affected releases also include the end-of-life 3.10 and 3.11 lines, but exact ranges are not specified.
- **[CVE-2026-161268](/threat-intel/cve/CVE-2026-161268/)** — arangodb · CVSS 9.9
  ArangoDB Foxx management actions lack authorization checks before running service JavaScript in an unrestricted internal context. An authenticated user with database read access can invoke installed service code that may access host files with the server process’s privileges.
- **[CVE-2026-161273](/threat-intel/cve/CVE-2026-161273/)** — arangodb · CVSS 9.9
  Before 3.12.9, self-hosted ArangoDB deployments without explicitly configured JavaScript security allowlists can let server-side JavaScript access files, environment variables, startup options, and outbound network endpoints with the arangod process's permissions. An authenticated user able to register user-defined functions could expose secrets, modify files, or make server-side requests.
- **[CVE-2026-161281](/threat-intel/cve/CVE-2026-161281/)** — arangodb · CVSS 9.9
  ArangoDB accepts a client-controlled flag that selects an unrestricted internal JavaScript context without verifying the caller is internal. An authenticated user with write access to one database can run tasks with the server process’s filesystem and network privileges, potentially compromising the host.
- **[CVE-2026-138599](/threat-intel/cve/CVE-2026-138599/)** — Pexip Infinity · CVSS 9.8
  Improper input validation in Pexip Infinity allows a remote attacker to execute code as an unprivileged user on a Conferencing Node.
- **[CVE-2026-161211](/threat-intel/cve/CVE-2026-161211/)** — validator · CVSS 9.8
  Before 26.12.22, Nu Html Checker web-service deployments accepted untrusted schema locations and fetched and compiled the referenced schemas. Processing Schematron schemas with bundled Saxon 9.1 could let an unauthenticated remote attacker execute commands with the service account's privileges or disclose information.
- **[CVE-2026-161269](/threat-intel/cve/CVE-2026-161269/)** — arangodb · CVSS 9.8
  ArangoDB's ES256 JWT folder mode trusts the token's algorithm header and can use an EC public key as an HS256 key. A remote unauthenticated attacker who knows the public key can bypass authentication as a superuser or existing user.
- **[CVE-2026-84255](/threat-intel/cve/CVE-2026-84255/)** — Unknown PrivateContent Free · CVSS 9.8
  The plugins do not correctly validate a token before issuing an authentication cookie for a user identifier supplied in the request. Unauthenticated attackers can obtain a session as any user, including an administrator.
- **[CVE-2026-160691](/threat-intel/cve/CVE-2026-160691/)** — geode-sdk Geode Server · CVSS 9.5
  Geode Server can mistake a GitHub App installation token scoped to one repository for proof of that repository owner's identity when it cannot identify a user from the token. This can let a remote attacker who can run a GitHub Actions workflow in a victim-owned repository be treated as its owner.

## Security advisories (8)

- [Tapflow: Unauthenticated memory exhaustion via POST /api/v1/auth/login: the request body has no size limit](https://github.com/advisories/GHSA-3rhv-q43w-vpjg) — GitHub (CVE-2026-161176)
- [Tapflow: Unauthenticated relay crash from a truncated multipart upload](https://github.com/advisories/GHSA-9q7f-p82q-6r7x) — GitHub (CVE-2026-161183)
- [Forge: Host name check of forge.http ignores the names in subjectAltName](https://github.com/advisories/GHSA-9qhm-wq3j-j774) — GitHub (CVE-2026-159117)
- [Validator has remote code execution in the checker service through request-supplied schemas](https://github.com/advisories/GHSA-h42g-x9f9-rgvr) — GitHub (CVE-2026-161211)
- [MantisBT: Private Bugnote Files Disclosure via Issue Cloning or Bulk Copying](https://github.com/advisories/GHSA-jpf2-wjmq-x6cf) — GitHub (CVE-2026-161167)
- [ Forge: Certificates can be changed without invalidating their signature through a misplaced "=" in base64 data](https://github.com/advisories/GHSA-q5xr-2c22-5qfr) — GitHub (CVE-2026-161164)
- [python-arango-async: AQL injection via unsanitized filter field names in find, update_match, replace_match and delete_match](https://github.com/advisories/GHSA-x376-cmxx-85c7) — GitHub (CVE-2026-161175)
- [CISA Adds Three Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/28/cisa-adds-three-known-exploited-vulnerabilities-catalog) — CISA (CVE-2026-139968, CVE-2026-152654, CVE-2026-155261)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-29/) on the [Threat Intelligence Dashboard](/threat-intel/).*
