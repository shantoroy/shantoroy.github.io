---
layout: "single"
title: "Vulnerability Digest \u2013 December 11, 2026"
excerpt: "Today’s data highlights four newly listed known-exploited vulnerabilities affecting PAN-OS, TeamCity, Fortinet FortiAnalyzer/FortiManager, and Windows IIS. The critical-CVE list spans authentication and authorization flaws, remote code execution, unsafe file handling, and configuration or tenant-isolation weaknesses."
permalink: "/threat-intel-digest/2026-12-11/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-11/"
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

Today’s data highlights four newly listed known-exploited vulnerabilities affecting PAN-OS, TeamCity, Fortinet FortiAnalyzer/FortiManager, and Windows IIS. The critical-CVE list spans authentication and authorization flaws, remote code execution, unsafe file handling, and configuration or tenant-isolation weaknesses. The advisories also include multiple .NET and ASP.NET Core denial-of-service issues and a report of host-shell command execution through Hermes Agent Messaging.

### Defender priorities
- Prioritize the four KEV-listed vulnerabilities; check affected deployments and apply vendor fixes or mitigations.
- Review critical-CVE exposure, especially affected versions of MaxKey, Kubeflow Model Registry, and UMG 509-PRO.
- Assess .NET and ASP.NET Core services against the listed advisories and apply relevant updates.

## CISA KEV additions (4)

- **[CVE-2026-0342](/threat-intel/cve/CVE-2026-0342/)** — Palo Alto Networks PAN-OS · CVSS 8.3
  PAN-OS has improper cryptographic signature verification in SAML authentication. An unauthenticated attacker may cause denial of service or make the firewall send unauthorized requests to internal services.
- **[CVE-2026-136858](/threat-intel/cve/CVE-2026-136858/)** — JetBrains TeamCity · CVSS 9.1
  TeamCity On-Premises has an authorization bypass in build-agent registration that lets an unauthenticated remote attacker impersonate and take over an authorized build agent. This can expose build secrets and allow builds, results, or artifacts to be intercepted or tampered with.
- **[CVE-2026-147577](/threat-intel/cve/CVE-2026-147577/)** — Fortinet FortiAnalyzer and FortiManager · CVSS 9.8
  An improper authentication vulnerability in FortiAnalyzer and FortiManager products can allow an unauthenticated attacker to execute unauthorized code or commands through HTTP or HTTPS requests.
- **[CVE-2026-105519](/threat-intel/cve/CVE-2026-105519/)** — Microsoft Windows · CVSS 8.1
  IIS has an improper path-equivalence resolution flaw that can allow an unauthenticated attacker to execute code over a network. Exploitation requires an affected application to use ASP.NET Forms authentication and configuration-based access restrictions on a protected endpoint.

## New critical CVEs (15)

- **[CVE-2026-96785](/threat-intel/cve/CVE-2026-96785/)** — dromara MaxKey · CVSS 10.0
  MaxKey versions before 4.2.0 do not check the SMS verification code in the mobile-number login flow when two-factor authentication is disabled. This can allow login without the expected SMS-code verification.
- **[CVE-2026-28333](/threat-intel/cve/CVE-2026-28333/)** — SolarWinds Web Help Desk · CVSS 9.9
  SolarWinds Web Help Desk can execute a malicious payload processed by the application. Exploitation requires authentication and can result in remote code execution.
- **[CVE-2026-63631](/threat-intel/cve/CVE-2026-63631/)** — kubeflow hub · CVSS 9.9
  Before version 0.3.11, Kubeflow Model Registry’s tenant-isolation policy allows any in-mesh caller with a nonempty Authorization header and no kubeflow-userid header, without constraining the caller or validating the token. This can undermine tenant isolation.
- **[CVE-2026-93415](/threat-intel/cve/CVE-2026-93415/)** — taylanbakircioglu haproxy-openmanager · CVSS 9.9
  HAProxy OpenManager versions before 1.8.10 let any authenticated JWT holder, including viewers, replace agent script templates without the required permission. The altered template can be distributed to HAProxy nodes, which execute the resulting shell script.
