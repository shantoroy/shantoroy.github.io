---
layout: "single"
title: "Vulnerability Digest \u2013 December 17, 2026"
excerpt: "Today’s updates highlight known-exploited vulnerabilities across gateways, web platforms, browsers, and server software, including authentication bypass, command injection, and information disclosure. The critical-CVE list includes several 9.9–10.0-rated issues involving remote denial of service, unsafe uploads, authorization failures, and tenant or operator privilege boundaries."
permalink: "/threat-intel-digest/2026-12-17/"
canonical_url: "https://shantoroy.com/threat-intel/reports/daily/2026-12-17/"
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

Today’s updates highlight known-exploited vulnerabilities across gateways, web platforms, browsers, and server software, including authentication bypass, command injection, and information disclosure. The critical-CVE list includes several 9.9–10.0-rated issues involving remote denial of service, unsafe uploads, authorization failures, and tenant or operator privilege boundaries. Advisories also flag risks from network-exposed development servers, path traversal, unbounded buffering, and resource exhaustion.

### Defender priorities
- Prioritize remediation of affected KEV-listed products and critical vulnerabilities.
- Restrict network access to exposed interfaces and services, including development servers.
- Review upload, tenant-boundary, and authorization controls in affected applications.

## CISA KEV additions (24)

- **[CVE-2026-151754](/threat-intel/cve/CVE-2026-151754/)** — Barracuda Networks Email Security Gateway (ESG) · CVSS 9.2
  Barracuda Email Security Gateway has an OS command injection flaw reachable by an unauthenticated remote attacker with access to its web interface. Successful exploitation may give the attacker root-level access to the appliance.
- **[CVE-2026-154269](/threat-intel/cve/CVE-2026-154269/)** — Drupal Core
  Drupal Core's JSON:API component does not sufficiently enforce access restrictions on certain data and values. An unauthenticated remote attacker could access and disclose information that should be restricted.
- **[CVE-2022-0342](/threat-intel/cve/CVE-2022-0342/)** — Zyxel Multiple Firewalls · CVSS 9.8
  A missing access control mechanism in the CGI program could let an unauthenticated remote attacker bypass web authentication and obtain administrative access to affected Zyxel firewalls.
- **[CVE-2022-26771](/threat-intel/cve/CVE-2022-26771/)** — Apple Multiple Products · CVSS 7.8
  A memory corruption flaw in IOSurfaceAccelerator can let a malicious application execute arbitrary code with kernel privileges. This can compromise the security of affected devices.
- **[CVE-2022-32793](/threat-intel/cve/CVE-2022-32793/)** — Apple Multiple Products · CVSS 7.5
  An out-of-bounds write in the GPU Drivers component can allow an application to disclose kernel memory. The description identifies Apple operating systems as affected.
- **[CVE-2023-45648](/threat-intel/cve/CVE-2023-45648/)** — Apache Tomcat · CVSS 5.3
  Apache Tomcat improperly validates HTTP trailer headers and may interpret one request as multiple requests. When deployed behind a reverse proxy, this could enable HTTP request smuggling.
- **[CVE-2024-25608](/threat-intel/cve/CVE-2024-25608/)** — Liferay Portal and DXP · CVSS 6.1
  Liferay Portal and DXP have an open redirect flaw that lets a remote attacker bypass redirect validation and send users to an arbitrary external URL.
- **[CVE-2024-3157](/threat-intel/cve/CVE-2024-3157/)** — Google Chromium · CVSS 9.6
  An out-of-bounds write in Chromium’s Compositing component may let a remote attacker who has compromised the GPU process escape the sandbox via specific UI gestures. The flaw may also affect browsers that use Chromium, including Chrome, Edge, and Opera.
- **[CVE-2024-37152](/threat-intel/cve/CVE-2024-37152/)** — Argo Project Argo CD · CVSS 7.5
  An authentication flaw in Argo CD allows unauthenticated access to the /api/v1/settings endpoint. Although other sensitive settings are hidden, the response exposes the passwordPattern setting.
- **[CVE-2024-38474](/threat-intel/cve/CVE-2024-38474/)** — Apache HTTP Server · CVSS 9.8
  Improper output encoding in Apache HTTP Server’s `mod_rewrite` could allow scripts in directories permitted by server configuration but not directly reachable by URL to execute, or disclose source code intended to run as CGI. Exploitability depends on rewrite rules and configuration.
- **[CVE-2025-29927](/threat-intel/cve/CVE-2025-29927/)** — Vercel Next.js · CVSS 9.1
  Next.js middleware authorization checks can be bypassed when an application relies on them to protect resources. This may give unauthorized users access to protected application resources.
- **[CVE-2025-4123](/threat-intel/cve/CVE-2025-4123/)** — Grafana · CVSS 6.1
  Grafana has a cross-site scripting flaw involving client-side path traversal and an open redirect that can lead to JavaScript execution in a user's browser. If the Image Renderer plugin is installed, the redirect could also enable server-side request forgery and unauthorized resource reading.
- **[CVE-2025-4388](/threat-intel/cve/CVE-2025-4388/)** — Liferay Portal and DXP · CVSS 6.9
  Liferay Portal and DXP have reflected cross-site scripting in the Marketplace App Manager. An unauthenticated remote attacker could cause JavaScript to run in a user's browser.
- **[CVE-2025-4576](/threat-intel/cve/CVE-2025-4576/)** — Liferay Portal and DXP · CVSS 6.9
  A reflected cross-site scripting flaw in the Liferay blogs component lets an unauthenticated remote attacker inject JavaScript into a blog entry's cover image caption. The script can execute in a user's browser.
- **[CVE-2025-46337](/threat-intel/cve/CVE-2025-46337/)** — ADOdb · CVSS 10.0
  ADOdb can allow arbitrary SQL statements when an application uses PostgreSQL and passes user-supplied data to the affected `pg_insert_id()` method. This could expose or alter database data.
- **[CVE-2025-54249](/threat-intel/cve/CVE-2025-54249/)** — Adobe Experience Manager · CVSS 6.5
  Adobe Experience Manager has a server-side request forgery flaw that lets a low-privileged attacker manipulate server-side requests, bypass security controls, and obtain unauthorized read access.
- **[CVE-2026-120017](/threat-intel/cve/CVE-2026-120017/)** — SAP NetWeaver AS ABAP and ABAP Platform · CVSS 10.0
  Under certain configurations, improper cryptographic signature verification could let an unauthenticated attacker bypass authentication and impersonate users, including privileged accounts. Successful exploitation could compromise the system and potentially affect connected systems.
- **[CVE-2026-131524](/threat-intel/cve/CVE-2026-131524/)** — Cisco Secure Firewall Adaptive Security Appliance (ASA) Software and Secure Firewall Threat Defense (FTD) Software · CVSS 10.0
  A heap-based buffer overflow in Cisco ASA and FTD Software could let an unauthenticated remote attacker execute arbitrary code on an affected device.
- **[CVE-2026-142383](/threat-intel/cve/CVE-2026-142383/)** — Fortinet FortiWeb · CVSS 9.8
  A path traversal vulnerability in FortiWeb can let a remote unauthenticated attacker bypass authentication and make requests as an administrator.
- **[CVE-2026-145705](/threat-intel/cve/CVE-2026-145705/)** — Microsoft Windows · CVSS 7.5
  An out-of-bounds read in HTTP.sys can let an unauthenticated remote attacker disclose sensitive memory by sending crafted HTTP requests.
- **[CVE-2026-41225](/threat-intel/cve/CVE-2026-41225/)** — F5 BIG-IP · CVSS 8.6
  An authenticated attacker with at least the Manager role can misuse privileged APIs in BIG-IP iControl REST to create configuration objects that run arbitrary commands. The flaw requires a highly privileged account.
- **[CVE-2026-58072](/threat-intel/cve/CVE-2026-58072/)** — Veeam Service Provider Console · CVSS 9.0
  Veeam Service Provider Console has a path traversal flaw that can let an attacker write arbitrary files to the management server. This could potentially lead to remote code execution.