- **[CVE-2026-148958](https://nvd.nist.gov/vuln/detail/CVE-2026-148958)** — Drupal Persistent Visitor Parameters · CVSS 9.8
  Deserialization of Untrusted Data vulnerability in Drupal Persistent Visitor Parameters allows Object Injection. This issue affects Persistent Visitor Parameters versions: from 0.0.0 to 2.0.0.
- **[CVE-2026-116625](/threat-intel/cve/CVE-2026-116625/)** — dgamoni LocateAndFilter · CVSS 9.8
  The LocateAndFilter WordPress plugin has a remote code execution flaw in versions up to and including 1.7.1. Missing authentication and nonce validation, together with unsanitized marker input written to a cache file that is later included, enables unauthenticated code execution.
- **[CVE-2026-130636](/threat-intel/cve/CVE-2026-130636/)** — laforgej Infocob CRM Forms · CVSS 9.8
  The Infocob CRM Forms WordPress plugin does not validate file types in its persistOneFile function, allowing unauthenticated attackers to upload files with attacker-controlled extensions. The flaw affects all versions through 2.7.0.
- **[CVE-2026-129842](https://nvd.nist.gov/vuln/detail/CVE-2026-129842)** — Signum Teknoloji Tanıtım ve Eğitim windesk.fm · CVSS 9.8
  Improper neutralization of special elements used in an SQL command ('SQL injection') vulnerability in Signum Teknoloji Tanıtım ve Eğitim windesk.fm allows SQL Injection. This issue affects windesk.fm: from 2026-02-27 thr…
- **[CVE-2026-94302](https://nvd.nist.gov/vuln/detail/CVE-2026-94302)** — Janitza electronics UMG 509-PRO · CVSS 9.8
  The device processes HTTP query parameters that write configuration variables before performing authentication and request routing. Unauthenticated clients can also write configuration through Modbus/TCP and RTU-over-TCP…
- **[CVE-2026-94303](/threat-intel/cve/CVE-2026-94303/)** — Janitza electronics UMG 509-PRO · CVSS 9.8
  The firmware update process checks an unkeyed MD5 checksum but does not verify a vendor signature, allowing an unauthenticated remote attacker who can deliver an image through the update paths to install and execute attacker-controlled firmware. The reported FTP and HTTP upload paths accept factory-default administrative credentials.
- **[CVE-2026-130807](/threat-intel/cve/CVE-2026-130807/)** — Apache Software Foundation Apache HTTP Server · CVSS 9.8
  A use-after-free in mod_ssl affects Apache HTTP Server versions 2.4.17 through 2.4.71 on all platforms. An unauthenticated client may crash a child process or possibly execute arbitrary code by sending a TLS protocol error on an HTTP/2 connection while requests are in progress.
- **[CVE-2026-137827](/threat-intel/cve/CVE-2026-137827/)** — Apache Software Foundation Apache HTTP Server · CVSS 9.8
  A synchronization flaw in mod_http2 can corrupt heap memory and crash a child process, potentially enabling remote code execution. It affects Apache HTTP Server 2.4.17 through 2.4.71 only when HTTP/2 is enabled and the configuration performs reverse DNS lookups of client addresses.
- **[CVE-2026-126961](https://nvd.nist.gov/vuln/detail/CVE-2026-126961)** — Devman OpenCart Google Marketing Tools · CVSS 9.8
  Devman OpenCart Google Marketing Tools Extension product_id_key Deserialization of Untrusted Data Remote Code Execution Vulnerability. This vulnerability allows remote attackers to execute arbitrary code on affected inst…
- **[CVE-2026-127238](https://nvd.nist.gov/vuln/detail/CVE-2026-127238)** — SolarWinds Web Help Desk · CVSS 9.8
  SolarWinds Web Help Desk was found to be affected by a broken access control vulnerability that may allow an authenticated user to escalate privileges to that of an administrator.
- **[CVE-2026-149771](https://nvd.nist.gov/vuln/detail/CVE-2026-149771)** — The OpenNMS Group Meridian · CVSS 9.8
  An authentication bypass vulnerability exists in the bundled Hawtio management console of OpenNMS Meridian and Horizon. The vulnerability affects only installations that have the Hawtio console (the opennms-webapp-hawtio…

## Security advisories (12)

- [Microsoft Security Advisory CVE-2026-136580 - ASP.NET Core Denial of Service Vulnerability](https://github.com/advisories/GHSA-7r29-2rcm-vc52) — GitHub (CVE-2026-136580)
- [Hermes Agent Messaging gateway: any allowed chat user could run host shell commands through /goal gate add](https://github.com/advisories/GHSA-8hwc-9vw4-p6q9) — GitHub (CVE-2026-144411)
- [Microsoft Security Advisory CVE-2026-133286 - .NET Denial of Service Vulnerability](https://github.com/advisories/GHSA-8r59-977p-9r4v) — GitHub (CVE-2026-133286)
- [Microsoft Security Advisory CVE-2026-133298 - ASP.NET Core Denial of Service Vulnerability](https://github.com/advisories/GHSA-c35g-x539-955v) — GitHub (CVE-2026-133298)
- [Microsoft Security Advisory CVE-2026-133293 - .NET Remote Code Execution Vulnerability](https://github.com/advisories/GHSA-f3q6-ghr7-mw27) — GitHub (CVE-2026-133293)
- [Microsoft Security Advisory CVE-2026-133292 - ASP.NET Core Denial of Service Vulnerability](https://github.com/advisories/GHSA-ffhp-5cmr-mj35) — GitHub (CVE-2026-133292)
- [Microsoft Security Advisory CVE-2026-128145 - .NET Denial of Service Vulnerability](https://github.com/advisories/GHSA-jhxf-6qff-p2jg) — GitHub (CVE-2026-128145)
- [Microsoft Security Advisory CVE-2026-136568 - ASP.NET Core Denial of Service Vulnerability](https://github.com/advisories/GHSA-rqwp-67g9-2w53) — GitHub (CVE-2026-136568)
- [Microsoft Security Advisory CVE-2026-133285 - .NET Denial of Service Vulnerability](https://github.com/advisories/GHSA-v6gj-8rrw-2vg5) — GitHub (CVE-2026-133285)
- [Microsoft Security Advisory CVE-2026-136572 - ASP.NET Core Denial of Service Vulnerability](https://github.com/advisories/GHSA-xvjv-g278-r2pg) — GitHub (CVE-2026-136572)
- [CISA Adds Four Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/10/cisa-adds-four-known-exploited-vulnerabilities-catalog) — CISA (CVE-2026-0342, CVE-2026-105519, CVE-2026-136858)
- [Systerel S2OPC](https://www.cisa.gov/news-events/ics-advisories/icsa-26-344-06) — CISA (CVE-2026-142466)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-11/) on the [Threat Intelligence Dashboard](/threat-intel/).*