- **[CVE-2026-58073](/threat-intel/cve/CVE-2026-58073/)** — Veeam Service Provider Console · CVSS 9.5
  An authentication bypass in Veeam Service Provider Console could let an unauthenticated attacker impersonate a managed agent and obtain that agent’s credentials.
- **[CVE-2026-86934](/threat-intel/cve/CVE-2026-86934/)** — Claris FileMaker Server · CVSS 9.1
  A request containing an extended privilege header could bypass FileMaker Server’s disabled Custom Web Publishing with XML setting and access the XML Web Publishing interface.

## New critical CVEs (15)

- **[CVE-2026-116373](/threat-intel/cve/CVE-2026-116373/)** — Apache Software Foundation Apache SpamAssassin · CVSS 10.0
  Apache SpamAssassin's spamd daemon can be made to deny service when SSL is enabled by a remote attacker who can connect to it. The issue affects versions before 4.0.3.
- **[CVE-2026-145683](/threat-intel/cve/CVE-2026-145683/)** — Vendor not specified · CVSS 9.9
  In transaction and statement pooling mode, PgBouncer before 1.26.2 can send the remainder of a client's packet to a different server connection reused from the pool. An authenticated client could use this to execute SQL as another user in another database.
- **[CVE-2026-150559](/threat-intel/cve/CVE-2026-150559/)** — Pixar Labs Master Addons for Elementor · CVSS 9.9
  Master Addons for Elementor allows unrestricted upload of files with dangerous types, which could enable a web shell to be uploaded to the server.
- **[CVE-2026-154632](/threat-intel/cve/CVE-2026-154632/)** — Red Hat Red Hat 3scale API Management Platform 2 · CVSS 9.9
  Tenant-controlled resource references in the 3scale Operator may cause it to read credentials from another namespace and send them to a tenant-selected endpoint. The consequences depend on the credentials exposed and the operator's effective access.
- **[CVE-2026-152219](/threat-intel/cve/CVE-2026-152219/)** — Red Hat Cost Management Metrics Operator · CVSS 9.9
  Cost Management Metrics Operator concatenates tenant-controlled path fields with an allowed API base without ensuring the destination remains trusted. A user who can change CostManagementMetricsConfig in the watched namespace could redirect uploads containing a Red Hat identity credential or cluster usage data to an attacker-controlled endpoint.
- **[CVE-2026-154142](/threat-intel/cve/CVE-2026-154142/)** — HAVELSAN A.Ş. Liman MYS · CVSS 9.9
  Incorrect authorization in Liman MYS allows access to functionality that is not properly constrained by access-control lists.
- **[CVE-2026-154890](/threat-intel/cve/CVE-2026-154890/)** — Red Hat Red Hat Openshift Data Foundation 4 · CVSS 9.9
  A privilege escalation flaw in OLMv0 role aggregation affects OpenShift Data Foundation. A user with an affected role through a namespace RoleBinding can create custom resources that trigger privileged actions by installed storage operators without sufficient authorization validation.
- **[CVE-2026-155139](/threat-intel/cve/CVE-2026-155139/)** — Red Hat Kernel Module Management Operator for Red Hat Openshift · CVSS 9.9
  Tenant-supplied BootModuleConfig resources may let the operator alter cluster-scoped boot configuration and run a selected image with elevated node privileges. Related paths may also cross tenant and node authorization boundaries.
- **[CVE-2026-74910](/threat-intel/cve/CVE-2026-74910/)** — RackTables development team RackTables · CVSS 9.9
  Two installer weaknesses can allow unauthenticated remote code execution in RackTables: user-supplied database connection parameters are written to a PHP configuration file without escaping, and the installer does not check whether the file already exists.
- **[CVE-2026-121566](/threat-intel/cve/CVE-2026-121566/)** — Gravity Forms · CVSS 9.8
  Gravity Forms through version 3.2.2 has insufficient authorization and input validation, an unauthenticated hash oracle, and missing path canonicalization in copy_post_image. These flaws can allow unauthenticated attackers to execute code.
- **[CVE-2026-125284](https://nvd.nist.gov/vuln/detail/CVE-2026-125284)** — e4jvikwp VikAppointments Services Booking Calendar · CVSS 9.8
  The VikAppointments Services Booking Calendar plugin for WordPress is vulnerable to Arbitrary File Upload in all versions up to, and including, 1.2.23 via the upload function. This is due to missing executable-extension …
- **[CVE-2026-133427](https://nvd.nist.gov/vuln/detail/CVE-2026-133427)** — hwk-fr WP Steam Auth · CVSS 9.8
  The WP Steam Auth plugin for WordPress is vulnerable to Authentication Bypass in all versions up to, and including, 0.6.4. This is due to the plugin's OpenID login callback trusting any OpenID provider named in the reque…
- **[CVE-2026-135648](/threat-intel/cve/CVE-2026-135648/)** — wedevs User Frontend – Membership, User Registration, User Profile, User Directory & Content Restriction with Frontend Post Submission · CVSS 9.8
  The WordPress plugin has a privilege-escalation flaw that can enable account takeover. Its protected-shortcode check and save path handle registration shortcodes inconsistently.
- **[CVE-2026-137554](https://nvd.nist.gov/vuln/detail/CVE-2026-137554)** — Red Hat Red Hat Enterprise Linux 10 · CVSS 9.8
  The dynamic-certificate backend does not perform authorization checks on LDAP operations that modify the server's NSS certificate trust store, allowing an unauthenticated network client to insert an untrusted certificate…
- **[CVE-2026-141463](https://nvd.nist.gov/vuln/detail/CVE-2026-141463)** — browsefyi LocalFonts · CVSS 9.8
  The LocalFonts plugin for WordPress is vulnerable to Arbitrary File Upload in all versions up to, and including, 2.0.1 via the lgfl_process_google_font function. This is due to substring-only URL validation that checks o…

## Security advisories (12)

- [http4s: Unbounded WebSocket message buffering enables denial of service](https://github.com/advisories/GHSA-jrxx-w2m8-5hf5) — GitHub (CVE-2026-69209)
- [Vite: Network-exposed development server permits remote code execution](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) — GitHub (CVE-2026-140097)
- [MONAILabel: Path traversal in datastore upload endpoints allows arbitrary file write](https://github.com/advisories/GHSA-qc22-rmgc-vg94) — GitHub (CVE-2026-133968)
- [vllm: Oversized images can exhaust server memory and disrupt service](https://github.com/advisories/GHSA-v267-gpq6-pvhv) — GitHub (CVE-2026-59719)
- [CISA Adds 22 Known Exploited Vulnerabilities to Catalog](https://www.cisa.gov/news-events/alerts/2026/12/16/cisa-adds-22-known-exploited-vulnerabilities-catalog) — CISA (CVE-2022-0342, CVE-2022-26771, CVE-2022-32793)
- [Inductive Automation Ignition](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-03) — CISA (CVE-2026-146833)
- [Lantronix Inc. EDS5000](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-05) — CISA (CVE-2026-147700)
- [DPS Telecom NetGuardian832-G5](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-02) — CISA (CVE-2026-134590, CVE-2026-134906, CVE-2026-134911)
- [Crebri Technologies ERP](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-01) — CISA (CVE-2026-147536)
- [Tenda Technology Co. HG15](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-07) — CISA (CVE-2026-134905, CVE-2026-146410)
- [Tozed Kangwei ZLT X300 5G CPE Router](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-08) — CISA (CVE-2026-147761)
- [Tycon Systems TPDIN-SC48-20](https://www.cisa.gov/news-events/ics-advisories/icsa-26-351-09) — CISA (CVE-2026-149932, CVE-2026-149933, CVE-2026-149934)

[← Threat intelligence dashboard](/threat-intel/) · [All reports](/threat-intel/reports/)


*Also published as a [report](/threat-intel/reports/daily/2026-12-17/) on the [Threat Intelligence Dashboard](/threat-intel/).*
